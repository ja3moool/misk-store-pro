import apiClient from './client';
import type { Product, ApiResponse, PaginatedResponse } from '@/types';

export const productApi = {
  // Get all products
  getProducts: async (params?: {
    page?: number;
    limit?: number;
    category?: string;
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    featured?: boolean;
    sort?: string;
  }) => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Product>>>('/products', { params });
    return response.data;
  },

  // Get featured products
  getFeaturedProducts: async () => {
    const response = await apiClient.get<ApiResponse<Product[]>>('/products/featured/list');
    return response.data;
  },

  // Search products
  searchProducts: async (query: string, limit = 10) => {
    const response = await apiClient.get<ApiResponse<Product[]>>('/products/search/query', {
      params: { q: query, limit }
    });
    return response.data;
  },

  // Get single product
  getProduct: async (id: string) => {
    const response = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
    return response.data;
  },

  // Create product (admin only)
  createProduct: async (productData: Partial<Product>) => {
    const response = await apiClient.post<ApiResponse<Product>>('/products', productData);
    return response.data;
  },

  // Update product (admin only)
  updateProduct: async (id: string, productData: Partial<Product>) => {
    const response = await apiClient.put<ApiResponse<Product>>(`/products/${id}`, productData);
    return response.data;
  },

  // Delete product (admin only)
  deleteProduct: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(`/products/${id}`);
    return response.data;
  },

  // Add review
  addReview: async (productId: string, review: { customerName: string; rating: number; comment: string }) => {
    const response = await apiClient.post<ApiResponse<void>>(`/products/${productId}/reviews`, review);
    return response.data;
  }
};
