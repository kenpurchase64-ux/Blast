import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Head } from 'expo-router/head';
import SiteShell from '../src/site/SiteShell';
import { SUPPORT_EMAIL } from '../src/config/site';

const FAQS = [
  {
    q: 'What can I book?',
    a: 'Adventure equipment (kayaks, paddleboards, bicycles, camping gear and more), licensed boat excursions, guided trail hikes and specialised instruction across adventure sports — all offered by local hosts, operators and guides.',
  },
  {
    q: 'How do I book?',
    a: 'Open the TideTrail app, browse or search the marketplace, pick your dates and confirm the booking. Prices are computed for you — hourly, daily, weekly or monthly, delivery included where you choose it.',
  },
  {
    q: 'Are boat excursions licensed and safe?',
    a: 'Boat excursions are offered by licensed local operators in line with local maritime licensing and safety requirements — you ride with an experienced crew rather than handling the boat yourself.',
  },
  {
    q: 'Can I cancel a booking?',
    a: 'Yes. Open My Bookings in the app and cancel any booking that is still pending or confirmed.',
  },
  {
    q: 'How does delivery work?',
    a: 'Choose delivery when booking and the fee is shown before you pay — standard, premium, utility and heavy-haul tiers are available depending on the gear. You can also pick the gear up from the host.',
  },
  {
    q: 'How do payments work?',
    a: 'You pay by card at checkout. Payments are processed by Stripe; your card details go directly to Stripe and are never stored by us.',
  },
  {
    q: 'How do I list my own gear or services?',
    a: 'Register as a host or manufacturer, then use the Add Gear screen to list equipment, excursions, guided hikes or instruction with photos, prices and availability.',
  },
  {
    q: 'Something else?',
    a: `Email us at ${SUPPORT_EMAIL} and we'll get back to you.`,
  },
];

const Support = () => (
  <SiteShell>
    <Head>
      <title>Tide &amp; Trail — Support</title>
      <meta name="description" content="Support for bookings, gear rental, excursions, guided hikes and instruction." />
    </Head>

    <Text style={styles.h1}>Support</Text>
    <Text style={styles.lede}>Questions about bookings, gear, excursions or your account? We're here to help.</Text>

    <TouchableOpacity style={styles.emailCard} onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}>
      <Text style={styles.emailLabel}>Email us</Text>
      <Text style={styles.email}>{SUPPORT_EMAIL}</Text>
    </TouchableOpacity>

    <Text style={styles.h2}>Frequently asked questions</Text>
    {FAQS.map((f) => (
      <View key={f.q} style={styles.faq}>
        <Text style={styles.q}>{f.q}</Text>
        <Text style={styles.a}>{f.a}</Text>
      </View>
    ))}
  </SiteShell>
);

const styles = StyleSheet.create({
  h1: { fontSize: 32, fontWeight: 'bold', color: '#111', marginTop: 24, marginBottom: 8 },
  lede: { fontSize: 16, color: '#555', lineHeight: 24, marginBottom: 24 },
  emailCard: { borderWidth: 1, borderColor: '#E8E8E8', borderRadius: 14, padding: 20, backgroundColor: '#FCFCFC', marginBottom: 8 },
  emailLabel: { fontSize: 13, color: '#777', marginBottom: 4 },
  email: { fontSize: 20, fontWeight: 'bold', color: '#0B6E4F' },
  h2: { fontSize: 22, fontWeight: 'bold', color: '#111', marginTop: 28, marginBottom: 12 },
  faq: { marginBottom: 18 },
  q: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 4 },
  a: { fontSize: 14, color: '#555', lineHeight: 22 },
});

export default Support;
