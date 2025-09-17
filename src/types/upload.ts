export interface ExtractedFieldValue {
  value: string;
  page_no: string;
  src_doc: string;
  extracted_by: string;
  upload_timestamp: string;
}

export interface SupplierExtractedData {
  company_names?: ExtractedFieldValue;
  certifications?: ExtractedFieldValue[];
  // Extend with more supplier fields as backend provides
  [key: string]: unknown;
}

export interface UploadResult {
  status: 'success' | 'error';
  supplier?: SupplierExtractedData;
  products?: unknown;
  [key: string]: unknown;
}

export interface UploadResponseBody {
  message: string;
  filename: string;
  auto_merge: boolean;
  result: UploadResult;
}

export type SseEventName = 'accepted' | 'started' | 'heartbeat' | 'completed' | 'error' | string;

export interface AcceptedEventData {
  task_id: string;
}

export interface StartedEventData {
  task_id: string;
  filename: string;
}

export interface HeartbeatEventData {
  task_id: string;
  status: string;
}

export interface CompletedEventData {
  task_id: string;
  result?: UploadResult;
  message?: string;
}

export type UploadAsyncEventData =
  | AcceptedEventData
  | StartedEventData
  | HeartbeatEventData
  | CompletedEventData
  | Record<string, unknown>;

export interface UploadAsyncEvent {
  event: SseEventName;
  data: UploadAsyncEventData;
  raw: string;
}

export type TaskStatus =
  | 'queued'
  | 'accepted'
  | 'started'
  | 'processing'
  | 'completed'
  | 'error'
  | string;

export interface TaskResponse {
  task_id: string;
  status: TaskStatus;
  filename?: string;
  result?: UploadResult;
  message?: string;
}


