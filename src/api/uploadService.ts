import apiClient from './client';
import type { UploadAsyncEvent, TaskResponse } from '@/types/upload';

export const uploadService = {
  // Removed sync upload endpoint usage. Async/SSE or async+polling only.
  async uploadBrochureAsync(
    file: File,
    autoMerge: boolean,
    onEvent: (evt: UploadAsyncEvent) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    const params = new URLSearchParams();
    params.append('auto_merge', String(autoMerge));

    const formData = new FormData();
    formData.append('file', file);

    const rawBase = import.meta.env.VITE_API_BASE_URL || 'http://13.200.36.53:8001';
    const baseUrl = rawBase.endsWith('/') ? rawBase.slice(0, -1) : rawBase;

    const tryPostSse = async (path: string): Promise<Response> => {
      const normalizedPath = path.startsWith('/') ? path : `/${path}`;
      const url = `${baseUrl}${normalizedPath}?${params.toString()}`;
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'text/event-stream' },
        signal,
      });
      return response;
    };

    // Try canonical endpoint first, then a fallback if server is mounted differently
    let res = await tryPostSse('/upload/async');
    if (res.status === 404) {
      // Fallback: some deployments expose it at /async
      res = await tryPostSse('/async');
    }

    // Final fallback: some deployments expose a non-SSE JSON endpoint at /upload
    if (res.status === 404) {
      const tryPostJson = async (fieldName: 'file' | 'files'): Promise<Response> => {
        const fd = new FormData();
        if (fieldName === 'file') fd.append('file', file);
        else fd.append('files', file);
        const normalizedPath = '/upload';
        const url = `${baseUrl}${normalizedPath}?${params.toString()}`;
        return fetch(url, {
          method: 'POST',
          body: fd,
          headers: { Accept: 'application/json' },
          signal,
        });
      };
      let jsonRes = await tryPostJson('file');
      if (jsonRes.status === 404) jsonRes = await tryPostJson('files');

      if (jsonRes.ok) {
        // Two possibilities: immediate result or task id
        try {
          const data = await jsonRes.json();
          const maybe = data as { task_id?: string; result?: unknown };
          if (maybe.task_id) {
            onEvent({ event: 'accepted', data: { task_id: maybe.task_id }, raw: JSON.stringify(data) });
            // Start polling to synthesize completed event for UI compatibility
            const final = await this.pollTask(maybe.task_id, { onUpdate: (s) => onEvent({ event: 'heartbeat', data: s, raw: JSON.stringify(s) }) });
            if (final) onEvent({ event: 'completed', data: final as Record<string, unknown>, raw: JSON.stringify(final) });
            return;
          }
          // If immediate result
          onEvent({ event: 'completed', data: data as Record<string, unknown>, raw: JSON.stringify(data) });
          return;
        } catch (e) {
          const text = await jsonRes.text().catch(() => '');
          throw new Error(`Async upload failed (${jsonRes.status}). ${text}`);
        }
      }
      // if still not ok, fall through to generic error handling below
      res = jsonRes;
    }

    if (!res.ok || !res.body) {
      const text = await res.text().catch(() => '');
      const reason = text || (res.status === 404 ? '{"detail":"Not Found"}' : '');
      throw new Error(`Async upload failed (${res.status}). ${reason}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    // SSE messages are separated by two newlines
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let idx: number;
      while ((idx = buffer.indexOf('\n\n')) !== -1) {
        const rawEvent = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 2);

        if (rawEvent) {
          const lines = rawEvent.split('\n');
          let eventName = 'message';
          let dataStr = '';
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.replace('event:', '').trim();
            } else if (line.startsWith('data:')) {
              dataStr += line.replace('data:', '').trim();
            }
          }
          let data: unknown = dataStr;
          try {
            data = JSON.parse(dataStr);
          } catch {
            // Ignore JSON parse errors, use raw data
          }
          onEvent({ event: eventName, data: data as Record<string, unknown>, raw: rawEvent });
        }
      }
    }
  },
  async pollTask(
    taskId: string,
    {
      intervalMs = 2000,
      timeoutMs = 5 * 60 * 1000,
      onUpdate,
      signal,
    }: {
      intervalMs?: number;
      timeoutMs?: number;
      onUpdate?: (status: TaskResponse) => void;
      signal?: AbortSignal;
    }
  ): Promise<TaskResponse | null> {
    const controller = new AbortController();
    const linkSignal = (outer?: AbortSignal) => {
      if (!outer) return;
      if (outer.aborted) controller.abort();
      else outer.addEventListener('abort', () => controller.abort(), { once: true });
    };
    linkSignal(signal);

    const start = Date.now();
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://13.200.36.53:8001';

    while (!controller.signal.aborted) {
      if (Date.now() - start > timeoutMs) {
        controller.abort();
        break;
      }
      try {
        const res = await fetch(`${baseUrl}/task/${taskId}`, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });

        if (res.status === 404) {
          // task not yet registered - continue polling
          await new Promise((r) => setTimeout(r, intervalMs));
          continue;
        }

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(`Polling failed (${res.status}). ${text}`);
        }

        const data = (await res.json()) as TaskResponse;
        onUpdate?.(data);
        if (data.status === 'completed' || data.status === 'error') {
          return data;
        }
      } catch (e) {
        if ((e as Error).name === 'AbortError') break;
        onUpdate?.({ task_id: taskId, status: 'error', message: (e as Error).message });
        return null;
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    return null;
  },
  // Axios helpers as requested
  async startAsync(file: File, autoMerge: boolean): Promise<{ task_id: string }> {
    const params = new URLSearchParams();
    params.append('auto_merge', String(autoMerge));
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await apiClient.post(`/upload/async?${params.toString()}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data', Accept: 'application/json' },
      responseType: 'text',
      transformResponse: [(raw) => raw],
    });
    // The endpoint streams SSE normally; some servers may return a first JSON blob.
    try {
      const parsed = JSON.parse(data);
      return parsed as { task_id: string };
    } catch {
      // fallback: extract task_id from SSE line like: data: {"task_id":"..."}
      const match = String(data).match(/\{"task_id":\s*"([^"]+)"\}/);
      if (match) return { task_id: match[1] };
      throw new Error('Could not parse task_id from async upload response');
    }
  },
  async getTask(taskId: string) {
    const { data } = await apiClient.get<TaskResponse>(`/task/${taskId}`);
    return data;
  },
  async pollTaskAxios(taskId: string, onUpdate: (s: TaskResponse) => void, signal?: AbortSignal) {
    const controller = new AbortController();
    const link = (outer?: AbortSignal) => {
      if (!outer) return;
      if (outer.aborted) controller.abort();
      else outer.addEventListener('abort', () => controller.abort(), { once: true });
    };
    link(signal);
    while (!controller.signal.aborted) {
      try {
        const status = await this.getTask(taskId);
        onUpdate(status);
        if (status.status === 'completed' || status.status === 'error' || status.status === 'success') return;
      } catch (e: unknown) {
        const error = e as { status?: number; response?: { status?: number }; name?: string };
        if (error?.status === 404 || error?.response?.status === 404) {
          // task not ready
        } else if (error?.name === 'CanceledError') {
          break;
        }
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
  },
  async resolveDuplicates(payload: Record<string, unknown>) {
    // dummy call
    const { data } = await apiClient.post('/resolve', payload).catch(() => ({ data: { ok: true } } as { data: { ok: boolean } }));
    return data;
  },
};


