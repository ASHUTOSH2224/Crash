import { uploadService } from '@/api/uploadService';
import { toast } from '@/hooks/use-toast';
import type { UploadResponseBody, CompletedEventData, UploadAsyncEvent } from '@/types/upload';

export type UploadStatus =
  | 'idle'
  | 'uploading'
  | 'accepted'
  | 'processing'
  | 'completed'
  | 'error';

export interface UploadState {
  status: UploadStatus;
  message?: string;
  error?: string;
  taskId?: string;
  filename?: string;
  autoMerge?: boolean;
  result?: UploadResponseBody;
}

type Listener = (state: UploadState) => void;

class UploadManager {
  private static instance: UploadManager | null = null;
  private listeners: Set<Listener> = new Set();
  private state: UploadState = { status: 'idle' };
  private abortController: AbortController | null = null;
  private running = false;

  static getInstance(): UploadManager {
    if (!UploadManager.instance) {
      UploadManager.instance = new UploadManager();
    }
    return UploadManager.instance;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    // Emit current state to new listener
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  getState(): UploadState {
    return this.state;
  }

  private emit(next: UploadState) {
    this.state = next;
    for (const l of this.listeners) l(this.state);
  }

  async start(file: File, autoMerge: boolean): Promise<void> {
    if (this.running) return; // prevent parallel runs for now
    this.running = true;
    this.abortController = new AbortController();
    const filename = file.name;
    this.emit({ status: 'uploading', filename, autoMerge });

    try {
      await uploadService.uploadBrochureAsync(
        file,
        autoMerge,
        (evt: UploadAsyncEvent) => {
          if (evt.event === 'accepted' && typeof evt.data === 'object' && evt.data && 'task_id' in evt.data) {
            const taskId = (evt.data as { task_id: string }).task_id;
            this.emit({ ...this.state, status: 'accepted', taskId });
          } else if (evt.event === 'heartbeat' || evt.event === 'started' || evt.event === 'processing') {
            this.emit({ ...this.state, status: 'processing' });
          } else if (evt.event === 'completed') {
            const completed = evt.data as CompletedEventData;
            const result: UploadResponseBody | undefined = completed.result
              ? {
                  message: 'Brochure processed successfully',
                  filename,
                  auto_merge: autoMerge,
                  result: completed.result,
                }
              : undefined;
            this.emit({ ...this.state, status: 'completed', result });
            toast({ title: 'Upload complete', description: filename });
          }
        },
        // Do not link to component lifecycle; keep running in background
        this.abortController.signal,
      );
    } catch (e) {
      const error = (e as Error)?.message || 'Upload failed';
      this.emit({ ...this.state, status: 'error', error });
    } finally {
      this.running = false;
      this.abortController = null;
    }
  }

  cancel() {
    this.abortController?.abort();
  }
}

export const uploadManager = UploadManager.getInstance();


