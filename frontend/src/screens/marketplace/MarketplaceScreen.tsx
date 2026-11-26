import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, TextInput, Image, Dimensions, ScrollView } from 'react-native';
import { useMarketplaceData } from '../../hooks/useMarketplaceData';
import { Colors } from '../../theme/colors';

const { width } = Dimensions.get('window');
const COLUMN_WIDTH = (width - 48) / 2;

const OFFERING_BADGES: { test: RegExp; label: string; color: string }[] = [
  { test: /excursion/i, label: 'Excursion', color: '#0277BD' },
  { test: /hike|trail/i, label: 'Guided hike', color: '#2E7D32' },
  { test: /instruction|lesson|guide/i, label: 'Instruction', color: '#6A1B9A' },
];

const offeringBadge = (item: any) => {
  const hay = `${item.category || ''} ${item.name || ''}`;
  const hit = OFFERING_BADGES.find((b) => b.test.test(hay));
  return hit ? { label: hit.label, color: hit.color } : null;
};

const MarketplaceScreen = ({ navigation }: any) => {
  const { gear, total, loading, error, filters, handleFiltersChange, setPage, refresh } = useMarketplaceData();

  const categories = ['All', ...Array.from(new Set(gear.map((g: any) => g.category).filter(Boolean)))] as string[];

  const handleClearFilters = () => {
    handleFiltersChange({
      category: '',
      search: '',
      providerType: '',
      listingType: '',
      sortBy: 'created_at',
    });
    setPage(1);
  };

  if (loading && gear.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error && gear.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Explore</Text>
          {total > 0 && <Text style={styles.countText}>{total} listings available</Text>}
        </View>
        <TouchableOpacity style={styles.myBookingsButton} onPress={() => navigation.navigate('MyBookings')}>
          <Text style={styles.myBookingsText}>My Bookings</Text>
        </TouchableOpacity>
      </View>

      {/* Filter Bar */}
      <View style={styles.filterContainer}>
        <View style={styles.searchInputWrapper}>
          <TextInput
            placeholder="Search gear..."
            style={styles.searchInput}
            value={filters.search}
            onChangeText={(text) => handleFiltersChange({ search: text })}
          />
          <TouchableOpacity 
            style={styles.clearButton}
            onPress={handleClearFilters}
            disabled={!filters.search}
          >
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsRow}>
          {categories.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.filterButton, (c === 'All' ? filters.category === '' : filters.category === c) && styles.filterButtonActive]}
              onPress={() => handleFiltersChange({ category: c === 'All' ? '' : c })}
            >
              <Text style={(c === 'All' ? filters.category === '' : filters.category === c) ? styles.filterButtonTextActive : styles.filterButtonText}>
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity 
          style={styles.sortByButton}
          onPress={() => {
            const currentSort = filters.sortBy;
            const nextSort = currentSort === 'price_low' ? 'price_high' : currentSort === 'price_high' ? 'created_at' : 'price_low';
            handleFiltersChange({ sortBy: nextSort });
          }}
        >
          <Text style={styles.sortByText}>Sort by: {filters.sortBy.replace('_', ' ').toUpperCase()}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={gear}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.listContent}
        numColumns={2}
        renderItem={({ item }: any) => (
          <TouchableOpacity 
            style={styles.card}
            onPress={() => navigation.navigate('GearDetail', { gear: item })}
          >
            <View style={styles.imageContainer}>
              {item.image_url ? (
                <Image
                  source={{ uri: item.image_url }}
                  style={styles.image}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.image, styles.imagePlaceholder]}>
                  <Text style={styles.imagePlaceholderEmoji}>🛶</Text>
                </View>
              )}
              {item.is_campaign_item && (
                <View style={styles.campaignBadge}>
                  <Text style={styles.campaignBadgeText}>CAMPAIGN</Text>
                </View>
              )}
              {(() => {
                const badge = offeringBadge(item);
                return badge ? (
                  <View style={[styles.offeringBadge, { backgroundColor: badge.color }]}>
                    <Text style={styles.offeringBadgeText}>{badge.label}</Text>
                  </View>
                ) : null;
              })()}
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.categoryText}>{item.category}</Text>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.priceText}>${Number(item.display_price || 0).toFixed(2)}</Text>
                <Text style={styles.conditionText}>{item.condition}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No gear found matching your filters.</Text>}
        onEndReached={() => setPage(p => p + 1)}
        onEndReachedThreshold={0.5}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 20,
  },
  countText: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  myBookingsButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  myBookingsText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  filterContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#F9F9F9',
  },
  clearButton: {
    marginLeft: 8,
  },
  clearButtonText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  chipsRow: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 8,
  },
  offeringBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  offeringBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 12,
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  sortByButton: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    marginTop: 8,
  },
  sortByText: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 12,
  },
  listContent: {
    paddingBottom: 20,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
    width: COLUMN_WIDTH,
    height: 240,
  },
  imageContainer: {
    height: 140,
    backgroundColor: '#EEE',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    backgroundColor: '#EEF3F8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePlaceholderEmoji: {
    fontSize: 40,
  },
  campaignBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FF9900',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  campaignBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardContent: {
    padding: 10,
    flex: 1,
  },
  categoryText: {
    fontSize: 10,
    color: '#999',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  itemName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  conditionText: {
    fontSize: 10,
    color: '#666',
  },
  errorText: {
    color: '#D93025',
    fontSize: 16,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#999',
    fontSize: 16,
  },
});

export default MarketplaceScreen;
