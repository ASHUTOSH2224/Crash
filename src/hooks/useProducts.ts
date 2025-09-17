import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/api/productService';
import type { ProductUpdateData } from '@/types/product';

export const useProducts = (pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['products', pageSize],
    queryFn: ({ pageParam }) => productService.getProducts(pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextToken,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useProduct = (productId: string) => {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: () => productService.getProductById(productId),
    enabled: !!productId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useProductSearch = (query: string, pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['product-search', query, pageSize],
    enabled: query.trim().length > 0,
    queryFn: ({ pageParam }) => productService.searchProducts(query, pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextToken,
    staleTime: 2 * 60 * 1000,
  });
};

// duplicate removed

export const useProductSearchByCas = (casno: string, pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['product-search-cas', casno, pageSize],
    enabled: casno.trim().length > 0,
    queryFn: ({ pageParam }) => productService.searchProductsByCas(casno, pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextToken,
    staleTime: 2 * 60 * 1000,
  });
};

export const useProductSearchByChemicalName = (chemicalName: string, pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['product-search-chemname', chemicalName, pageSize],
    enabled: chemicalName.trim().length > 0,
    queryFn: ({ pageParam }) => productService.searchProductsByChemicalName(chemicalName, pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextToken,
    staleTime: 2 * 60 * 1000,
  });
};

export const useProductSearchByInci = (inciName: string, pageSize: number = 25) => {
  return useInfiniteQuery({
    queryKey: ['product-search-inci', inciName, pageSize],
    enabled: inciName.trim().length > 0,
    queryFn: ({ pageParam }) => productService.searchProductsByInci(inciName, pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextToken,
    staleTime: 2 * 60 * 1000,
  });
};


export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: ProductUpdateData }) =>
      productService.updateProduct(productId, data),
    onSuccess: (_, { productId }) => {
      // Invalidate and refetch the specific product
      queryClient.invalidateQueries({ queryKey: ['product', productId] });
      // Invalidate products list to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-search'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-cas'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-chemname'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-inci'] });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (productId: string) => productService.deleteProduct(productId),
    onSuccess: (_, productId) => {
      // Remove the specific product from cache
      queryClient.removeQueries({ queryKey: ['product', productId] });
      // Invalidate products list to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['product-search'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-cas'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-chemname'] });
      queryClient.invalidateQueries({ queryKey: ['product-search-inci'] });
    },
  });
};