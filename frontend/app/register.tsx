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

const ROLES = [
  { value: 'renter', label: 'Renter' },
  { value: 'host', label: 'Host' },
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'delivery_partner', label: 'Delivery Partner' },
];

const Register = () => {
  const { register } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('renter');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleRegister = async () => {
    if (!email.trim() || !password) {
      setError('Enter an email and a password (6+ characters).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await register(email.trim(), password, role);
      router.replace('/marketplace');
    } catch (e: any) {
      setError(e?.message || 'Registration failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SiteShell>
      <Head>
        <title>Tide &amp; Trail — Create account</title>
        <meta
          name="description"
          content="Join Tide & Trail as a renter, host, manufacturer or delivery partner."
        />
      </Head>

      <View style={styles.card}>
        <Text style={styles.h1}>Create your account</Text>
        <Text style={styles.lede}>
          Join as a renter, host, manufacturer or delivery partner.
        </Text>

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
          placeholder="Password (6+ characters)"
          placeholderTextColor="#999"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text style={styles.label}>I am a…</Text>
        <View style={styles.roleRow}>
          {ROLES.map((r) => {
            const active = role === r.value;
            return (
              <TouchableOpacity
                key={r.value}
                style={[styles.roleChip, active && styles.roleChipActive]}
                onPress={() => setRole(r.value)}
              >
                <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                  {active ? '✓ ' : ''}
                  {r.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={[styles.primaryButton, busy && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Create account</Text>
          )}
        </TouchableOpacity>

        <Link href="/login" asChild>
          <TouchableOpacity style={styles.ghostButton}>
            <Text style={styles.ghostButtonText}>Already have an account? Sign in</Text>
          </TouchableOpacity>
        </Link>

        <Text style={styles.legalText}>
          By creating an account you agree to our{' '}
          <Link href="/privacy" asChild>
            <Text style={styles.legalLink}>Privacy Policy</Text>
          </Link>
          .
        </Text>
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
  label: { fontSize: 14, fontWeight: '600', color: '#444', marginBottom: 8 },
  roleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  roleChip: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 42,
    backgroundColor: '#fff',
  },
  roleChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  roleChipText: { color: '#444', fontSize: 14, fontWeight: '600' },
  roleChipTextActive: { color: '#fff' },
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
    marginBottom: 10,
  },
  ghostButtonText: { color: Colors.primary, fontWeight: '600', fontSize: 14 },
  legalText: { fontSize: 13, color: '#888', textAlign: 'center', lineHeight: 20, marginTop: 4 },
  legalLink: { color: Colors.primary, fontWeight: '600' },
});

export default Register;