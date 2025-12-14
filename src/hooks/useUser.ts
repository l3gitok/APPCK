/**
 * useUser Hook
 * Hook để quản lý user data và operations
 */

import { useState, useEffect } from 'react';
import { User, UpdateUserDTO } from '../models';
import UserService from '../services/UserService';
import { useAuth } from '../contexts/AuthContext';

export const useUser = () => {
  const { user: firebaseUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (firebaseUser) {
      fetchUser();
    } else {
      setUser(null);
      setLoading(false);
    }
  }, [firebaseUser]);

  const fetchUser = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await UserService.getCurrentUser();
      
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        setError(response.error?.message || 'Failed to fetch user');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (data: UpdateUserDTO) => {
    if (!user) return { success: false, error: 'No user found' };

    try {
      setLoading(true);
      setError(null);
      const response = await UserService.updateUser(user.id, data);
      
      if (response.success && response.data) {
        setUser(response.data);
        return { success: true, data: response.data };
      } else {
        setError(response.error?.message || 'Failed to update user');
        return { success: false, error: response.error?.message };
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async (imageUri: string) => {
    if (!user) return { success: false, error: 'No user found' };

    try {
      setLoading(true);
      setError(null);
      const response = await UserService.uploadAvatar(user.id, imageUri);
      
      if (response.success) {
        await fetchUser(); // Refresh user data
        return { success: true, data: response.data };
      } else {
        setError(response.error?.message || 'Failed to upload avatar');
        return { success: false, error: response.error?.message };
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    await fetchUser();
  };

  return {
    user,
    loading,
    error,
    updateUser,
    uploadAvatar,
    refresh,
  };
};
