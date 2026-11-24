import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, ScrollView } from 'react-native';
import { Link } from 'expo-router';
import { SUPPORT_EMAIL } from '../config/site';

/**
 * Shared chrome for the marketing website pages (web only). The native app
 * never renders these components.
 */
const SiteShell = ({ children }: { children: React.ReactNode }) => (
  <ScrollView style={styles.page} contentContainerStyle={styles.content}>
    <View style={styles.nav}>
      <Link href="/" asChild>
        <TouchableOpacity>
          <Text style={styles.brand}>Tide &amp; Trail</Text>
        </TouchableOpacity>
      </Link>
      <View style={styles.navLinks}>
        <Link href="/" asChild>
          <TouchableOpacity>
            <Text style={styles.navLink}>Home</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/support" asChild>
          <TouchableOpacity>
            <Text style={styles.navLink}>Support</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/privacy" asChild>
          <TouchableOpacity>
            <Text style={styles.navLink}>Privacy</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>

    <View style={styles.body}>{children}</View>

    <View style={styles.footer}>
      <Text style={styles.footerText}>
        © {new Date().getFullYear()} Tide &amp; Trail ·{' '}
        <Text style={styles.footerLink} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
          {SUPPORT_EMAIL}
        </Text>
      </Text>
    </View>
  </ScrollView>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#fff' },
  content: { flexGrow: 1 },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    backgroundColor: '#fff',
  },
  brand: { fontSize: 20, fontWeight: 'bold', color: '#0B6E4F' },
  navLinks: { flexDirection: 'row', gap: 20 },
  navLink: { fontSize: 15, color: '#444', fontWeight: '600' },
  body: { flex: 1, maxWidth: 860, width: '100%', alignSelf: 'center', padding: 24 },
  footer: { padding: 24, borderTopWidth: 1, borderTopColor: '#EEE', backgroundColor: '#FAFAFA' },
  footerText: { fontSize: 13, color: '#777', textAlign: 'center' },
  footerLink: { color: '#0B6E4F', fontWeight: '600' },
});

export default SiteShell;
