import apiClient from './client';
import type { Settings, ApiResponse } from '@/types';

export const settingsApi = {
  // Get all public settings
  getSettings: async () => {
    const response = await apiClient.get<ApiResponse<Settings>>('/settings');
    return response.data;
  },

  // Get all settings (admin)
  getAllSettings: async () => {
    const response = await apiClient.get<ApiResponse<Settings>>('/settings/admin/all');
    return response.data;
  },

  // Get single setting
  getSetting: async (key: string) => {
    const response = await apiClient.get<ApiResponse<{ key: string; value: any }>>(`/settings/${key}`);
    return response.data;
  },

  // Update settings (admin)
  updateSettings: async (settings: Record<string, any>) => {
    const response = await apiClient.post<ApiResponse<any>>('/settings', settings);
    return response.data;
  },

  // Update single setting (admin)
  updateSetting: async (key: string, value: any, group?: string, description?: string) => {
    const response = await apiClient.put<ApiResponse<any>>(`/settings/${key}`, {
      value,
      group,
      description
    });
    return response.data;
  }
};
