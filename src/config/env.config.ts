import Constants from 'expo-constants';

// Helper to safely get config values
const getConfigValue = (key: string): string => {
  const value = Constants.expoConfig?.extra?.[key];
  if (!value) {
    console.warn(`Missing config value for: ${key}`);
    return '';
  }
  return value;
};

// Firebase Configuration
export const firebaseConfig = {
  apiKey: getConfigValue('firebaseApiKey'),
  authDomain: getConfigValue('firebaseAuthDomain'),
  projectId: getConfigValue('firebaseProjectId'),
  storageBucket: getConfigValue('firebaseStorageBucket'),
  messagingSenderId: getConfigValue('firebaseMessagingSenderId'),
  appId: getConfigValue('firebaseAppId'),
  measurementId: getConfigValue('firebaseMeasurementId'),
};

// API Configuration
export const API_BASE_URL = getConfigValue('apiBaseUrl');
