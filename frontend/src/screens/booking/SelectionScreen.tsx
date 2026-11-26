import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, TextInput } from 'react-native';
import { bookingService } from '../../services/booking';
import DateRangeModal from '../../components/Booking/DateRangeModal';
import { isServiceOffering } from '../../lib/offering';

const SelectionScreen = ({ route, navigation }: any) => {
  const { itemId } = route.params;
  const [gear, setGear] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<{ start: string | null; end: string | null }>({ start: null, end: null });
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [modalVisible, setModalVisible] = useState(false);
  const [persons, setPersons] = useState(1);

  // ISO datetimes built from the calendar range + chosen times
  const startDate = range.start && range.end ? `${range.start}T${startTime}:00` : '';
  const endDate = range.start && range.end ? `${range.end}T${endTime}:00` : '';
  const [totalPrice, setTotalPrice] = useState(0);
  const [logisticsType, setLogisticsType] = useState('standard');
  const [requiresTrailer, setRequiresTrailer] = useState(false);

  useEffect(() => {
    const fetchGearDetails = async () => {
      try {
        const data = await bookingService.getGearById(itemId);
        setGear(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchGearDetails();
  }, [itemId]);

  const calculatePrice = () => {
    if (!gear || !startDate || !endDate) return 0;

    const start = new Date(startDate);
    const end = new Date(endDate);
    let durationInHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    if (durationInHours < 0) durationInHours = 0;

    // Pricing logic
    const basePrice = gear.price_per_hour || 0;
    let conditionMultiplier = 1.0;
    if (gear.condition === 'used') conditionMultiplier = 0.8;
    if (gear.condition === 'well_used') conditionMultiplier = 0.6;

    const freeWindow = gear.free_hours || 2;
    const billableHours = Math.max(0, durationInHours - freeWindow);
    
    const total = billableHours * basePrice * conditionMultiplier * persons;
    setTotalPrice(total);
    return total;
  };

  useEffect(() => {
    calculatePrice();
  }, [startDate, endDate, gear]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading equipment details...</Text>
      </View>
    );
  }

  if (!gear) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Equipment not found.</Text>
        <TouchableOpacity style={styles.button} onPress={() => navigation.goBack()}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isService = isServiceOffering(gear);
  const datesChosen = !!(range.start && range.end);

  return (
    <ScrollView style={styles.container}>
      {/* Image Header */}
      <View style={styles.header}>
        {gear.image_url ? (
          <Image source={{ uri: gear.image_url }} style={styles.headerImage} />
        ) : (
          <View style={[styles.headerImage, styles.placeholder]}>
            <Text>No Image Available</Text>
          </View>
        )}
        <Text style={styles.title}>{gear.name}</Text>
        <Text style={styles.conditionBadge}>{gear.condition}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{gear.description}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{isService ? 'Price per person / hour:' : 'Price per Hour:'}</Text>
          <Text style={styles.infoValue}>${gear.price_per_hour}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Free Window:</Text>
          <Text style={styles.infoValue}>{gear.free_hours || 2} hours</Text>
        </View>

        <Text style={styles.sectionTitle}>Booking Details</Text>
        <TouchableOpacity style={styles.dateField} onPress={() => setModalVisible(true)}>
          <Text style={styles.dateFieldLabel}>Dates</Text>
          <Text style={styles.dateFieldValue}>
            {datesChosen ? `${range.start}  â†’  ${range.end}` : 'Tap to select dates'}
          </Text>
        </TouchableOpacity>
        {datesChosen && (
          <View style={styles.timesRow}>
            <View style={styles.timeBox}>
              <Text style={styles.inputLabel}>Start time</Text>
              <TextInput style={styles.timeInput} value={startTime} onChangeText={setStartTime} placeholder="09:00" placeholderTextColor="#999" />
            </View>
            <View style={styles.timeBox}>
              <Text style={styles.inputLabel}>End time</Text>
              <TextInput style={styles.timeInput} value={endTime} onChangeText={setEndTime} placeholder="17:00" placeholderTextColor="#999" />
            </View>
          </View>
        )}
        {isService && (
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Number of people</Text>
            <View style={styles.stepperRow}>
              <TouchableOpacity style={styles.stepBtn} onPress={() => setPersons((p) => Math.max(1, p - 1))}>
                <Text style={styles.stepBtnText}>âˆ’</Text>
              </TouchableOpacity>
              <Text style={styles.stepCount}>{persons}</Text>
              <TouchableOpacity style={styles.stepBtn} onPress={() => setPersons((p) => Math.min(12, p + 1))}>
                <Text style={styles.stepBtnText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        <DateRangeModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onConfirm={(s: string, e: string) => {
            setRange({ start: s, end: e });
            setModalVisible(false);
          }}
        />

        <View style={styles.pricingSummary}>
          <Text style={styles.summaryLabel}>Estimated Total{persons > 1 ? ` (${persons} people)` : ''}:</Text>
          <Text style={styles.summaryValue}>${totalPrice.toFixed(2)}</Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Logistics Type</Text>
          <TouchableOpacity 
            style={[styles.input, styles.logisticsOption]} 
            onPress={() => {
              const options = ['standard', 'premium_courier', 'utility_vehicle', 'heavy_haul'];
              const idx = options.indexOf(logisticsType);
              setLogisticsType(options[(idx + 1) % options.length]);
            }}
          >
            <Text>{logisticsType.replace('_', ' ')}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Requires Trailer?</Text>
          <TouchableOpacity 
            style={[styles.input, styles.logisticsOption]} 
            onPress={() => setRequiresTrailer(!requiresTrailer)}
          >
            <Text>{requiresTrailer ? 'Yes' : 'No'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.pricingSummary}>
          <Text style={styles.summaryLabel}>Estimated Total{persons > 1 ? ` (${persons} people)` : ''}:</Text>
          <Text style={styles.summaryValue}>${totalPrice.toFixed(2)}</Text>
        </View>

        <TouchableOpacity 
          style={styles.button} 
          onPress={() => navigation.navigate('BookingConfirm', { 
            gearId: gear.id, 
            totalPrice, 
            startDate, 
            endDate, 
            logisticsType: logisticsType,
            requiresTrailer: requiresTrailer,
            listingType: gear.listing_type,
            campaignId: gear.campaign_id || null
          })}
        >
          <Text style={styles.buttonText}>Proceed to Payment</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    backgroundColor: '#f8f8f8',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerImage: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    marginBottom: 15,
  },
  placeholder: {
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  conditionBadge: {
    backgroundColor: '#e0e0e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    alignSelf: 'flex-start',
  },
  content: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 5,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  dateField: {
    borderWidth: 1,
    borderColor: '#0B6E4F',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    backgroundColor: '#F4FAF7',
  },
  dateFieldLabel: { fontSize: 12, color: '#0B6E4F', fontWeight: '600', marginBottom: 2 },
  dateFieldValue: { fontSize: 16, fontWeight: 'bold', color: '#111' },
  timesRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  timeBox: { flex: 1 },
  timeInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 15 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  stepBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F4FAF7', borderWidth: 1, borderColor: '#0B6E4F', justifyContent: 'center', alignItems: 'center' },
  stepBtnText: { fontSize: 20, color: '#0B6E4F', fontWeight: 'bold' },
  stepCount: { fontSize: 18, fontWeight: 'bold', minWidth: 30, textAlign: 'center' },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 5,
    color: '#444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  logisticsOption: {
    backgroundColor: '#f9f9f9',
    justifyContent: 'center',
  },
  pricingSummary: {
    backgroundColor: '#f0f7ff',
    padding: 20,
    borderRadius: 12,
    marginTop: 30,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#cce5ff',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#007bff',
    marginBottom: 5,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  button: {
    backgroundColor: '#007bff',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: 'red',
  },
});

export default SelectionScreen;


