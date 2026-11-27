import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// NATIVE root: the existing app, unchanged. No app screens change and Expo
// Router screens never mount on native.
import App from './App';

const Root = () => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <App />
  </GestureHandlerRootView>
);

export default Root;
