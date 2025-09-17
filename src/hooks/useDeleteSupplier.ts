import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { deleteSupplierService } from '@/api/deleteSupplierService';
import type { DeleteSupplierRequest } from '@/api/deleteSupplierService';

export const useDeleteSupplier = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (request: DeleteSupplierRequest) => 
      deleteSupplierService.deleteSupplier(request),
    
    onMutate: async ({ supplierId }) => {
      console.log('🗑️ useDeleteSupplier - Mutation starting for:', supplierId);
      
      // Cancel any outgoing refetches for this supplier
      await queryClient.cancelQueries({ queryKey: ['supplier', supplierId] });
      
      // Snapshot the previous value
      const previousSupplier = queryClient.getQueryData(['supplier', supplierId]);
      
      return { previousSupplier, supplierId };
    },
    
    onSuccess: (data, { supplierId }) => {
      console.log('✅ useDeleteSupplier - Mutation successful:', {
        supplierId,
        deletedAt: data.deletedAt
      });
      
      // Remove the specific supplier from cache
      queryClient.removeQueries({ queryKey: ['supplier', supplierId] });
      
      // Invalidate suppliers list to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['suppliers'] });
      queryClient.invalidateQueries({ queryKey: ['supplier-search'] });
    },
    
    onError: (error, { supplierId }, context) => {
      console.error('❌ useDeleteSupplier - Mutation failed:', {
        supplierId,
        error
      });
      
      // Rollback optimistic update if we had one
      if (context?.previousSupplier) {
        queryClient.setQueryData(['supplier', supplierId], context.previousSupplier);
      }
    },
    
    onSettled: (_, __, { supplierId }) => {
      console.log('🏁 useDeleteSupplier - Mutation settled for:', supplierId);
    },
  });
};

export const useCanDeleteSupplier = (supplierId: string, enabled = false) => {
  return useQuery({
    queryKey: ['supplier-can-delete', supplierId],
    queryFn: () => deleteSupplierService.canDeleteSupplier(supplierId),
    enabled: enabled && !!supplierId,
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useSupplierDeletionInfo = (supplierId: string, enabled = false) => {
  return useQuery({
    queryKey: ['supplier-deletion-info', supplierId],
    queryFn: () => deleteSupplierService.getDeletionInfo(supplierId),
    enabled: enabled && !!supplierId,
    staleTime: 60 * 1000, // 1 minute
  });
};
