import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { getUserProfile, FirestoreUserData } from '../../services/FirestoreUserService';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLORS } from '../../constants';

export const DebugFirestoreScreen: React.FC = () => {
  const { user } = useAuth();
  const [firestoreData, setFirestoreData] = useState<FirestoreUserData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const fetchUserData = async () => {
    if (!user) {
      setError('No user logged in');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await getUserProfile(user.uid);
      setFirestoreData(data);
    } catch (err: any) {
      setError(err.message || 'Error fetching user data');
    } finally {
      setLoading(false);
    }
  };

  const createUserDocument = async () => {
    if (!user) {
      Alert.alert('Error', 'No user logged in');
      return;
    }

    Alert.alert(
      'Create User Document',
      'Tạo user document mới trong Firestore?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create',
          onPress: async () => {
            setCreating(true);
            try {
              const userRef = doc(db, 'users', user.uid);
              await setDoc(userRef, {
                email: user.email,
                displayName: user.displayName || user.email?.split('@')[0] || 'User',
                photoURL: user.photoURL || null,
                emailVerified: user.emailVerified,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                lastSignInTime: serverTimestamp(),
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
                playlists: [],
                favorites: [],
              });
              Alert.alert('Success', 'User document created!');
              await fetchUserData();
            } catch (err: any) {
              Alert.alert('Error', err.message || 'Failed to create user document');
            } finally {
              setCreating(false);
            }
          },
        },
      ]
    );
  };

  useEffect(() => {
    fetchUserData();
  }, [user]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔍 Debug Firestore User Data</Text>
      </View>

      <TouchableOpacity style={styles.refreshButton} onPress={fetchUserData}>
        <Text style={styles.refreshText}>🔄 Refresh Data</Text>
      </TouchableOpacity>

      {!firestoreData && !loading && (
        <TouchableOpacity 
          style={[styles.refreshButton, { backgroundColor: '#4caf50' }]} 
          onPress={createUserDocument}
          disabled={creating}
        >
          <Text style={styles.refreshText}>
            {creating ? '⏳ Creating...' : '➕ Create User Document'}
          </Text>
        </TouchableOpacity>
      )}

      {loading && <Text style={styles.loading}>Loading...</Text>}
      {error && <Text style={styles.error}>❌ Error: {error}</Text>}

      {user && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Firebase Auth User:</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.code}>{JSON.stringify({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              emailVerified: user.emailVerified,
              providerId: user.providerId,
            }, null, 2)}</Text>
          </View>
        </View>
      )}

      {firestoreData ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✅ Firestore User Document:</Text>
          <View style={styles.codeBlock}>
            <Text style={styles.code}>{JSON.stringify(firestoreData, null, 2)}</Text>
          </View>
          
          <View style={styles.checkSection}>
            <Text style={styles.checkTitle}>Validation:</Text>
            <Text style={styles.checkItem}>
              {firestoreData.email ? '✅' : '❌'} Email: {firestoreData.email || 'Missing'}
            </Text>
            <Text style={styles.checkItem}>
              {firestoreData.displayName ? '✅' : '❌'} Display Name: {firestoreData.displayName || 'Missing'}
            </Text>
            <Text style={styles.checkItem}>
              {firestoreData.preferences ? '✅' : '❌'} Preferences: {firestoreData.preferences ? 'OK' : 'Missing'}
            </Text>
            <Text style={styles.checkItem}>
              {firestoreData.stats ? '✅' : '❌'} Stats: {firestoreData.stats ? 'OK' : 'Missing'}
            </Text>
            <Text style={styles.checkItem}>
              {firestoreData.createdAt ? '✅' : '❌'} Created At: {firestoreData.createdAt ? 'OK' : 'Missing'}
            </Text>
            <Text style={styles.checkItem}>
              {firestoreData.playlists !== undefined ? '✅' : '❌'} Playlists: {Array.isArray(firestoreData.playlists) ? `Array[${firestoreData.playlists.length}]` : 'Missing'}
            </Text>
            <Text style={styles.checkItem}>
              {firestoreData.favorites !== undefined ? '✅' : '❌'} Favorites: {Array.isArray(firestoreData.favorites) ? `Array[${firestoreData.favorites.length}]` : 'Missing'}
            </Text>
          </View>
        </View>
      ) : (
        !loading && !error && (
          <View style={styles.section}>
            <Text style={styles.warning}>⚠️ No Firestore data found for this user</Text>
          </View>
        )
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },
  header: {
    marginBottom: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  refreshButton: {
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  refreshText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  loading: {
    color: COLORS.text,
    textAlign: 'center',
    fontSize: 16,
  },
  error: {
    color: '#f44336',
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 20,
  },
  warning: {
    color: '#ff9800',
    textAlign: 'center',
    fontSize: 16,
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  codeBlock: {
    backgroundColor: '#1e1e1e',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  code: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#fff',
  },
  checkSection: {
    marginTop: 16,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
  },
  checkTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 8,
  },
  checkItem: {
    fontSize: 13,
    color: COLORS.text,
    marginVertical: 4,
    fontFamily: 'monospace',
  },
});
