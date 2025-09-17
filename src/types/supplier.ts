export interface FieldValue {
  src_doc: string;
  upload_timestamp: string;
  page_no: string;
  extracted_by: string;
  value: string;
  [key: string]: unknown; // Add index signature for compatibility
}

export interface Supplier {
  id: string;
  updated_at: string;
  company_name_value?: string;
  company_names?: FieldValue;
  company_name?: string; // Direct company name field from API
  addresses?: FieldValue[];
  phone_numbers?: FieldValue[];
  dates?: FieldValue[];
  certifications?: FieldValue[];
  capabilities?: FieldValue[];
}

export interface SupplierUpdateData {
  company_name?: string;
  addresses?: Array<{ value: string; [key: string]: unknown }>;
  phone_numbers?: Array<{ value: string; [key: string]: unknown }>;
  certifications?: Array<{ value: string; [key: string]: unknown }>;
  [key: string]: unknown;
}

export interface SuppliersResponse {
  items: Supplier[];
  page_size: number;
  has_next: boolean;
  next_token?: string;
}


