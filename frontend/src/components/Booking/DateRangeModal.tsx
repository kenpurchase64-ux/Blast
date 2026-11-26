import React, { useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { Colors } from '../../theme/colors';

interface DateRangeModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: (startDate: string, endDate: string) => void;
}

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const addDays = (dateStr: string, days: number) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const betweenDays = (start: string, end: string) => {
  const list: string[] = [];
  let cur = addDays(start, 1);
  while (cur < end) {
    list.push(cur);
    cur = addDays(cur, 1);
  }
  return list;
};

const DateRangeModal = ({ visible, onClose, onConfirm }: DateRangeModalProps) => {
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setStart(null);
      setEnd(null);
    }
  }, [visible]);

  const onDayPress = (day: DateData) => {
    if (!start || (start && end)) {
      setStart(day.dateString);
      setEnd(null);
      return;
    }
    if (day.dateString < start) {
      setStart(day.dateString);
      setEnd(null);
      return;
    }
    setEnd(day.dateString);
  };

  const marked: Record<string, any> = {};
  if (start && end) {
    marked[start] = { startingDay: true, endingDay: start === end, color: Colors.primary, textColor: '#fff' };
    betweenDays(start, end).forEach((d) => {
      marked[d] = { color: '#CBE5D8', textColor: Colors.primary };
    });
    if (end !== start) {
      marked[end] = { endingDay: true, color: Colors.primary, textColor: '#fff' };
    }
  } else if (start) {
    marked[start] = { startingDay: true, endingDay: true, color: Colors.primary, textColor: '#fff' };
  }

  const ready = !!(start && end);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.close}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Select dates</Text>
          <View style={styles.spacer} />
        </View>

        <Text style={styles.hint}>
          {!start ? 'Tap a start date' : !end ? 'Tap an end date' : `${start}  →  ${end}`}
        </Text>

        <Calendar
          markingType="period"
          minDate={todayStr()}
          current={start || todayStr()}
          onDayPress={onDayPress}
          markedDates={marked}
          theme={{
            selectedDayBackgroundColor: Colors.primary,
            selectedDayTextColor: '#fff',
            todayTextColor: Colors.primary,
            arrowColor: Colors.primary,
          }}
        />

        <TouchableOpacity
          style={[styles.confirmButton, !ready && styles.confirmDisabled]}
          disabled={!ready}
          onPress={() => start && end && onConfirm(start, end)}
        >
          <Text style={styles.confirmText}>{ready ? 'Confirm dates' : 'Select a start and end date'}</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingTop: 50 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, marginBottom: 10 },
  close: { fontSize: 22, color: '#333' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#111' },
  spacer: { width: 24 },
  hint: { textAlign: 'center', color: Colors.primary, fontWeight: '600', marginBottom: 10 },
  confirmButton: { backgroundColor: Colors.primary, margin: 20, padding: 16, borderRadius: 12, alignItems: 'center' },
  confirmDisabled: { opacity: 0.4 },
  confirmText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});

export default DateRangeModal;
