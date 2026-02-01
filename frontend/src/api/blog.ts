import apiClient from './client';
import type { BlogPost, ApiResponse, PaginatedResponse } from '@/types';

export const blogApi = {
  // Get all published posts
  getPosts: async (params?: { page?: number; limit?: number; category?: string }) => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<BlogPost>>>('/blog', { params });
    return response.data;
  },

  // Get featured posts
  getFeaturedPosts: async () => {
    const response = await apiClient.get<ApiResponse<BlogPost[]>>('/blog/featured/list');
    return response.data;
  },

  // Get single post by slug
  getPost: async (slug: string) => {
    const response = await apiClient.get<ApiResponse<BlogPost>>(`/blog/post/${slug}`);
    return response.data;
  },

  // Get all posts (admin)
  getAllPosts: async (params?: { page?: number; limit?: number }) => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<BlogPost>>>('/blog/admin/all', { params });
    return response.data;
  },

  // Create post (admin)
  createPost: async (postData: Partial<BlogPost>) => {
    const response = await apiClient.post<ApiResponse<BlogPost>>('/blog', postData);
    return response.data;
  },

  // Update post (admin)
  updatePost: async (id: string, postData: Partial<BlogPost>) => {
    const response = await apiClient.put<ApiResponse<BlogPost>>(`/blog/${id}`, postData);
    return response.data;
  },

  // Delete post (admin)
  deletePost: async (id: string) => {
    const response = await apiClient.delete<ApiResponse<void>>(`/blog/${id}`);
    return response.data;
  }
};
