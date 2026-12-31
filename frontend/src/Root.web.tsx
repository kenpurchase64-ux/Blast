import React from 'react';
import { Slot } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './context/AuthContext';

// WEB root: renders the website + marketplace pages via Expo Router.
// AuthProvider gives every page shared sign-in state (AsyncStorage uses
// browser storage on web). This module must not import anything from the
// native app tree (src/App + StackNavigator stay native-only).
const Root = () => (
  <SafeAreaProvider>
    <AuthProvider>
      <Slot />
    </AuthProvider>
  </SafeAreaProvider>
);

export default Root;
