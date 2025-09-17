import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { supplierService } from '@/api/supplierService';

export const useSuppliers = (pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['suppliers', pageSize],
    queryFn: ({ pageParam }) => supplierService.getSuppliers(pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_token,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSupplierSearch = (query: string, pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['supplier-search', query, pageSize],
    enabled: query.trim().length > 0,
    queryFn: ({ pageParam }) => supplierService.searchSuppliers(query, pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_token,
    staleTime: 2 * 60 * 1000,
  });
};

export const useSupplierSearchMeili = (query: string, pageSize: number = 25) => {
  return useInfiniteQuery({
    queryKey: ['supplier-search-meili', query, pageSize],
    enabled: query.trim().length > 0,
    queryFn: ({ pageParam }) => supplierService.searchSuppliersMeili(query, pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_token,
    staleTime: 2 * 60 * 1000,
  });
};

export const useSupplier = (supplierId: string) => {
  return useQuery({
    queryKey: ['supplier', supplierId],
    queryFn: () => supplierService.getSupplierById(supplierId),
    enabled: !!supplierId,
    staleTime: 10 * 60 * 1000,
  });
};

export const useSupplierByName = (companyName: string) => {
  return useQuery({
    queryKey: ['supplier-by-name', companyName],
    queryFn: () => supplierService.getSupplierByName(companyName),
    enabled: companyName.trim().length > 0,
    staleTime: 5 * 60 * 1000,
  });
};

export const useSupplierProducts = (supplierId: string, pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['supplier-products', supplierId, pageSize],
    enabled: !!supplierId,
    queryFn: ({ pageParam }) => supplierService.getSupplierProducts(supplierId, pageSize, pageParam as string | undefined),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_token,
    staleTime: 5 * 60 * 1000,
  });
};


