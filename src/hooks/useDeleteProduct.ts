import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { deleteProductService } from '@/api/deleteProductService';
import type { DeleteProductRequest } from '@/api/deleteProductService';

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (request: DeleteProductRequest) => 
      deleteProductService.deleteProduct(request),
    
    onMutate: async ({ productId }) => {
      console.log('🗑️ useDeleteProduct - Mutation starting for:', productId);
      
      // Cancel any outgoing refetches for this product
      await queryClient.cancelQueries({ queryKey: ['product', productId] });
      
      // Snapshot the previous value
      const previousProduct = queryClient.getQueryData(['product', productId]);
      
      return { previousProduct, productId };
    },
    
    onSuccess: (data, { productId }) => {
      console.log('✅ useDeleteProduct - Mutation successful:', {
        productId,
        deletedAt: data.deletedAt
      });
      
      // Remove the specific product from cache
      queryClient.removeQueries({ queryKey: ['product', productId] });
      
      // Invalidate products lists to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-search'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-cas'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-chemname'] });
    },
    
    onError: (error, { productId }, context) => {
      console.error('❌ useDeleteProduct - Mutation failed:', {
        productId,
        error
      });
      
      // Rollback optimistic update if we had one
      if (context?.previousProduct) {
        queryClient.setQueryData(['product', productId], context.previousProduct);
      }
    },
    
    onSettled: (_, __, { productId }) => {
      console.log('🏁 useDeleteProduct - Mutation settled for:', productId);
    },
  });
};

export const useCanDeleteProduct = (productId: string, enabled = false) => {
  return useQuery({
    queryKey: ['product-can-delete', productId],
    queryFn: () => deleteProductService.canDeleteProduct(productId),
    enabled: enabled && !!productId,
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useDeletionInfo = (productId: string, enabled = false) => {
  return useQuery({
    queryKey: ['product-deletion-info', productId],
    queryFn: () => deleteProductService.getDeletionInfo(productId),
    enabled: enabled && !!productId,
    staleTime: 60 * 1000, // 1 minute
  });
};
