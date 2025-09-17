import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateProductService } from '@/api/updateProductService';
import type { UpdateProductRequest } from '@/api/updateProductService';

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (request: UpdateProductRequest) => 
      updateProductService.updateProduct(request),
    
    onMutate: async ({ productId }) => {
      console.log('🔄 useUpdateProduct - Mutation starting for:', productId);
      
      // Cancel any outgoing refetches for this product
      await queryClient.cancelQueries({ queryKey: ['product', productId] });
      
      // Snapshot the previous value
      const previousProduct = queryClient.getQueryData(['product', productId]);
      
      return { previousProduct, productId };
    },
    
    onSuccess: async (data, { productId }) => {
      console.log('✅ useUpdateProduct - Mutation successful:', {
        productId,
        updatedFields: data.updatedFields
      });
      
      // Only refetch the specific product - avoid multiple API calls
      await queryClient.refetchQueries({ 
        queryKey: ['product', productId],
        exact: true 
      });
      
      // Mark other queries as stale without refetching immediately
      queryClient.invalidateQueries({ 
        queryKey: ['products'],
        refetchType: 'none' // Don't refetch immediately
      });
      
      console.log('🔄 useUpdateProduct - Cache updated for:', productId);
    },
    
    onError: (error, { productId }, context) => {
      console.error('❌ useUpdateProduct - Mutation failed:', {
        productId,
        error
      });
      
      // Rollback optimistic update if we had one
      if (context?.previousProduct) {
        queryClient.setQueryData(['product', productId], context.previousProduct);
      }
    },
    
    onSettled: (_, __, { productId }) => {
      console.log('🏁 useUpdateProduct - Mutation settled for:', productId);
      
      // Always refetch after error or success to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
    },
  });
};

export const useValidateUpdateData = () => {
  return {
    validate: updateProductService.validateUpdateData
  };
};
