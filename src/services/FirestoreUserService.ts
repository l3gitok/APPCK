import { doc, getDoc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

// Interface cho user document trong Firestore
export interface FirestoreUserData {
  uid: string;
  email: string | null;
  displayName: string;
  photoURL: string | null;
  emailVerified: boolean;
  createdAt?: any;
  updatedAt?: any;
  lastSignInTime?: any;
  preferences?: {
    theme: 'light' | 'dark';
    language: string;
    notifications: boolean;
  };
  stats?: {
    songsPlayed: number;
    playlistsCreated: number;
    favoriteCount: number;
  };
  playlists?: string[]; // Array of playlist IDs
  favorites?: string[]; // Array of song IDs
}

// Lấy user profile từ Firestore
export const getUserProfile = async (uid: string): Promise<FirestoreUserData | null> => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return { uid, ...userSnap.data() } as FirestoreUserData;
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
};

// Update user preferences
export const updateUserPreferences = async (
  uid: string,
  preferences: Partial<FirestoreUserData['preferences']>
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      preferences,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating user preferences:', error);
    throw error;
  }
};

// Update user profile (displayName, photoURL)
export const updateUserProfile = async (
  uid: string,
  data: { displayName?: string; photoURL?: string }
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Add song to favorites
export const addToFavorites = async (uid: string, songId: string): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const currentFavorites = userSnap.data().favorites || [];
      if (!currentFavorites.includes(songId)) {
        await updateDoc(userRef, {
          favorites: [...currentFavorites, songId],
          'stats.favoriteCount': (userSnap.data().stats?.favoriteCount || 0) + 1,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    console.error('Error adding to favorites:', error);
    throw error;
  }
};

// Remove song from favorites
export const removeFromFavorites = async (uid: string, songId: string): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const currentFavorites = userSnap.data().favorites || [];
      const newFavorites = currentFavorites.filter((id: string) => id !== songId);
      await updateDoc(userRef, {
        favorites: newFavorites,
        'stats.favoriteCount': Math.max((userSnap.data().stats?.favoriteCount || 0) - 1, 0),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('Error removing from favorites:', error);
    throw error;
  }
};

// Increment songs played count
export const incrementSongsPlayed = async (uid: string): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      await updateDoc(userRef, {
        'stats.songsPlayed': (userSnap.data().stats?.songsPlayed || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('Error incrementing songs played:', error);
    throw error;
  }
};

// Add playlist reference
export const addPlaylistReference = async (uid: string, playlistId: string): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const currentPlaylists = userSnap.data().playlists || [];
      if (!currentPlaylists.includes(playlistId)) {
        await updateDoc(userRef, {
          playlists: [...currentPlaylists, playlistId],
          'stats.playlistsCreated': (userSnap.data().stats?.playlistsCreated || 0) + 1,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    console.error('Error adding playlist reference:', error);
    throw error;
  }
};
