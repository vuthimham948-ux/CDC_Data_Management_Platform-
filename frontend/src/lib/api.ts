import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { ApiResponse } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('cdc_access_token');
          if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error) => Promise.reject(error),
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          try {
            const refreshToken = localStorage.getItem('cdc_refresh_token');
            if (refreshToken) {
              const res = await this.client.post('/auth/refresh', { refreshToken });
              const { accessToken, refreshToken: newRefresh } = res.data.data;
              localStorage.setItem('cdc_access_token', accessToken);
              localStorage.setItem('cdc_refresh_token', newRefresh);
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return this.client(originalRequest);
            }
          } catch {
            localStorage.removeItem('cdc_access_token');
            localStorage.removeItem('cdc_refresh_token');
            if (typeof window !== 'undefined') {
              window.location.href = '/login';
            }
          }
        }
        return Promise.reject(error);
      },
    );
  }

  private extractData<T>(response: { data: ApiResponse<T> }): T {
    return response.data.data;
  }

  async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.client.get<ApiResponse<T>>(url, { params });
    return this.extractData(response);
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post<ApiResponse<T>>(url, data);
    return this.extractData(response);
  }

  async patch<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.patch<ApiResponse<T>>(url, data);
    return this.extractData(response);
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<ApiResponse<T>>(url);
    return this.extractData(response);
  }

  async upload<T>(url: string, formData: FormData): Promise<T> {
    const response = await this.client.post<ApiResponse<T>>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return this.extractData(response);
  }
}

export const api = new ApiClient();

export const authApi = {
  login: (email: string, password: string) =>
    api.post<any>('/auth/login', { email, password }),
  register: (data: any) => api.post<any>('/auth/register', data),
  refreshToken: (refreshToken: string) =>
    api.post<any>('/auth/refresh', { refreshToken }),
  getProfile: () => api.get<any>('/auth/profile'),
  forgotPassword: (email: string) =>
    api.post<any>('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) =>
    api.post<any>('/auth/reset-password', { token, password }),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post<any>('/auth/change-password', data),
};

export const investmentApi = {
  list: (params?: any) => api.get<any>('/investments', params),
  getById: (id: string) => api.get<any>(`/investments/${id}`),
  create: (data: any) => api.post<any>('/investments', data),
  update: (id: string, data: any) => api.patch<any>(`/investments/${id}`, data),
  submit: (id: string) => api.post<any>(`/investments/${id}/submit`),
};

export const odaApi = {
  list: (params?: any) => api.get<any>('/oda', params),
  getById: (id: string) => api.get<any>(`/oda/${id}`),
  create: (data: any) => api.post<any>('/oda', data),
  update: (id: string, data: any) => api.patch<any>(`/oda/${id}`, data),
};

export const workflowApi = {
  getPending: (params?: any) => api.get<any>('/workflow/pending', params),
  processApproval: (data: any) => api.post<any>('/workflow/approve', data),
  getHistory: (projectType: string, projectId: string) =>
    api.get<any>(`/workflow/history/${projectType}/${projectId}`),
};

export const documentApi = {
  list: (params?: any) => api.get<any>('/documents', params),
  getById: (id: string) => api.get<any>(`/documents/${id}`),
  upload: (formData: FormData) => api.upload<any>('/documents/upload', formData),
  delete: (id: string) => api.delete<any>(`/documents/${id}`),
  getDownloadUrl: (id: string) => `${API_URL}/documents/${id}/download`,
};

export const userApi = {
  list: (params?: any) => api.get<any>('/users', params),
  getById: (id: string) => api.get<any>(`/users/${id}`),
  update: (id: string, data: any) => api.patch<any>(`/users/${id}`, data),
  getMyStats: () => api.get<any>('/users/me/stats'),
};

export const notificationApi = {
  list: (params?: any) => api.get<any>('/notifications', params),
  getById: (id: string) => api.get<any>(`/notifications/${id}`),
  getUnreadCount: () => api.get<any>('/notifications/unread-count'),
  markAsRead: (id: string) => api.patch<any>(`/notifications/${id}/read`),
  markAllAsRead: () => api.post<any>('/notifications/mark-all-read'),
};

export const analyticsApi = {
  getDashboard: () => api.get<any>('/analytics/dashboard'),
  getInvestmentTrends: (months?: number) =>
    api.get<any>('/analytics/investment-trends', { months: months || 12 }),
  getByProvince: () => api.get<any>('/analytics/by-province'),
  getBySector: () => api.get<any>('/analytics/by-sector'),
  getWorkflow: () => api.get<any>('/analytics/workflow'),
};

export const auditApi = {
  list: (params?: any) => api.get<any>('/audit', params),
  getByEntity: (entity: string, entityId: string) =>
    api.get<any>(`/audit/entity/${entity}/${entityId}`),
};

export const healthApi = {
  check: () => api.get<any>('/health'),
};

export const reportsApi = {
  list: (params?: any) => api.get<any>('/reports', params),
  getById: (id: string) => api.get<any>(`/reports/${id}`),
  generate: (data: any) => api.post<any>('/reports/generate', data),
  getDownloadUrl: (id: string) => `${API_URL}/reports/${id}/download`,
  getWeekly: () => api.get<any>('/reports/weekly'),
  getMonthly: () => api.get<any>('/reports/monthly'),
  getData: () => api.get<any>('/reports/data'),
};

export const complianceApi = {
  list: (params?: any) => api.get<any>('/compliance', params),
  getById: (id: string) => api.get<any>(`/compliance/${id}`),
  create: (data: any) => api.post<any>('/compliance', data),
  update: (id: string, data: any) => api.patch<any>(`/compliance/${id}`, data),
};

export const donorsApi = {
  list: (params?: any) => api.get<any>('/donors', params),
  getById: (id: string) => api.get<any>(`/donors/${id}`),
  create: (data: any) => api.post<any>('/donors', data),
  update: (id: string, data: any) => api.patch<any>(`/donors/${id}`, data),
};

export const calendarApi = {
  list: (params?: any) => api.get<any>('/calendar', params),
  getById: (id: string) => api.get<any>(`/calendar/${id}`),
  create: (data: any) => api.post<any>('/calendar', data),
};

export const settingsApi = {
  getAll: () => api.get<any>('/settings'),
  update: (data: any) => api.patch<any>('/settings', data),
  clearCache: () => api.post<any>('/settings/clear-cache'),
};

export const aiApi = {
  chat: (message: string, context?: string, history?: { role: string; content: string }[]) =>
    api.post<any>('/ai/chat', { message, context, history }),
  getInsights: (type?: string) => api.get<any>('/ai/insights', { type }),
  analyzeProject: (projectType: string, id: string) =>
    api.get<any>(`/ai/analyze/${projectType}/${id}`),
};

export const telegramApi = {
  getConfig: () => api.get<any>('/telegram/config'),
  getStats: () => api.get<any>('/telegram/stats'),
  setToken: (token: string) => api.post<any>('/telegram/token', { token }),
  broadcast: (message: string) => api.post<any>('/telegram/broadcast', { message }),
};
