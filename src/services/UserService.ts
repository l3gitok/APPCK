/**
 * User Service
 * Xử lý tất cả logic liên quan đến User
 */

import api from './api';
import { User, CreateUserDTO, UpdateUserDTO, UserResponse, ApiResponse } from '../models';
import { UserAdapter } from '../adapters';

class UserService {
  /**
   * Lấy thông tin user hiện tại
   */
  async getCurrentUser(): Promise<ApiResponse<User>> {
    try {
      const response = await api.get('/users/me');
      const user = UserAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: user,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to get user',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Lấy thông tin user theo ID
   */
  async getUserById(userId: string): Promise<ApiResponse<User>> {
    try {
      const response = await api.get(`/users/${userId}`);
      const user = UserAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: user,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to get user',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Cập nhật thông tin user
   */
  async updateUser(userId: string, data: UpdateUserDTO): Promise<ApiResponse<User>> {
    try {
      const apiData = UserAdapter.toApiRequest(data);
      const response = await api.put(`/users/${userId}`, apiData);
      const user = UserAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: user,
        message: 'User updated successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to update user',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Xóa user
   */
  async deleteUser(userId: string): Promise<ApiResponse<void>> {
    try {
      await api.delete(`/users/${userId}`);
      
      return {
        success: true,
        message: 'User deleted successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to delete user',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Upload avatar
   */
  async uploadAvatar(userId: string, imageUri: string): Promise<ApiResponse<string>> {
    try {
      const formData = new FormData();
      formData.append('avatar', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'avatar.jpg',
      } as any);

      const response = await api.post(`/users/${userId}/avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return {
        success: true,
        data: response.data.photoURL,
        message: 'Avatar uploaded successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to upload avatar',
          details: error.response?.data,
        },
      };
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(userId: string, preferences: any): Promise<ApiResponse<User>> {
    try {
      const response = await api.patch(`/users/${userId}/preferences`, preferences);
      const user = UserAdapter.fromApiResponse(response.data);
      
      return {
        success: true,
        data: user,
        message: 'Preferences updated successfully',
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          code: error.response?.status || 'UNKNOWN',
          message: error.response?.data?.message || 'Failed to update preferences',
          details: error.response?.data,
        },
      };
    }
  }
}

export default new UserService();
