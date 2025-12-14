import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../config/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  GoogleAuthProvider,
  signInWithCredential,
  sendEmailVerification,
  reload,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { AuthResult } from '../types';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  sendVerificationEmail: () => Promise<AuthResult>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Configure Google Sign-In
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token, access_token } = response.params;
      
      // Kiểm tra xem có id_token hoặc access_token không
      if (id_token) {
        const credential = GoogleAuthProvider.credential(id_token);
        signInWithCredential(auth, credential)
          .then(() => {
            console.log('Google Sign-In successful with id_token');
          })
          .catch((error) => {
            console.error('Error signing in with Google (id_token):', error);
          });
      } else if (access_token) {
        const credential = GoogleAuthProvider.credential(null, access_token);
        signInWithCredential(auth, credential)
          .then(() => {
            console.log('Google Sign-In successful with access_token');
          })
          .catch((error) => {
            console.error('Error signing in with Google (access_token):', error);
          });
      } else {
        console.error('No valid token received from Google OAuth');
      }
    } else if (response?.type === 'error') {
      console.error('Google OAuth error:', response.error);
    }
  }, [response]);

  // Helper: Lưu/update user document trong Firestore
  const createOrUpdateUserDocument = async (firebaseUser: FirebaseUser) => {
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      const userSnap = await getDoc(userRef);

      const userData = {
        email: firebaseUser.email,
        displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
        photoURL: firebaseUser.photoURL || null,
        emailVerified: firebaseUser.emailVerified,
        lastSignInTime: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (!userSnap.exists()) {
        // Tạo mới user document
        await setDoc(userRef, {
          ...userData,
          createdAt: serverTimestamp(),
          preferences: {
            theme: 'light',
            language: 'vi',
            notifications: true,
          },
          stats: {
            songsPlayed: 0,
            playlistsCreated: 0,
            favoriteCount: 0,
          },
        });
      } else {
        // Update existing user
        await setDoc(userRef, userData, { merge: true });
      }
    } catch (error) {
      console.error('Error creating/updating user document:', error);
    }
  };

  useEffect(() => {
    // Listen for authentication state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // Save token to AsyncStorage
        const token = await firebaseUser.getIdToken();
        await AsyncStorage.setItem('userToken', token);
        // Lưu/update user vào Firestore
        await createOrUpdateUserDocument(firebaseUser);
      } else {
        setUser(null);
        await AsyncStorage.removeItem('userToken');
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const register = async (email: string, password: string): Promise<AuthResult> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Tự động gửi email verification sau khi đăng ký
      await sendEmailVerification(userCredential.user);
      // Tạo user document trong Firestore
      await createOrUpdateUserDocument(userCredential.user);
      return { success: true, user: userCredential.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const logout = async (): Promise<AuthResult> => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('userToken');
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const signInWithGoogle = async (): Promise<AuthResult> => {
    try {
      await promptAsync();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const sendVerificationEmail = async (): Promise<AuthResult> => {
    try {
      if (!auth.currentUser) {
        return { success: false, error: 'Không tìm thấy user' };
      }
      
      if (auth.currentUser.emailVerified) {
        return { success: false, error: 'Email đã được xác thực' };
      }

      await sendEmailVerification(auth.currentUser);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  };

  const refreshUser = async (): Promise<void> => {
    if (auth.currentUser) {
      await reload(auth.currentUser);
      setUser({ ...auth.currentUser });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        signInWithGoogle,
        sendVerificationEmail,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => useContext(AuthContext);
