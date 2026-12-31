import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { Link, usePathname } from 'expo-router';
import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REGISTRATION_NOTE } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { Colors } from '../theme/colors';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/bookings', label: 'My Bookings' },
  { href: '/support', label: 'Support' },
  { href: '/privacy', label: 'Privacy' },
];

/**
 * Shared chrome for the website pages (web only). The native app never
 * renders these components. Includes the responsive nav, sign-in state and
 * the UK company footer.
 */
const SiteShell = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const narrow = width < 720;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.nav}>
        <View style={[styles.navInner, narrow && styles.navInnerNarrow]}>
          <Link href="/" asChild>
            <TouchableOpacity>
              <Text style={styles.brand}>Tide &amp; Trail</Text>
            </TouchableOpacity>
          </Link>
          <View style={[styles.navLinks, narrow && styles.navLinksNarrow]}>
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} asChild>
                <TouchableOpacity>
                  <Text
                    style={[
                      styles.navLink,
                      pathname === l.href && styles.navLinkActive,
                    ]}
                  >
                    {l.label}
                  </Text>
                </TouchableOpacity>
              </Link>
            ))}
          </View>
          <View style={[styles.authRow, narrow && styles.authRowNarrow]}>
            {user ? (
              <>
                <Text style={styles.authEmail} numberOfLines={1}>
                  {user.email}
                </Text>
                <Link href="/bookings" asChild>
                  <TouchableOpacity style={styles.ghostPill}>
                    <Text style={styles.ghostPillText}>My bookings</Text>
                  </TouchableOpacity>
                </Link>
                <TouchableOpacity style={styles.solidPill} onPress={logout}>
                  <Text style={styles.solidPillText}>Sign out</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Link href="/login" asChild>
                  <TouchableOpacity style={styles.ghostPill}>
                    <Text style={styles.ghostPillText}>Sign in</Text>
                  </TouchableOpacity>
                </Link>
                <Link href="/register" asChild>
                  <TouchableOpacity style={styles.solidPill}>
                    <Text style={styles.solidPillText}>Create account</Text>
                  </TouchableOpacity>
                </Link>
              </>
            )}
          </View>
        </View>
      </View>

      <View style={[styles.body, narrow && styles.bodyNarrow]}>{children}</View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © {new Date().getFullYear()} Tide &amp; Trail · {COMPANY_NAME} —{' '}
          {COMPANY_REGISTRATION_NOTE}
        </Text>
        <Text style={styles.footerText}>
          <Text
            style={styles.footerLink}
            onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
          >
            {SUPPORT_EMAIL}
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff' },
  content: { flexGrow: 1 },
  nav: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#fff',
  },
  navInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  navInnerNarrow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
  },
  brand: { fontSize: 20, fontWeight: 'bold', color: '#0B6E4F' },
  navLinks: { flexDirection: 'row', gap: 20, alignItems: 'center' },
  navLinksNarrow: { flexWrap: 'wrap', gap: 14 },
  navLink: { fontSize: 15, color: '#444', fontWeight: '600' },
  navLinkActive: { color: '#0B6E4F' },
  authRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  authRowNarrow: { flexDirection: 'row', flexWrap: 'wrap', width: '100%', gap: 10 },
  authEmail: { fontSize: 13, color: '#777', maxWidth: 180 },
  ghostPill: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 18,
    backgroundColor: '#fff',
  },
  ghostPillText: { color: Colors.primary, fontWeight: '600', fontSize: 14 },
  solidPill: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  solidPillText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  body: {
    flex: 1,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    padding: 24,
  },
  bodyNarrow: { padding: 16 },
  footer: { padding: 24, borderTopWidth: 1, borderTopColor: '#EEE', backgroundColor: '#FAFAFA' },
  footerText: { fontSize: 13, color: '#777', textAlign: 'center', marginBottom: 4 },
  footerLink: { color: '#0B6E4F', fontWeight: '600' },
});

export default SiteShell;
