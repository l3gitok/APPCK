import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { COLORS } from '../../constants';

const HomeScreen: React.FC = () => {
  const { user, logout } = useAuth();

  const handleLogout = async (): Promise<void> => {
    const result = await logout();
    if (!result.success) {
      Alert.alert('Error', 'Logout failed: ' + result.error);
    }
  };

  return (
    <LinearGradient
      colors={COLORS.gradientPastel}
      style={styles.gradient}
    >
      <View style={styles.container}>
        <View style={styles.glassCard}>
          <Text style={styles.emoji}>🎵</Text>
          <Text style={styles.title}>Welcome to AI Music App</Text>
          <Text style={styles.subtitle}>Email: {user?.email}</Text>
          
          <TouchableOpacity style={styles.button} onPress={handleLogout}>
            <LinearGradient
              colors={COLORS.gradientPink}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              <Text style={styles.buttonText}>Logout</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  glassCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 30,
    padding: 40,
    alignItems: 'center',
    shadowColor: COLORS.glassShadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    width: '100%',
    maxWidth: 400,
  },
  emoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 30,
    textAlign: 'center',
  },
  button: {
    borderRadius: 15,
    overflow: 'hidden',
    width: '100%',
  },
  buttonGradient: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default HomeScreen;
