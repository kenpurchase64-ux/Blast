import 'react-native-gesture-handler';
import React from 'react';

// Root layout for BOTH platforms. The platform-specific behavior lives in
// `src/Root`, which is itself platform-split:
//   src/Root.tsx      (native) → boots the existing React Navigation app
//   src/Root.web.tsx  (web)    → renders the Expo Router website pages
// This keeps the native app screens out of the web bundle entirely: the web
// build resolves `Root` to Root.web.tsx, which imports nothing from src/App.
import Root from '../src/Root';

export default function RootLayout() {
  return <Root />;
}
