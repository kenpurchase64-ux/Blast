import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { Head } from 'expo-router/head';
import SiteShell from '../src/site/SiteShell';

const FEATURES = [
  { icon: '🛶', title: 'Rent gear from local hosts', body: 'Kayaks, paddleboards, bicycles, camping kit and more — listed by local hosts and manufacturers.' },
  { icon: '⛵', title: 'Licensed boat excursions', body: 'Explore the lagoon with licensed local operators — safety and compliance handled by the crew.' },
  { icon: '🥾', title: 'Guided trail hikes', body: 'Discover routes with local guides who know every track, waterfall and lookout.' },
  { icon: '🎓', title: 'Specialised instruction', body: 'Level up in any adventure sport with certified local instructors.' },
  { icon: '📅', title: 'Book your dates', body: 'Hourly, daily, weekly or monthly pricing — the app computes the total, delivery included where you choose it.' },
  { icon: '🔒', title: 'Pay securely', body: 'Card payments are processed by Stripe at checkout. We never see your card details.' },
];

const Home = () => (
  <SiteShell>
    <Head>
      <title>Tide &amp; Trail — Adventure gear, excursions &amp; guided experiences</title>
      <meta name="description" content="Find, plan and book adventure and sports gear for land and water from local hosts and manufacturers — plus licensed boat excursions, guided trail hikes and adventure-sport instruction." />
    </Head>

    <View style={styles.hero}>
      <Text style={styles.h1}>Gear, excursions and expert guidance{'\n'}— all local</Text>
      <Text style={styles.lede}>
        Tide &amp; Trail is the marketplace for adventure and sports gear — land
        and water. Find, plan and book kayaks, paddleboards, bicycles and
        camping kit, licensed boat excursions, guided trail hikes and
        specialised instruction in every adventure sport.
      </Text>
      <View style={styles.heroCtaRow}>
        <Link href="/marketplace" asChild>
          <TouchableOpacity style={styles.ctaButton}>
            <Text style={styles.ctaText}>Browse the marketplace</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/register" asChild>
          <TouchableOpacity style={styles.ctaGhost}>
            <Text style={styles.ctaGhostText}>Create an account</Text>
          </TouchableOpacity>
        </Link>
      </View>
    </View>

    <View style={styles.grid}>
      {FEATURES.map((f) => (
        <View key={f.title} style={styles.card}>
          <Text style={styles.cardIcon}>{f.icon}</Text>
          <Text style={styles.cardTitle}>{f.title}</Text>
          <Text style={styles.cardBody}>{f.body}</Text>
        </View>
      ))}
    </View>

    <Text style={styles.h2}>How it works</Text>
    <View style={styles.steps}>
      <Text style={styles.step}>1. Browse gear, excursions, hikes and lessons here on the website or in the app — pick your dates.</Text>
      <Text style={styles.step}>2. Confirm your booking and pay securely at checkout.</Text>
      <Text style={styles.step}>3. Get gear delivered, meet your guide, or collect it from the host.</Text>
    </View>

    <Text style={styles.h2}>Have gear, a boat — or skills to teach?</Text>
    <Text style={styles.paragraph}>
      Start a business on TideTrail — full-time or part-time. List equipment
      for hire, run licensed excursions, guide hikes or teach your sport.
      Set your own prices and earn per booking — discovery, booking, payments
      and scheduling are handled for you.
    </Text>

    <Text style={styles.h2}>Manufacturers: put new equipment to work</Text>
    <Text style={styles.paragraph}>
      Equipment timeshare, by design. Place your new gear into the TideTrail
      pool and earn a return from many customers over its life — instead of a
      single sale. The marketplace, bookings, payments and fleet tracking are
      handled for you.
    </Text>

    <View style={styles.ctaRow}>
      <Link href="/support" asChild>
        <TouchableOpacity style={styles.ctaButton}>
          <Text style={styles.ctaText}>Questions? Get support</Text>
        </TouchableOpacity>
      </Link>
      <Link href="/privacy" asChild>
        <TouchableOpacity style={styles.ctaGhost}>
          <Text style={styles.ctaGhostText}>Read the privacy policy</Text>
        </TouchableOpacity>
      </Link>
    </View>
  </SiteShell>
);

const styles = StyleSheet.create({
  hero: { paddingVertical: 40 },
  heroCtaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 22 },
  h1: { fontSize: 34, fontWeight: 'bold', color: '#111', lineHeight: 42, marginBottom: 14 },
  lede: { fontSize: 17, color: '#555', lineHeight: 26 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 8 },
  card: { width: '47%', minWidth: 260, flexGrow: 1, borderWidth: 1, borderColor: '#E8E8E8', borderRadius: 14, padding: 18, backgroundColor: '#FCFCFC' },
  cardIcon: { fontSize: 28, marginBottom: 8 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#222', marginBottom: 4 },
  cardBody: { fontSize: 14, color: '#555', lineHeight: 21 },
  h2: { fontSize: 24, fontWeight: 'bold', color: '#111', marginTop: 28, marginBottom: 10 },
  steps: { gap: 8 },
  step: { fontSize: 15, color: '#444', lineHeight: 24 },
  paragraph: { fontSize: 15, color: '#444', lineHeight: 24 },
  ctaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 28, marginBottom: 20 },
  ctaButton: { backgroundColor: '#0B6E4F', paddingVertical: 14, paddingHorizontal: 22, borderRadius: 10 },
  ctaText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  ctaGhost: { borderWidth: 1, borderColor: '#0B6E4F', paddingVertical: 14, paddingHorizontal: 22, borderRadius: 10 },
  ctaGhostText: { color: '#0B6E4F', fontWeight: '600', fontSize: 15 },
});

export default Home;
