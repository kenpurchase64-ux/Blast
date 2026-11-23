import React from 'react';
import { Slot } from 'expo-router';

// WEB root: serves only the marketing website pages (/, /support, /privacy).
// This module must not import anything from the native app tree.
const Root = () => <Slot />;

export default Root;
