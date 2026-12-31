import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Image,
  useWindowDimensions,
} from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import { Head } from 'expo-router/head';
import { Calendar } from 'react-native-calendars';
import SiteShell from '../../src/site/SiteShell';
import { bookingService } from '../../src/services/booking';
import { useAuth } from '../../src/context/AuthContext';
import { Colors } from '../../src/theme/colors';
import { isServiceOffering } from '../../src/lib/offering';

const LOGISTICS_OPTIONS = ['standard', 'premium_courier', 'utility_vehicle', 'heavy_haul'];

/** Local-date safe list of YYYY-MM-DD strings between two ISO dates. */
const eachDay = (start: string, end: string): string[] => {
  const out: string[] = [];
  const d = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  while (d <= last) {
    const y = d.getFullYear();
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    out.push(`${y}-${m}-${day}`);
    d.setDate(d.getDate() + 1);
  }
  return out;
};

const GearDetail = () => {
  const params = useLocalSearchParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const wide = width >= 980;

  const [gear, setGear] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Booking state — mirrors the app's Selection screen.
  const [range, setRange] = useState<{ start: string | null; end: string | null }>({
    start: null,
    end: null,
  });
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [persons, setPersons] = useState(1);
  const [logisticsType, setLogisticsType] = useState('standard');
  const [requiresTrailer, setRequiresTrailer] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [paymentPending, setPaymentPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setLoadError(null);
        const data = await bookingService.getGearById(id);
        if (!cancelled) setGear(data);
      } catch (e: any) {
        if (!cancelled) setLoadError(e?.message || 'Could not load this listing.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const isService = isServiceOffering(gear || {});
  const datesChosen = !!(range.start && range.end);
  const startDate = datesChosen ? `${range.start}T${startTime}:00` : '';
  const endDate = datesChosen ? `${range.end}T${endTime}:00` : '';

  // Same pricing formula as the app's Selection screen. The backend confirms
  // the final price (incl. campaign rules) when the booking is created.
  const durationHours = datesChosen
    ? Math.max(0, (new Date(endDate).getTime() - new Date(startDate).getTime()) / 36e5)
    : 0;
  const conditionMultiplier =
    gear?.condition === 'used' ? 0.8 : gear?.condition === 'well_used' ? 0.6 : 1;
  const freeWindow = gear?.free_hours || 2;
  const billableHours = Math.max(0, durationHours - freeWindow);
  const estimate = billableHours * (gear?.price_per_hour || 0) * conditionMultiplier * persons;

  const onDayPress = (day: any) => {
    if (!range.start || (range.start && range.end)) {
      setRange({ start: day.dateString, end: null });
    } else if (day.dateString < range.start) {
      setRange({ start: day.dateString, end: null });
    } else {
      setRange({ start: range.start, end: day.dateString });
    }
  };

  const markedDates: Record<string, any> = {};
  if (range.start && range.end) {
    eachDay(range.start, range.end).forEach((d) => {
      markedDates[d] = { color: '#DCEFE7', textColor: Colors.textPrimary };
    });
    markedDates[range.start] = { startingDay: true, color: Colors.primary, textColor: '#fff' };
    markedDates[range.end] = { endingDay: true, color: Colors.primary, textColor: '#fff' };
  } else if (range.start) {
    markedDates[range.start] = {
      startingDay: true,
      endingDay: true,
      color: Colors.primary,
      textColor: '#fff',
    };
  }

  const handleConfirm = async () => {
    if (!datesChosen) {
      setSubmitError('Select your dates first.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const booking = await bookingService.createBooking({
        gear_id: gear.id,
        user_id: user?.id ?? null,
        start_date: startDate,
        end_date: endDate,
        logistics_type: logisticsType,
        campaign_id: gear.campaign_id || null,
        listing_type: gear.listing_type,
        requires_trailer: requiresTrailer,
        persons,
      });
      setBookingResult(booking);
      setPaymentPending(!!booking?.client_secret);
    } catch (e: any) {
      setSubmitError(e?.message || 'Booking failed — please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SiteShell>
      <Head>
        <title>{gear ? `${gear.name} — Tide & Trail` : 'Tide & Trail — Listing'}</title>
        <meta
          name="description"
          content={
            gear?.description?.slice(0, 150) ||
            'Book adventure gear, excursions and instruction on Tide & Trail.'
          }
        />
      </Head>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : !gear ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{loadError || 'Listing not found.'}</Text>
          <Link href="/marketplace" asChild>
            <TouchableOpacity style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Back to marketplace</Text>
            </TouchableOpacity>
          </Link>
        </View>
      ) : (
        <>
          <View style={styles.hero}>
            {gear.image_url ? (
              <Image source={{ uri: gear.image_url }} style={styles.heroImage} />
            ) : (
              <View style={[styles.heroImage, styles.heroPlaceholder]}>
                <Text style={styles.heroPlaceholderEmoji}>🛶</Text>
              </View>
            )}
            <View style={styles.badgeRow}>
              {gear.is_campaign_item && (
                <View style={styles.campaignBadge}>
                  <Text style={styles.badgeText}>CAMPAIGN</Text>
                </View>
              )}
              <View style={styles.conditionBadge}>
                <Text style={styles.badgeText}>{gear.condition}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.columns, wide && styles.columnsWide]}>
            <View style={styles.mainCol}>
              <Text style={styles.h1}>{gear.name}</Text>
              <Text style={styles.subtitle}>{gear.category}</Text>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>
                  {isService ? 'Price per person / hour' : 'Hourly rate'}
                </Text>
                <Text style={styles.infoValue}>${gear.price_per_hour ?? '—'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Availability</Text>
                <Text style={styles.infoValue}>
                  {gear.is_available === false ? 'Currently unavailable' : 'Available now'}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Free window</Text>
                <Text style={styles.infoValue}>{freeWindow} hours</Text>
              </View>

              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>
                {gear.description || 'No description provided for this listing yet.'}
              </Text>

              {gear.campaign_id ? (
                <View style={styles.campaignNote}>
                  <Text style={styles.campaignNoteText}>
                    A campaign discount applies to this listing — the final total is confirmed by
                    the backend when you book.
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={[styles.bookCol, wide && styles.bookColWide]}>
              <View style={styles.bookCard}>
                {bookingResult ? (
                  <View style={styles.successBox}>
                    <View style={styles.successCircle}>
                      <Text style={styles.successIcon}>✓</Text>
                    </View>
                    <Text style={styles.successTitle}>Booking confirmed!</Text>
                    <Text style={styles.successBody}>
                      {paymentPending
                        ? 'Your booking is created and pending payment — card checkout arrives with the Stripe launch. The host has been notified.'
                        : 'Your adventure is ready. We’ve notified the owner and the logistics team.'}
                    </Text>
                    {bookingResult?.id ? (
                      <Text style={styles.successRef}>
                        Booking ref: {String(bookingResult.id).slice(0, 8)}
                      </Text>
                    ) : null}
                    <Link href="/bookings" asChild>
                      <TouchableOpacity style={styles.primaryButton}>
                        <Text style={styles.primaryButtonText}>View my bookings</Text>
                      </TouchableOpacity>
                    </Link>
                    <Link href="/marketplace" asChild>
                      <TouchableOpacity style={styles.ghostButton}>
                        <Text style={styles.ghostButtonText}>Keep browsing</Text>
                      </TouchableOpacity>
                    </Link>
                  </View>
                ) : (
                  <>
                    <Text style={styles.bookTitle}>
                      Book this {isService ? 'experience' : 'gear'}
                    </Text>

                    <Text style={styles.fieldLabel}>Dates</Text>
                    <View style={styles.calendarCard}>
                      <Calendar
                        markingType={range.start && range.end ? 'period' : 'simple'}
                        onDayPress={onDayPress}
                        minDate={new Date().toISOString().split('T')[0]}
                        markedDates={markedDates}
                        theme={{
                          todayTextColor: Colors.primary,
                          dayTextColor: '#1A1A1A',
                          arrowColor: Colors.primary,
                          selectedDayBackgroundColor: Colors.primary,
                          selectedDayTextColor: '#fff',
                        }}
                      />
                    </View>
                    <Text style={styles.dateSummary}>
                      {datesChosen
                        ? `${range.start} → ${range.end}`
                        : 'Pick a start date, then an end date'}
                    </Text>

                    {datesChosen && (
                      <View style={styles.timesRow}>
                        <View style={styles.timeBox}>
                          <Text style={styles.fieldLabel}>Start time</Text>
                          <TextInput
                            style={styles.timeInput}
                            value={startTime}
                            onChangeText={setStartTime}
                            placeholder="09:00"
                          />
                        </View>
                        <View style={styles.timeBox}>
                          <Text style={styles.fieldLabel}>End time</Text>
                          <TextInput
                            style={styles.timeInput}
                            value={endTime}
                            onChangeText={setEndTime}
                            placeholder="17:00"
                          />
                        </View>
                      </View>
                    )}

                    {isService && (
                      <>
                        <Text style={styles.fieldLabel}>Number of people</Text>
                        <View style={styles.stepperRow}>
                          <TouchableOpacity
                            style={styles.stepBtn}
                            onPress={() => setPersons((p) => Math.max(1, p - 1))}
                          >
                            <Text style={styles.stepBtnText}>−</Text>
                          </TouchableOpacity>
                          <Text style={styles.stepCount}>{persons}</Text>
                          <TouchableOpacity
                            style={styles.stepBtn}
                            onPress={() => setPersons((p) => Math.min(12, p + 1))}
                          >
                            <Text style={styles.stepBtnText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </>
                    )}

                    <Text style={styles.fieldLabel}>Logistics</Text>
                    <View style={styles.chipsRow}>
                      {LOGISTICS_OPTIONS.map((t) => (
                        <TouchableOpacity
                          key={t}
                          style={[styles.chip, logisticsType === t && styles.chipActive]}
                          onPress={() => setLogisticsType(t)}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              logisticsType === t && styles.chipTextActive,
                            ]}
                          >
                            {t.replace(/_/g, ' ')}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <View style={styles.trailerRow}>
                      <Text style={styles.fieldLabel}>Requires trailer?</Text>
                      <TouchableOpacity
                        style={[styles.chip, requiresTrailer && styles.chipActive]}
                        onPress={() => setRequiresTrailer(!requiresTrailer)}
                      >
                        <Text style={[styles.chipText, requiresTrailer && styles.chipTextActive]}>
                          {requiresTrailer ? 'Yes' : 'No'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.estimateBox}>
                      <View style={styles.estimateRow}>
                        <Text style={styles.estimateLabel}>
                          Estimated total{persons > 1 ? ` (${persons} people)` : ''}
                        </Text>
                        <Text style={styles.estimateValue}>${estimate.toFixed(2)}</Text>
                      </View>
                      <Text style={styles.estimateNote}>
                        {durationHours > 0
                          ? `${durationHours.toFixed(1)} h booked · ${freeWindow} h free window applied · backend confirms the final total`
                          : 'Select dates to see the total'}
                      </Text>
                    </View>

                    {!user && (
                      <Text style={styles.guestNote}>
                        Booking as a guest —{' '}
                        <Link href="/login" asChild>
                          <Text style={styles.guestLink}>sign in</Text>
                        </Link>{' '}
                        to keep this booking in My Bookings.
                      </Text>
                    )}

                    {submitError && <Text style={styles.errorText}>{submitError}</Text>}

                    <TouchableOpacity
                      style={[
                        styles.primaryButton,
                        (!datesChosen || submitting) && styles.buttonDisabled,
                      ]}
                      onPress={handleConfirm}
                      disabled={!datesChosen || submitting}
                    >
                      {submitting ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Text style={styles.primaryButtonText}>Confirm booking</Text>
                      )}
                    </TouchableOpacity>
                  </>
                )}
              </View>
            </View>
          </View>
        </>
      )}
    </SiteShell>
  );
};

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: 60 },
  errorText: { color: '#D93025', fontSize: 15, textAlign: 'center', marginBottom: 16 },
  primaryButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  primaryButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  buttonDisabled: { opacity: 0.6 },
  ghostButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  ghostButtonText: { color: Colors.primary, fontWeight: '600', fontSize: 14 },
  hero: { marginTop: 8, marginBottom: 20 },
  heroImage: { width: '100%', height: 280, borderRadius: 14, backgroundColor: '#EEF3F8' },
  heroPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  heroPlaceholderEmoji: { fontSize: 72 },
  badgeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  campaignBadge: { backgroundColor: '#FF9900', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  conditionBadge: { backgroundColor: '#333', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  columns: { gap: 20 },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  mainCol: { flex: 1 },
  bookCol: { width: '100%' },
  bookColWide: { width: 400 },
  h1: { fontSize: 28, fontWeight: 'bold', color: '#111' },
  subtitle: { fontSize: 16, color: Colors.primary, marginTop: 4, marginBottom: 16 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  infoLabel: { fontSize: 14, color: '#666' },
  infoValue: { fontSize: 14, fontWeight: 'bold', color: '#1A1A1A' },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111', marginTop: 20, marginBottom: 8 },
  description: { fontSize: 14, color: '#555', lineHeight: 22 },
  campaignNote: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#FFD9A0',
    backgroundColor: '#FFF6E9',
    borderRadius: 10,
    padding: 12,
  },
  campaignNoteText: { fontSize: 13, color: '#8A5A00', lineHeight: 19 },
  bookCard: {
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 14,
    padding: 18,
  },
  bookTitle: { fontSize: 18, fontWeight: 'bold', color: '#111', marginBottom: 14 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: '#666', marginBottom: 6 },
  calendarCard: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 8,
  },
  dateSummary: { fontSize: 13, color: '#444', marginTop: 8, fontWeight: '600' },
  timesRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  timeBox: { flex: 1 },
  timeInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    backgroundColor: '#fff',
  },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 12 },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F4FAF7',
    borderWidth: 1,
    borderColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBtnText: { fontSize: 20, color: Colors.primary, fontWeight: 'bold' },
  stepCount: { fontSize: 18, fontWeight: 'bold', minWidth: 30, textAlign: 'center' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: '#666', fontWeight: '600', fontSize: 12 },
  chipTextActive: { color: '#fff' },
  trailerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  estimateBox: {
    backgroundColor: '#F0F7F3',
    borderWidth: 1,
    borderColor: '#CBE3D8',
    borderRadius: 12,
    padding: 14,
    marginTop: 4,
    marginBottom: 12,
  },
  estimateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  estimateLabel: { fontSize: 14, color: '#444' },
  estimateValue: { fontSize: 24, fontWeight: 'bold', color: Colors.primary },
  estimateNote: { fontSize: 12, color: '#667', marginTop: 6 },
  guestNote: { fontSize: 13, color: '#666', marginBottom: 12 },
  guestLink: { color: Colors.primary, fontWeight: '600' },
  successBox: { alignItems: 'flex-start' },
  successCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.success,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  successIcon: { fontSize: 32, color: '#fff' },
  successTitle: { fontSize: 22, fontWeight: 'bold', color: '#111', marginBottom: 8 },
  successBody: { fontSize: 14, color: '#555', lineHeight: 21, marginBottom: 8 },
  successRef: { fontSize: 13, color: '#888', marginBottom: 14 },
});

export default GearDetail;