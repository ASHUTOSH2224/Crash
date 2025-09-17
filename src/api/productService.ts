import apiClient from './client';
import type { Product, ProductsResponse } from '@/types/product';

export const productService = {
  /**
   * Fetch paginated products list
   */
  async getProducts(pageSize: number = 20, nextToken?: string): Promise<ProductsResponse> {
    const params = new URLSearchParams();
    // Server expects snake_case parameters
    params.append('page_size', pageSize.toString());
    
    if (nextToken) {
      params.append('next_token', nextToken);
    }

    const response = await apiClient.get<unknown>(`/product?${params.toString()}`);

    const raw = response.data as unknown;

    // Normalize various possible response shapes to ProductsResponse
    // Supported shapes:
    // - { products: Product[], nextToken?: string, hasMore?: boolean }
    // - { items: Product[], nextToken?: string, hasMore?: boolean }
    // - { data: Product[], nextToken?: string, hasMore?: boolean }
    // - Product[]
    let productsArray: unknown = [];
    let token: string | undefined = undefined;
    let hasMore: boolean | undefined = undefined;

    if (Array.isArray(raw)) {
      productsArray = raw;
    } else if (raw && typeof raw === 'object') {
      const obj = raw as Record<string, unknown>;
      // Your API returns { items, has_next, next_token }
      productsArray = (obj.products ?? obj.items ?? obj.data ?? []) as unknown;
      token = (obj.nextToken as string | undefined) ?? (obj.next_token as string | undefined);
      hasMore = (obj.hasMore as boolean | undefined) 
        ?? (obj.has_more as boolean | undefined)
        ?? (obj.has_next as boolean | undefined);
    }

    const products: Product[] = Array.isArray(productsArray)
      ? (productsArray as unknown[]).filter((p): p is Product => p != null && typeof p === 'object')
      : [];

    return {
      products,
      nextToken: token,
      hasMore: hasMore ?? Boolean(token),
    } as ProductsResponse;
  },

  /**
   * Fetch single product by ID
   */
  async getProductById(productId: string): Promise<Product> {
    const response = await apiClient.get<Product>(`/product/${productId}`);
    return response.data;
  },

  /**
   * Search products by query string using cursor pagination
   */
  async searchProducts(query: string, pageSize: number = 20, nextToken?: string): Promise<ProductsResponse> {
    const params = new URLSearchParams();
    params.append('q', query);
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);

    const response = await apiClient.get<unknown>(`/product/search?${params.toString()}`);
    const raw = response.data as Record<string, unknown>;
    const items = (raw.items as unknown[]) ?? [];
    return {
      products: Array.isArray(items) ? (items as Product[]) : [],
      nextToken: (raw.next_token as string | undefined),
      hasMore: Boolean(raw.has_next),
    };
  },

  // duplicate removed

  /**
   * Search products by CAS number
   */
  async searchProductsByCas(casno: string, pageSize: number = 20, nextToken?: string): Promise<ProductsResponse> {
    const params = new URLSearchParams();
    params.append('casno', casno);
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);

    const response = await apiClient.get<unknown>(`/product/search/cas?${params.toString()}`);
    const raw = response.data as Record<string, unknown>;
    const items = (raw.items as unknown[]) ?? [];
    return {
      products: Array.isArray(items) ? (items as Product[]) : [],
      nextToken: (raw.next_token as string | undefined),
      hasMore: Boolean(raw.has_next),
    };
  },

  /**
   * Search products by Chemical Name
   */
  async searchProductsByChemicalName(chemicalName: string, pageSize: number = 20, nextToken?: string): Promise<ProductsResponse> {
    const params = new URLSearchParams();
    params.append('chemical_name', chemicalName);
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);

    const response = await apiClient.get<unknown>(`/product/search/name?${params.toString()}`);
    const raw = response.data as unknown;

    // Apply same normalization as getProducts
    let productsArray: unknown = [];
    let token: string | undefined = undefined;
    let hasMore: boolean | undefined = undefined;

    if (Array.isArray(raw)) {
      productsArray = raw;
    } else if (raw && typeof raw === 'object') {
      const obj = raw as Record<string, unknown>;
      productsArray = (obj.products ?? obj.items ?? obj.data ?? []) as unknown;
      token = (obj.nextToken as string | undefined) ?? (obj.next_token as string | undefined);
      hasMore = (obj.hasMore as boolean | undefined) 
        ?? (obj.has_more as boolean | undefined)
        ?? (obj.has_next as boolean | undefined);
    }

    const products: Product[] = Array.isArray(productsArray)
      ? (productsArray as unknown[]).filter((p): p is Product => p != null && typeof p === 'object')
      : [];

    return {
      products,
      nextToken: token,
      hasMore: hasMore ?? Boolean(token),
    } as ProductsResponse;
  },

  /**
   * Search products by INCI Name
   */
  async searchProductsByInci(inciName: string, pageSize: number = 25, nextToken?: string): Promise<ProductsResponse> {
    const params = new URLSearchParams();
    params.append('inci_name', inciName);
    params.append('page_size', pageSize.toString());
    if (nextToken) params.append('next_token', nextToken);

    const response = await apiClient.get<unknown>(`/product/search/inci?${params.toString()}`);
    const raw = response.data as unknown;

    // Apply same normalization as getProducts
    let productsArray: unknown = [];
    let token: string | undefined = undefined;
    let hasMore: boolean | undefined = undefined;

    if (Array.isArray(raw)) {
      productsArray = raw;
    } else if (raw && typeof raw === 'object') {
      const obj = raw as Record<string, unknown>;
      productsArray = (obj.products ?? obj.items ?? obj.data ?? []) as unknown;
      token = (obj.nextToken as string | undefined) ?? (obj.next_token as string | undefined);
      hasMore = (obj.hasMore as boolean | undefined) 
        ?? (obj.has_more as boolean | undefined)
        ?? (obj.has_next as boolean | undefined);
    }

    const products: Product[] = Array.isArray(productsArray)
      ? (productsArray as unknown[]).filter((p): p is Product => p != null && typeof p === 'object')
      : [];

    return {
      products,
      nextToken: token,
      hasMore: hasMore ?? Boolean(token),
    } as ProductsResponse;
  },


  /**
   * Update product by ID
   */
  async updateProduct(productId: string, data: Record<string, unknown>): Promise<string> {
    const response = await apiClient.put<string>(`/product/${productId}`, data);
    return response.data;
  },

  /**
   * Delete product by ID
   */
  async deleteProduct(productId: string): Promise<string> {
    const response = await apiClient.delete<string>(`/product/${productId}`);
    return response.data;
  },
};