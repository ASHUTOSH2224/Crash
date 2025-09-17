import apiClient from './client';
import type { FilesResponse, FilesListResponseRaw, FileItem } from '@/types/files';

export const filesService = {
  async getFiles(pageSize: number = 10, nextToken?: string): Promise<FilesResponse> {
    const params = new URLSearchParams();
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);

    const response = await apiClient.get<FilesListResponseRaw>(`/files?${params.toString()}`);
    const raw = response.data;

    const items: FileItem[] = Array.isArray(raw.items) ? raw.items : [];
    const next = (raw.next_token ?? undefined) as string | undefined;
    const hasMore = Boolean(raw.has_next);

    return {
      files: items,
      nextToken: next || undefined,
      hasMore,
    };
  },
};

export default filesService;

