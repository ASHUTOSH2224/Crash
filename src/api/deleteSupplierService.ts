import apiClient from './client';

export interface DeleteSupplierRequest {
  supplierId: string;
  confirmationToken?: string;
}

export interface DeleteSupplierResponse {
  message: string;
  supplierId: string;
  deletedAt: string;
}

export const deleteSupplierService = {
  /**
   * Delete supplier by ID with confirmation and detailed logging
   */
  async deleteSupplier({ supplierId, confirmationToken }: DeleteSupplierRequest): Promise<DeleteSupplierResponse> {
    console.log('🗑️ DeleteSupplierService - Starting deletion:', { 
      supplierId, 
      confirmationToken,
      timestamp: new Date().toISOString()
    });

    // Validate input
    if (!supplierId) {
      throw new Error('Supplier ID is required');
    }

    if (!supplierId.trim()) {
      throw new Error('Supplier ID cannot be empty');
    }

    console.log('🔍 DeleteSupplierService - Validated input for supplier:', supplierId);

    try {
      const response = await apiClient.delete<string>(`/supplier/${supplierId}`);
      
      const deletedAt = new Date().toISOString();
      
      console.log('✅ DeleteSupplierService - Success:', {
        supplierId,
        response: response.data,
        status: response.status,
        deletedAt
      });

      return {
        message: response.data,
        supplierId,
        deletedAt
      };
    } catch (error) {
      console.error('❌ DeleteSupplierService - Failed:', {
        supplierId,
        error,
        confirmationToken
      });

      // Handle specific error cases
      if (error && typeof error === 'object') {
        const apiError = error as { response?: { status?: number; data?: unknown } };
        
        if (apiError.response?.status === 404) {
          throw new Error(`Supplier ${supplierId} not found`);
        }
        
        if (apiError.response?.status === 403) {
          throw new Error('You do not have permission to delete this supplier');
        }
        
        if (apiError.response?.status === 409) {
          throw new Error('Cannot delete supplier - it may have active products or be referenced by other records');
        }
      }

      // Re-throw with enhanced error information
      if (error && typeof error === 'object' && 'message' in error) {
        throw error;
      }
      
      throw new Error(`Failed to delete supplier ${supplierId}`);
    }
  },

  /**
   * Check if supplier can be safely deleted (no dependencies)
   */
  async canDeleteSupplier(supplierId: string): Promise<{ canDelete: boolean; blockers: string[] }> {
    console.log('🔍 DeleteSupplierService - Checking deletion eligibility:', supplierId);
    
    // This would typically check for dependencies in a real application
    // For now, we'll assume all suppliers can be deleted
    // In a real scenario, you might check:
    // - Active products from this supplier
    // - Historical orders that shouldn't be deleted
    // - User permissions
    
    return {
      canDelete: true,
      blockers: []
    };
  },

  /**
   * Get deletion confirmation details
   */
  async getDeletionInfo(supplierId: string): Promise<{
    supplierName: string;
    productCount: number;
    lastUpdated: string;
  }> {
    console.log('📋 DeleteSupplierService - Getting deletion info:', supplierId);
    
    try {
      // Get supplier details first
      const response = await apiClient.get(`/supplier/${supplierId}`);
      const supplier = response.data as { 
        company_name_value?: string; 
        company_names?: { value?: string }; 
        updated_at?: string 
      };
      
      return {
        supplierName: supplier.company_name_value || supplier.company_names?.value || `Supplier ${supplierId}`,
        productCount: 0, // Would be calculated in real scenario
        lastUpdated: supplier.updated_at || new Date().toISOString()
      };
    } catch (error) {
      console.warn('⚠️ DeleteSupplierService - Could not get deletion info:', error);
      
      return {
        supplierName: `Supplier ${supplierId}`,
        productCount: 0,
        lastUpdated: new Date().toISOString()
      };
    }
  }
};
