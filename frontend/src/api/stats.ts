import apiClient from './client';
import type { DashboardStats, Product, ApiResponse } from '@/types';

export interface SalesData {
  date: string;
  total: number;
  count: number;
}

export const statsApi = {
  // Get dashboard stats
  getDashboardStats: async () => {
    const response = await apiClient.get<ApiResponse<DashboardStats>>('/stats/dashboard');
    return response.data;
  },

  // Get sales stats
  getSalesStats: async (days = 30) => {
    const response = await apiClient.get<ApiResponse<SalesData[]>>('/stats/sales', {
      params: { days }
    });
    return response.data;
  },

  // Get top products
  getTopProducts: async (limit = 10) => {
    const response = await apiClient.get<ApiResponse<Product[]>>('/stats/top-products', {
      params: { limit }
    });
    return response.data;
  }
};
