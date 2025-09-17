import apiClient from './client';

export interface SupplierUpdateData {
  company_name?: string;
  addresses?: Array<{ value: string; [key: string]: unknown }>;
  phone_numbers?: Array<{ value: string; [key: string]: unknown }>;
  certifications?: Array<{ value: string; [key: string]: unknown }>;
  [key: string]: unknown;
}

export interface UpdateSupplierRequest {
  supplierId: string;
  data: SupplierUpdateData;
}

export interface UpdateSupplierResponse {
  message: string;
  supplierId: string;
  updatedFields: string[];
}

export const updateSupplierService = {
  /**
   * Update supplier by ID with validation and detailed logging
   */
  async updateSupplier({ supplierId, data }: UpdateSupplierRequest): Promise<UpdateSupplierResponse> {
    console.log('🔄 UpdateSupplierService - Starting update:', { 
      supplierId, 
      data,
      timestamp: new Date().toISOString()
    });

    // Validate input
    if (!supplierId) {
      throw new Error('Supplier ID is required');
    }

    if (!data || Object.keys(data).length === 0) {
      throw new Error('Update data is required');
    }

    // Only filter out undefined and null, but keep empty strings if explicitly set
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([_, value]) => 
        value !== undefined && value !== null
      )
    );

    if (Object.keys(cleanedData).length === 0) {
      throw new Error('At least one field must be provided for update');
    }

    console.log('🧹 UpdateSupplierService - Cleaned data:', cleanedData);

    try {
      const response = await apiClient.put(`/supplier/${supplierId}`, cleanedData);
      
      console.log('✅ UpdateSupplierService - Success:', {
        supplierId,
        response: response.data,
        status: response.status,
        updatedFields: Object.keys(cleanedData),
        fullResponse: response
      });

      // Handle different response formats
      let message = 'Supplier updated successfully';
      if (typeof response.data === 'string') {
        message = response.data;
      } else if (response.data && typeof response.data === 'object' && 'message' in response.data) {
        message = (response.data as { message: string }).message;
      }

      return {
        message,
        supplierId,
        updatedFields: Object.keys(cleanedData)
      };
    } catch (error) {
      console.error('❌ UpdateSupplierService - Failed:', {
        supplierId,
        error,
        data: cleanedData
      });

      // Re-throw with enhanced error information
      if (error && typeof error === 'object' && 'message' in error) {
        throw error;
      }
      
      throw new Error(`Failed to update supplier ${supplierId}`);
    }
  },

  /**
   * Validate update data before sending
   */
  validateUpdateData(data: SupplierUpdateData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check if at least one field is provided
    const nonEmptyFields = Object.entries(data).filter(([_, value]) => 
      value !== undefined && value !== null
    );
    
    if (nonEmptyFields.length === 0) {
      errors.push('At least one field must be provided');
    }

    // Validate company_name length
    if (data.company_name && data.company_name.length > 255) {
      errors.push('Company name must be less than 255 characters');
    }

    // Validate phone numbers format (basic validation)
    if (data.phone_numbers && Array.isArray(data.phone_numbers)) {
      data.phone_numbers.forEach((phone, index) => {
        if (phone.value && !/^[\d\s\-\+\(\)]+$/.test(phone.value)) {
          errors.push(`Phone ${index + 1}: Invalid phone number format`);
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};
