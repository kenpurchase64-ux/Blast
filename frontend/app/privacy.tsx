import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Head } from 'expo-router/head';
import SiteShell from '../src/site/SiteShell';
import { SUPPORT_EMAIL } from '../src/config/site';

const EFFECTIVE_DATE = '23 November 2026';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.h2}>{title}</Text>
    <Text style={styles.p}>{children}</Text>
  </View>
);

const Privacy = () => (
  <SiteShell>
    <Head>
      <title>Tide &amp; Trail — Privacy Policy</title>
    </Head>

    <Text style={styles.h1}>Privacy Policy</Text>
    <Text style={styles.lede}>Effective {EFFECTIVE_DATE}</Text>

    <Section title="Who we are">
      Tide &amp; Trail (our mobile app is called TideTrail) is a marketplace for
      adventure experiences — equipment rental (kayaks, paddleboards,
      bicycles, camping gear and more), licensed boat excursions, guided trail
      hikes and specialised instruction in adventure sports — offered by local
      hosts, operators and guides. This policy explains what data the app and
      this website handle, and your choices. Questions? Email {SUPPORT_EMAIL}.
    </Section>

    <Section title="What we collect">
      • Account data — when you register, we store your email address, a
      password (hashed by our authentication provider — we never see or store
      the plain password) and the account role you choose (renter, host,
      manufacturer or delivery partner).{'\n'}
      • Listings you create — gear details, prices, availability and any photos
      you upload.{'\n'}
      • Bookings — the equipment, excursions, guided hikes or instruction
      sessions you book, your dates, your delivery or pickup choice and the
      fees computed for the booking.{'\n'}
      • Communications — if you email us for support, we receive whatever you
      send.
    </Section>

    <Section title="Payments">
      Card payments are processed by Stripe. Your card details are entered into
      Stripe's systems and are never stored on our servers; we retain only the
      payment reference needed to reconcile your booking. Stripe's own privacy
      policy applies to its processing.
    </Section>

    <Section title="Services we rely on">
      • Supabase — account authentication, the app database and gear photo
      storage.{'\n'}
      • Stripe — payment processing.{'\n'}
      • Railway — hosts our application backend (the API the app and website
      talk to).{'\n'}
      • Expo / EAS Hosting — serves this website as static pages.{'\n'}
      These providers process data only to operate the service.
    </Section>

    <Section title="What we do NOT do">
      We do not sell your data. We do not run advertising, analytics, tracking
      pixels or third-party marketing tools in the app or on this website.
    </Section>

    <Section title="Retention & deletion">
      Your account, listings and booking records are kept while your account
      exists. You can ask us to export or delete your account data at any time
      by emailing {SUPPORT_EMAIL}; we will action it promptly. Payment records
      held by Stripe are retained under Stripe's own legal and financial
      obligations.
    </Section>

    <Section title="Your rights">
      You may request access to, correction of, or deletion of your personal
      data, and you can withdraw consent for future processing by stopping use
      of the app and asking us to delete your account. Contact{' '}
      {SUPPORT_EMAIL} — we will respond and, where required, cooperate with
      the relevant data-protection authorities.
    </Section>

    <Section title="Children">
      TideTrail is not directed at children, and we do not knowingly
      collect personal data from children. If you believe a child has created
      an account, contact us and we will remove it.
    </Section>

    <Section title="Changes to this policy">
      When a feature changes what data is collected or shared, we update this
      page with a new effective date before or when that feature ships. This
      site always shows the current version.
    </Section>

    <Section title="Contact">
      Questions, requests or complaints: {SUPPORT_EMAIL}.
    </Section>
  </SiteShell>
);

const styles = StyleSheet.create({
  h1: { fontSize: 32, fontWeight: 'bold', color: '#111', marginTop: 24, marginBottom: 4 },
  lede: { fontSize: 14, color: '#888', marginBottom: 20 },
  section: { marginBottom: 22 },
  h2: { fontSize: 19, fontWeight: 'bold', color: '#222', marginBottom: 6 },
  p: { fontSize: 14, color: '#444', lineHeight: 23 },
});

export default Privacy;
