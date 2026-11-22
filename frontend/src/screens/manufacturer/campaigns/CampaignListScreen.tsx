import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, TextInput } from 'react-native';
import { useCampaignsData } from '../../../hooks/useCampaignsData';
import StatusBadge from '../../../components/StatusBadge';
import { Colors } from '../../../theme/colors';
import StatsCard from '../../../components/StatsCard';

const CampaignListScreen = ({ navigation, route }: any) => {
  const { manufacturerId } = route.params;
  const { campaigns, loading, error, filters, handleFiltersChange, setPage, totalCampaigns, activeCampaigns } = useCampaignsData(manufacturerId);

  const handleCreateCampaign = () => {
    navigation.navigate('CreateCampaign', { manufacturerId });
  };

  const handleClearFilters = () => {
    handleFiltersChange({
      status: '',
      campaign_type: '',
      name: '',
      description: '',
      startDate: '',
      endDate: '',
      discount_percentage: undefined,
      free_duration_hours: undefined,
    });
    setPage(1);
  };

  if (loading && campaigns.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error && campaigns.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Campaigns</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleCreateCampaign}>
          <Text style={styles.addButtonText}>+ New Campaign</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsRow}>
        <StatsCard title="Total" value={totalCampaigns?.toString() || '0'} subtitle="Total campaigns" />
        <StatsCard title="Active" value={activeCampaigns?.toString() || '0'} subtitle="Currently running" color="primary" />
      </View>

      {/* Filter Bar */}
      <View style={styles.filterContainer}>
        <View style={styles.searchInputWrapper}>
          <TextInput
            placeholder="Search by name..."
            style={styles.searchInput}
            value={filters.name}
            onChangeText={(text) => handleFiltersChange({ name: text })}
          />
          <TouchableOpacity 
            style={styles.clearButton}
            onPress={handleClearFilters}
            disabled={!filters.name}
          >
            <Text style={styles.clearButtonText}>Clear</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.filterRow}>
          <TouchableOpacity 
            style={[styles.filterButton, filters.campaign_type === 'lease' && styles.filterButtonActive]}
            onPress={() => handleFiltersChange({ campaign_type: 'lease' })}
          >
            <Text style={filters.campaign_type === 'lease' ? styles.filterButtonTextActive : styles.filterButtonText}>Lease</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterButton, filters.campaign_type === 'tryout' && styles.filterButtonActive]}
            onPress={() => handleFiltersChange({ campaign_type: 'tryout' })}
          >
            <Text style={filters.campaign_type === 'tryout' ? styles.filterButtonTextActive : styles.filterButtonText}>Try-out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={campaigns}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }: any) => (
          <View style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.campaignName}>{item.name}</Text>
              <Text style={styles.campaignDates}>
                {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
              </Text>
              <View style={styles.badgeContainer}>
                <StatusBadge status={item.is_active ? 'active' : 'inactive'} />
              </View>
            </View>
            <TouchableOpacity 
              style={styles.detailButton}
              onPress={() => navigation.navigate('CampaignDetail', { id: item.id, manufacturerId })}
            >
              <Text style={styles.detailButtonText}>View Details</Text>
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No campaigns found matching your filters.</Text>}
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
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  filterContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  clearButton: {
    marginLeft: 8,
  },
  clearButtonText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 10,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
  },
  campaignName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  campaignDates: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  badgeContainer: {
    alignSelf: 'flex-start',
  },
  detailButton: {
    backgroundColor: '#F0F4F8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  detailButtonText: {
    color: Colors.primary,
    fontWeight: 'bold',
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

export default CampaignListScreen;
