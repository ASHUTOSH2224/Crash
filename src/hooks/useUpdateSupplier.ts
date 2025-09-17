import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateSupplierService } from '@/api/updateSupplierService';
import type { UpdateSupplierRequest } from '@/api/updateSupplierService';

export const useUpdateSupplier = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (request: UpdateSupplierRequest) => 
      updateSupplierService.updateSupplier(request),
    
    onMutate: async ({ supplierId }) => {
      console.log('🔄 useUpdateSupplier - Mutation starting for:', supplierId);
      
      // Cancel any outgoing refetches for this supplier
      await queryClient.cancelQueries({ queryKey: ['supplier', supplierId] });
      
      // Snapshot the previous value
      const previousSupplier = queryClient.getQueryData(['supplier', supplierId]);
      
      return { previousSupplier, supplierId };
    },
    
    onSuccess: async (data, { supplierId }) => {
      console.log('✅ useUpdateSupplier - Mutation successful:', {
        supplierId,
        updatedFields: data.updatedFields
      });
      
      // Option 1: Just invalidate - let React Query refetch naturally (reduces API calls)
      queryClient.invalidateQueries({ 
        queryKey: ['supplier', supplierId],
        refetchType: 'active' // Only refetch if component is mounted
      });
      
      // Mark supplier lists as stale without refetching immediately
      queryClient.invalidateQueries({ 
        queryKey: ['suppliers'],
        refetchType: 'none' // Don't refetch immediately
      });
      
      console.log('🔄 useUpdateSupplier - Cache invalidation completed');
    },
    
    onError: (error, { supplierId }, context) => {
      console.error('❌ useUpdateSupplier - Mutation failed:', {
        supplierId,
        error
      });
      
      // Rollback optimistic update if we had one
      if (context?.previousSupplier) {
        queryClient.setQueryData(['supplier', supplierId], context.previousSupplier);
      }
    },
    
    onSettled: (_, __, { supplierId }) => {
      console.log('🏁 useUpdateSupplier - Mutation settled for:', supplierId);
      // Note: No additional invalidation needed here since onSuccess already handles refetch
    },
  });
};

export const useValidateSupplierUpdateData = () => {
  return {
    validate: updateSupplierService.validateUpdateData
  };
};
