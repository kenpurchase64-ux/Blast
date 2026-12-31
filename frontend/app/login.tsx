import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Head } from 'expo-router/head';
import SiteShell from '../src/site/SiteShell';
import { useAuth } from '../src/context/AuthContext';
import { Colors } from '../src/theme/colors';

const Login = () => {
  const { login, user, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
      router.replace('/marketplace');
    } catch (e: any) {
      setError(e?.message || 'Login failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SiteShell>
      <Head>
        <title>Tide &amp; Trail — Sign in</title>
        <meta name="description" content="Sign in to book gear and manage your bookings on Tide & Trail." />
      </Head>

      <View style={styles.card}>
        {user ? (
          <>
            <Text style={styles.h1}>You're signed in</Text>
            <Text style={styles.lede}>
              {user.email} · {user.role || 'renter'}
            </Text>
            <Link href="/marketplace" asChild>
              <TouchableOpacity style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Continue to the marketplace</Text>
              </TouchableOpacity>
            </Link>
            <TouchableOpacity style={styles.ghostButton} onPress={logout}>
              <Text style={styles.ghostButtonText}>Sign out</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.h1}>Welcome back</Text>
            <Text style={styles.lede}>Sign in to book gear and manage your bookings.</Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#999"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <TouchableOpacity
              style={[styles.primaryButton, busy && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={busy}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>Sign in</Text>
              )}
            </TouchableOpacity>

            <Link href="/register" asChild>
              <TouchableOpacity style={styles.ghostButton}>
                <Text style={styles.ghostButtonText}>Create an account</Text>
              </TouchableOpacity>
            </Link>

            <Link href="/marketplace" asChild>
              <TouchableOpacity style={styles.skipWrap}>
                <Text style={styles.skipText}>Continue without signing in</Text>
              </TouchableOpacity>
            </Link>
          </>
        )}
      </View>
    </SiteShell>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 14,
    padding: 24,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    marginTop: 16,
  },
  h1: { fontSize: 26, fontWeight: 'bold', color: '#111', marginBottom: 8 },
  lede: { fontSize: 15, color: '#666', marginBottom: 22 },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  errorText: { color: '#D93025', marginBottom: 12, fontSize: 14 },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  buttonDisabled: { opacity: 0.6 },
  ghostButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 8,
  },
  ghostButtonText: { color: Colors.primary, fontWeight: '600', fontSize: 14 },
  skipWrap: { alignItems: 'center', paddingVertical: 6 },
  skipText: { color: '#999', fontSize: 13 },
});

export default Login;