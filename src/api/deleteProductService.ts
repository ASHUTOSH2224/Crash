import apiClient from './client';

export interface DeleteProductRequest {
  productId: string;
  confirmationToken?: string;
}

export interface DeleteProductResponse {
  message: string;
  productId: string;
  deletedAt: string;
}

export const deleteProductService = {
  /**
   * Delete product by ID with confirmation and detailed logging
   */
  async deleteProduct({ productId, confirmationToken }: DeleteProductRequest): Promise<DeleteProductResponse> {
    console.log('🗑️ DeleteProductService - Starting deletion:', { 
      productId, 
      confirmationToken,
      timestamp: new Date().toISOString()
    });

    // Validate input
    if (!productId) {
      throw new Error('Product ID is required');
    }

    if (!productId.trim()) {
      throw new Error('Product ID cannot be empty');
    }

    console.log('🔍 DeleteProductService - Validated input for product:', productId);

    try {
      const response = await apiClient.delete<string>(`/product/${productId}`);
      
      const deletedAt = new Date().toISOString();
      
      console.log('✅ DeleteProductService - Success:', {
        productId,
        response: response.data,
        status: response.status,
        deletedAt
      });

      return {
        message: response.data,
        productId,
        deletedAt
      };
    } catch (error) {
      console.error('❌ DeleteProductService - Failed:', {
        productId,
        error,
        confirmationToken
      });

      // Handle specific error cases
      if (error && typeof error === 'object') {
        const apiError = error as { response?: { status?: number; data?: unknown } };
        
        if (apiError.response?.status === 404) {
          throw new Error(`Product ${productId} not found`);
        }
        
        if (apiError.response?.status === 403) {
          throw new Error('You do not have permission to delete this product');
        }
        
        if (apiError.response?.status === 409) {
          throw new Error('Cannot delete product - it may be referenced by other records');
        }
      }

      // Re-throw with enhanced error information
      if (error && typeof error === 'object' && 'message' in error) {
        throw error;
      }
      
      throw new Error(`Failed to delete product ${productId}`);
    }
  },

  /**
   * Check if product can be safely deleted (no dependencies)
   */
  async canDeleteProduct(productId: string): Promise<{ canDelete: boolean; blockers: string[] }> {
    console.log('🔍 DeleteProductService - Checking deletion eligibility:', productId);
    
    // This would typically check for dependencies in a real application
    // For now, we'll assume all products can be deleted
    // In a real scenario, you might check:
    // - Active orders referencing this product
    // - Historical records that shouldn't be deleted
    // - User permissions
    
    return {
      canDelete: true,
      blockers: []
    };
  },

  /**
   * Get deletion confirmation details
   */
  async getDeletionInfo(productId: string): Promise<{
    productName: string;
    dependenciesCount: number;
    lastUpdated: string;
  }> {
    console.log('📋 DeleteProductService - Getting deletion info:', productId);
    
    try {
      // Get product details first
      const response = await apiClient.get(`/product/${productId}`);
      const product = response.data as { trade_name_value?: string; updated_at?: string };
      
      return {
        productName: product.trade_name_value || `Product ${productId}`,
        dependenciesCount: 0, // Would be calculated in real scenario
        lastUpdated: product.updated_at || new Date().toISOString()
      };
    } catch (error) {
      console.warn('⚠️ DeleteProductService - Could not get deletion info:', error);
      
      return {
        productName: `Product ${productId}`,
        dependenciesCount: 0,
        lastUpdated: new Date().toISOString()
      };
    }
  }
};
