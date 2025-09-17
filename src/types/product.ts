export interface FieldValue {
  src_doc: string;
  upload_timestamp: string;
  page_no: string;
  extracted_by: string;
  value: string;
}

export interface Chemical {
  name: FieldValue;
  inci_name: FieldValue;
  casno: FieldValue;
}

export interface Product {
  id: string;
  updated_at: string;
  packaging: FieldValue | string;
  grade: FieldValue | string;
  chemicals: Chemical[];
  trade_name_value: string;
  trade_name: FieldValue | string;
  supplier_id: string;
  properties: unknown[];
  applications: unknown[];
}

export interface ProductsResponse {
  products: Product[];
  nextToken?: string;
  hasMore: boolean;
}

export interface ProductUpdateData {
  trade_name?: string;
  grade?: string;
  packaging?: string;
  chemicals?: Chemical[];
  properties?: unknown[];
  applications?: unknown[];
  supplier_id?: string; // Preserved from original product, not editable in form
  trade_name_value?: string;
  [key: string]: unknown;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}