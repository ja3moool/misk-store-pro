import apiClient from './client';
import type { Category, ApiResponse } from '@/types';

export const categoryApi = {
  // Get all categories
  getCategories: async () => {
    const response = await apiClient.get<ApiResponse<Category[]>>('/categories');
    return response.data;
  },

  // Get single category
  getCategory: async (id: string) => {
    const response = await apiClient.get<ApiResponse<Category>>(`/categories/${id}`);
    return response.data;
  },

  // Create category (admin)
  createCategory: async (categoryData: Partial<Category>) => {
    const response = await apiClient.post<ApiResponse<Category>>('/categories', categoryData);
    return response.data;
  },

  // Update category (admin)
  updateCategory: async (id: string, categoryData: Partial<Category>) => {
    const response = await apiClient.put<ApiResponse<Category>>(`/categories/${id}`, categoryData);
    return response.data;
  },

  // Delete category (admin)
  deleteCategory: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(`/categories/${id}`);
    return response.data;
  }
};
