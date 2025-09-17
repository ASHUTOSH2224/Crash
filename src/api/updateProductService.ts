import apiClient from './client';
import type { ProductUpdateData } from '@/types/product';

export interface UpdateProductRequest {
  productId: string;
  data: ProductUpdateData;
}

export interface UpdateProductResponse {
  message: string;
  productId: string;
  updatedFields: string[];
}

export const updateProductService = {
  /**
   * Update product by ID with validation and detailed logging
   */
  async updateProduct({ productId, data }: UpdateProductRequest): Promise<UpdateProductResponse> {
    console.log('🔄 UpdateProductService - Starting update:', { 
      productId, 
      data,
      timestamp: new Date().toISOString()
    });

    // Validate input
    if (!productId) {
      throw new Error('Product ID is required');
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

    console.log('🧹 UpdateProductService - Cleaned data:', cleanedData);

    try {
      const response = await apiClient.put(`/product/${productId}`, cleanedData);
      
      console.log('✅ UpdateProductService - Success:', {
        productId,
        response: response.data,
        status: response.status,
        updatedFields: Object.keys(cleanedData),
        fullResponse: response
      });

      // Handle different response formats
      let message = 'Product updated successfully';
      if (typeof response.data === 'string') {
        message = response.data;
      } else if (response.data && typeof response.data === 'object' && 'message' in response.data) {
        message = (response.data as { message: string }).message;
      }

      return {
        message,
        productId,
        updatedFields: Object.keys(cleanedData)
      };
    } catch (error) {
      console.error('❌ UpdateProductService - Failed:', {
        productId,
        error,
        data: cleanedData
      });

      // Re-throw with enhanced error information
      if (error && typeof error === 'object' && 'message' in error) {
        throw error;
      }
      
      throw new Error(`Failed to update product ${productId}`);
    }
  },

  /**
   * Validate update data before sending
   */
  validateUpdateData(data: ProductUpdateData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check if at least one field is provided
    const nonEmptyFields = Object.entries(data).filter(([_, value]) => 
      value !== undefined && value !== null && value !== ''
    );
    
    if (nonEmptyFields.length === 0) {
      errors.push('At least one field must be provided');
    }

    // Validate trade_name length
    if (data.trade_name && data.trade_name.length > 255) {
      errors.push('Trade name must be less than 255 characters');
    }

    // Validate CAS numbers in chemicals array (if provided)
    if (data.chemicals && Array.isArray(data.chemicals)) {
      data.chemicals.forEach((chemical, index) => {
        if (chemical.casno?.value) {
          const casRegex = /^\d{2,7}-\d{2}-\d$/;
          if (!casRegex.test(chemical.casno.value)) {
            errors.push(`Chemical ${index + 1}: Invalid CAS number format. Use format like 12345-67-8`);
          }
        }
      });
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
};
