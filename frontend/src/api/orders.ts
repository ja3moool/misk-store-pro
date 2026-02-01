import apiClient from './client';
import type { Order, ApiResponse, PaginatedResponse } from '@/types';

export interface CreateOrderData {
  customer: {
    name: string;
    phone: string;
    address: string;
    notes?: string;
  };
  items: {
    product: string;
    quantity: number;
  }[];
  paymentMethod?: 'cash' | 'electronic';
}

export const orderApi = {
  // Get all orders (admin)
  getOrders: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }) => {
    const response = await apiClient.get<ApiResponse<PaginatedResponse<Order>>>('/orders', { params });
    return response.data;
  },

  // Create order
  createOrder: async (orderData: CreateOrderData) => {
    const response = await apiClient.post<ApiResponse<{ orderNumber: string; total: number; status: string }>>('/orders', orderData);
    return response.data;
  },

  // Track order
  trackOrder: async (orderNumber: string) => {
    const response = await apiClient.get<ApiResponse<Order>>(`/orders/track/${orderNumber}`);
    return response.data;
  },

  // Get single order (admin)
  getOrder: async (id: string) => {
    const response = await apiClient.get<ApiResponse<Order>>(`/orders/${id}`);
    return response.data;
  },

  // Update order status (admin)
  updateStatus: async (id: string, status: string, note?: string) => {
    const response = await apiClient.patch<ApiResponse<Order>>(`/orders/${id}/status`, { status, note });
    return response.data;
  },

  // Update tracking number (admin)
  updateTracking: async (id: string, trackingNumber: string) => {
    const response = await apiClient.patch<ApiResponse<Order>>(`/orders/${id}/tracking`, { trackingNumber });
    return response.data;
  }
};
