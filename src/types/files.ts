export interface FileItem {
  filename: string;
  updated_at: string;
  s3_bucket: string;
  content_type: string;
  s3_location: string;
  file_size: string;
  uploaded_at: string;
}

export interface FilesListResponseRaw {
  items?: FileItem[];
  page_size?: number;
  has_next?: boolean;
  next_token?: string | null;
  [key: string]: unknown;
}

export interface FilesResponse {
  files: FileItem[];
  nextToken?: string;
  hasMore: boolean;
}

