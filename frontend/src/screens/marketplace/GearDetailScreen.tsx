import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, SafeAreaView, ActivityIndicator } from 'react-native';
import { Colors } from '../../theme/colors';
import { LucideMapPin, LucideClock, LucideChevronLeft } from 'lucide-react-native';
import { Calendar } from 'react-native-calendars';
import { apiFetch } from '../../config/api';
import { initializeStripe } from '../../lib/stripe';

const { width, height } = Dimensions.get('window');

const GearDetailScreen = ({ route, navigation }: any) => {
  const { gear } = route.params;
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [durationAmount, setDurationAmount] = useState(1);
  const [durationUnit, setDurationUnit] = useState('days');
  const [logisticsType, setLogisticsType] = useState('standard');
  const [estimate, setEstimate] = useState<any>(null);
  const [estimating, setEstimating] = useState(false);

  // Initialize Stripe
  useEffect(() => {
    initializeStripe();
  }, []);

  const durationHours =
    durationUnit === 'days'
      ? durationAmount * 24
      : durationUnit === 'weeks'
        ? durationAmount * 168
        : durationAmount;

  // Ask the backend for a live price estimate based on the current selection
  useEffect(() => {
    let cancelled = false;
    const fetchEstimate = async () => {
      if (!gear?.id) return;
      try {
        setEstimating(true);
        const pricing = await apiFetch(
          `/marketplace/price-preview?gearId=${gear.id}&hours=${durationHours}&logisticsType=${logisticsType}`,
        );
        if (!cancelled) setEstimate(pricing);
      } catch (err) {
        console.warn('Price preview failed:', err);
      } finally {
        if (!cancelled) setEstimating(false);
      }
    };
    fetchEstimate();
    return () => {
      cancelled = true;
    };
  }, [gear?.id, durationHours, logisticsType]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleBookNow = () => {
    // Continue to the booking selection flow for dates and confirmation
    navigation.navigate('Selection', { itemId: gear.id });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Hero Image Section */}
      <View style={styles.heroContainer}>
        {gear.image_url ? (
          <Image
            source={{ uri: gear.image_url }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.heroImage, styles.heroPlaceholder]}>
            <Text style={styles.heroPlaceholderEmoji}>🛶</Text>
          </View>
        )}
        <View style={styles.backButtonContainer}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <LucideChevronLeft color="#fff" size={24} />
          </TouchableOpacity>
        </View>
        <View style={styles.badgeContainer}>
          {gear.is_campaign_item && (
            <View style={styles.campaignBadge}>
              <Text style={styles.campaignBadgeText}>CAMPAIGN</Text>
            </View>
          )}
          <View style={styles.conditionBadge}>
            <Text style={styles.conditionBadgeText}>{gear.condition}</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{gear.name}</Text>
          <Text style={styles.subtitle}>{gear.category}</Text>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoItem}>
            <LucideClock color={Colors.gray} size={18} />
            <Text style={styles.infoText}>Hourly Rate: ${gear.price_per_hour || 'N/A'}</Text>
          </View>
          <View style={styles.infoItem}>
            <LucideMapPin color={Colors.gray} size={18} />
            <Text style={styles.infoText}>Available Now</Text>
          </View>
        </View>

        <View style={styles.descriptionContainer}>
          <Text style={styles.descriptionLabel}>Description</Text>
          <Text style={styles.descriptionText}>
            {gear.description || "No description provided for this item. Contact the owner for more details."}
          </Text>
        </View>

        {/* Booking Selection */}
        <View style={styles.bookingSection}>
          <Text style={styles.bookingLabel}>Select Dates</Text>
          <View style={styles.calendarContainer}>
            <Calendar
              onDayPress={(day: any) => {
                setSelectedDate(day.dateString);
              }}
              minDate={new Date().toISOString().split('T')[0]}
              markedDates={{
                [selectedDate]: { selected: true, selectedColor: Colors.primary },
              }}
              theme={{
                selectedDayBackgroundColor: Colors.primary,
                selectedDayTextColor: '#fff',
                todayTextColor: Colors.primary,
                dayTextColor: '#1A1A1A',
                arrowColor: Colors.primary,
              }}
            />
          </View>

          <Text style={styles.bookingLabel}>Duration</Text>
          <View style={styles.quantityPicker}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setDurationAmount(Math.max(1, durationAmount - 1))}
            >
              <Text style={styles.qtyBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyText}>{durationAmount} {durationUnit}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setDurationAmount(durationAmount + 1)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.durationUnitPicker}>
            {['hours', 'days', 'weeks'].map((unit) => (
              <TouchableOpacity
                key={unit}
                style={[styles.unitBtn, durationUnit === unit && styles.unitBtnActive]}
                onPress={() => setDurationUnit(unit)}
              >
                <Text style={[styles.unitBtnText, durationUnit === unit && styles.unitBtnTextActive]}>{unit}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text style={styles.bookingLabel}>Logistics</Text>
        <View style={styles.logisticsPicker}>
          {['standard', 'premium_courier', 'utility_vehicle', 'heavy_haul'].map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.logisticsBtn, logisticsType === type && styles.logisticsBtnActive]}
              onPress={() => setLogisticsType(type)}
            >
              <Text style={[styles.logisticsBtnText, logisticsType === type && styles.logisticsBtnTextActive]}>
                {type.replace('_', ' ').toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Sticky Booking Bar */}
      <View style={styles.bookingBar}>
        <View>
          <Text style={styles.totalLabel}>Total Estimate</Text>
          <Text style={styles.totalPrice}>
            {estimating ? '...' : `$${Number(estimate?.total || 0).toFixed(2)}`}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.bookButton, estimating && { opacity: 0.7 }]}
          onPress={handleBookNow}
          disabled={estimating}
        >
          {estimating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.bookButtonText}>Book Now</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  heroContainer: {
    height: 300,
    backgroundColor: '#000',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    backgroundColor: '#EEF3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroPlaceholderEmoji: {
    fontSize: 72,
  },
  backButtonContainer: {
    position: 'absolute',
    top: 40,
    left: 20,
  },
  backButton: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
  },
  badgeContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    flexDirection: 'row',
    gap: 8,
  },
  campaignBadge: {
    backgroundColor: '#FF9900',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  campaignBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  conditionBadge: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  conditionBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  content: {
    flex: 1,
    padding: 20,
    marginTop: -30,
    backgroundColor: '#fff',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.primary,
    marginTop: 4,
  },
  infoSection: {
    marginBottom: 30,
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  descriptionContainer: {
    marginBottom: 30,
  },
  descriptionLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1A1A1A',
  },
  descriptionText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  bookingSection: {
    backgroundColor: '#F9F9F9',
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  bookingLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  calendarContainer: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 20,
  },
  quantityPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  qtyBtn: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  qtyBtnText: {
    fontWeight: 'bold',
    fontSize: 18,
  },
  qtyText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  durationUnitPicker: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  unitBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  unitBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  unitBtnText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  unitBtnTextActive: {
    color: '#fff',
  },
  logisticsPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  logisticsBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  logisticsBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  logisticsBtnText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '600',
  },
  logisticsBtnTextActive: {
    color: '#fff',
  },
  bookingBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingBottom: 30,
  },
  totalLabel: {
    fontSize: 14,
    color: '#666',
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  bookButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 12,
  },
  bookButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default GearDetailScreen;
