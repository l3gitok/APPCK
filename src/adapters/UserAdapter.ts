/**
 * User Adapter
 * Chuyển đổi dữ liệu từ API/Firebase sang model và ngược lại
 */

import { User as FirebaseUser } from 'firebase/auth';
import { User, UserPreferences, UserSubscription, CreateUserDTO, UpdateUserDTO } from '../models';

export class UserAdapter {
  /**
   * Chuyển đổi Firebase User sang App User Model
   */
  static fromFirebase(firebaseUser: FirebaseUser): Partial<User> {
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName: firebaseUser.displayName || undefined,
      photoURL: firebaseUser.photoURL || undefined,
      createdAt: firebaseUser.metadata.creationTime 
        ? new Date(firebaseUser.metadata.creationTime) 
        : new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Chuyển đổi API response sang User Model
   */
  static fromApiResponse(apiData: any): User {
    return {
      id: apiData.id || apiData._id,
      email: apiData.email,
      displayName: apiData.displayName || apiData.display_name,
      photoURL: apiData.photoURL || apiData.photo_url,
      createdAt: new Date(apiData.createdAt || apiData.created_at),
      updatedAt: new Date(apiData.updatedAt || apiData.updated_at),
      preferences: apiData.preferences ? this.adaptPreferences(apiData.preferences) : undefined,
      subscription: apiData.subscription ? this.adaptSubscription(apiData.subscription) : undefined,
    };
  }

  /**
   * Chuyển đổi User Model sang API request format
   */
  static toApiRequest(user: CreateUserDTO | UpdateUserDTO): any {
    const apiData: any = {};

    if ('email' in user) {
      apiData.email = user.email;
    }

    if ('password' in user) {
      apiData.password = user.password;
    }

    if (user.displayName !== undefined) {
      apiData.display_name = user.displayName;
    }

    if ('photoURL' in user && user.photoURL !== undefined) {
      apiData.photo_url = user.photoURL;
    }

    if ('preferences' in user && user.preferences !== undefined) {
      apiData.preferences = user.preferences;
    }

    return apiData;
  }

  /**
   * Adapt preferences từ API
   */
  private static adaptPreferences(data: any): UserPreferences {
    return {
      theme: data.theme || 'light',
      notifications: data.notifications !== undefined ? data.notifications : true,
      language: data.language || 'en',
      autoPlay: data.autoPlay !== undefined ? data.autoPlay : data.auto_play !== undefined ? data.auto_play : true,
    };
  }

  /**
   * Adapt subscription từ API
   */
  private static adaptSubscription(data: any): UserSubscription {
    return {
      plan: data.plan || 'free',
      startDate: new Date(data.startDate || data.start_date),
      endDate: data.endDate || data.end_date ? new Date(data.endDate || data.end_date) : undefined,
      isActive: data.isActive !== undefined ? data.isActive : data.is_active !== undefined ? data.is_active : false,
    };
  }

  /**
   * Validate user data
   */
  static validate(user: Partial<User>): boolean {
    if (!user.email || !user.email.includes('@')) {
      return false;
    }
    return true;
  }
}
