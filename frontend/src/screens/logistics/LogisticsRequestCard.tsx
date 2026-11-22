import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput } from 'react-native';
import { logisticsService } from '../../services/logistics';

interface LogisticsRequest {
  id: string;
  booking_id: string;
  delivery_type?: string;
  status?: string;
  latitude?: number;
  longitude?: number;
  // Add other fields as needed
}

interface Props {
  request: LogisticsRequest;
  partnerId: string;
}

const LogisticsRequestCard = ({ request, partnerId }: Props) => {
  const [finalCost, setFinalCost] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAccept = async () => {
    setLoading(true);
    try {
      await logisticsService.acceptDelivery(request.id, partnerId);
      Alert.alert('Success', 'Delivery request accepted!');
    } catch (error) {
      Alert.alert('Error', 'Failed to accept delivery.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      const cost = parseFloat(finalCost) || 0;
      await logisticsService.completeDelivery(request.id, cost);
      Alert.alert('Success', 'Delivery completed successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to complete delivery.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getButtonStyle = () => {
    if (request.status === 'completed') return styles.buttonCompleted;
    if (request.status === 'assigned') return styles.buttonAccepted;
    return styles.button;
  };

  const getButtonText = () => {
    if (request.status === 'completed') return 'Completed';
    if (request.status === 'assigned') return 'Complete Delivery';
    return 'Accept Delivery';
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={[styles.status, { color: request.status === 'completed' ? '#28a745' : request.status === 'assigned' ? '#1a73e8' : '#007bff' }]}>
          {request.status || 'Pending'}
        </Text>
        <Text style={styles.bookingId}>Booking: {request.booking_id}</Text>
      </View>
      
      <View style={styles.body}>
        <Text style={styles.deliveryType}>
          Type: {request.delivery_type || 'Standard'}
        </Text>
        {request.latitude && request.longitude && (
          <Text style={styles.location}>
            Location: {request.latitude.toFixed(4)}, {request.longitude.toFixed(4)}
          </Text>
        )}
        {request.status === 'assigned' && (
          <View style={styles.costInputContainer}>
            <Text style={styles.costLabel}>Final Cost ($):</Text>
            <TextInput
              style={styles.costInput}
              value={finalCost}
              onChangeText={setFinalCost}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor="#999"
            />
          </View>
        )}
      </View>

      <TouchableOpacity 
        style={getButtonStyle()} 
        onPress={request.status === 'assigned' ? handleComplete : handleAccept}
        disabled={request.status === 'completed' || (request.status === 'assigned' && !finalCost) || loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Processing...' : getButtonText()}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 10,
  },
  status: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  bookingId: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  body: {
    marginBottom: 20,
  },
  deliveryType: {
    fontSize: 16,
    color: '#555',
    marginBottom: 5,
  },
  location: {
    fontSize: 14,
    color: '#888',
  },
  costInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  costLabel: {
    fontSize: 14,
    color: '#555',
    marginRight: 10,
  },
  costInput: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    fontSize: 16,
    color: '#333',
    paddingVertical: 2,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonAccepted: {
    backgroundColor: '#1a73e8',
  },
  buttonCompleted: {
    backgroundColor: '#28a745',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default LogisticsRequestCard;
