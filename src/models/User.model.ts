/**
 * User Model
 * Định nghĩa cấu trúc dữ liệu cho User
 */

export interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  createdAt: Date;
  updatedAt: Date;
  // Thêm các field khác tùy theo yêu cầu
  preferences?: UserPreferences;
  subscription?: UserSubscription;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  notifications: boolean;
  language: string;
  autoPlay: boolean;
}

export interface UserSubscription {
  plan: 'free' | 'premium' | 'pro';
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
}

// DTO - Data Transfer Object cho API requests/responses
export interface CreateUserDTO {
  email: string;
  password: string;
  displayName?: string;
}

export interface UpdateUserDTO {
  displayName?: string;
  photoURL?: string;
  preferences?: Partial<UserPreferences>;
}

export interface UserResponse {
  user: User;
  token: string;
}

// Type guards
export const isUser = (obj: any): obj is User => {
  return (
    obj &&
    typeof obj.id === 'string' &&
    typeof obj.email === 'string'
  );
};
