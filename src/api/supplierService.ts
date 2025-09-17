import apiClient from './client';
import type { Supplier, SuppliersResponse } from '@/types/supplier';
import type { Product } from '@/types/product';

export const supplierService = {
  async getSuppliers(pageSize: number = 20, nextToken?: string): Promise<SuppliersResponse> {
    const params = new URLSearchParams();
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);

    const response = await apiClient.get<unknown>(`/supplier?${params.toString()}`);
    const raw = response.data as Record<string, unknown>;

    const items = (raw.items as unknown[]) ?? [];
    return {
      items: Array.isArray(items) ? (items as Supplier[]) : [],
      page_size: (raw.page_size as number) ?? pageSize,
      has_next: Boolean(raw.has_next),
      next_token: (raw.next_token as string | undefined),
    };
  },

  async searchSuppliers(query: string, pageSize: number = 20, nextToken?: string): Promise<SuppliersResponse> {
    const params = new URLSearchParams();
    params.append('q', query);
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);

    const response = await apiClient.get<unknown>(`/supplier/search?${params.toString()}`);
    const raw = response.data as Record<string, unknown>;

    const items = (raw.items as unknown[]) ?? [];
    return {
      items: Array.isArray(items) ? (items as Supplier[]) : [],
      page_size: (raw.page_size as number) ?? pageSize,
      has_next: Boolean(raw.has_next),
      next_token: (raw.next_token as string | undefined) ?? undefined,
    };
  },

  async searchSuppliersMeili(query: string, pageSize: number = 25, meiliOffset?: string): Promise<SuppliersResponse> {
    const params = new URLSearchParams();
    params.append('q', query);
    params.append('page_size', pageSize.toString());
    if (meiliOffset) params.append('meili_offset', meiliOffset);

    const response = await apiClient.get<unknown>(`/supplier/meilisearch?${params.toString()}`);
    const raw = response.data as Record<string, unknown>;

    const items = (raw.items as unknown[]) ?? [];
    return {
      items: Array.isArray(items) ? (items as Supplier[]) : [],
      page_size: (raw.page_size as number) ?? pageSize,
      has_next: Boolean(raw.has_next),
      next_token: (raw.next_token as string | undefined) ?? undefined,
    };
  },

  async getSupplierById(id: string): Promise<Supplier> {
    const response = await apiClient.get<Supplier>(`/supplier/${id}`);
    return response.data;
  },

  async getSupplierByName(companyName: string): Promise<Supplier> {
    const params = new URLSearchParams();
    params.append('company_name', companyName);
    const response = await apiClient.get<Supplier>(`/supplier/name?${params.toString()}`);
    return response.data;
  },

  async getSupplierProducts(supplierId: string, pageSize: number = 20, nextToken?: string): Promise<{ items: Product[]; page_size: number; has_next: boolean; next_token?: string }>{
    const params = new URLSearchParams();
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);
    const response = await apiClient.get<unknown>(`/supplier/${supplierId}/products?${params.toString()}`);
    const raw = response.data as Record<string, unknown>;
    const items = (raw.items as unknown[]) ?? [];
    return {
      items: Array.isArray(items) ? (items as Product[]) : [],
      page_size: (raw.page_size as number) ?? pageSize,
      has_next: Boolean(raw.has_next),
      next_token: (raw.next_token as string | undefined),
    };
  },
};


