import React from 'react';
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
import { Link } from 'expo-router';
import { Head } from 'expo-router/head';
import SiteShell from '../src/site/SiteShell';
import { useMarketplaceData } from '../src/hooks/useMarketplaceData';
import { Colors } from '../src/theme/colors';
import { offeringBadge } from '../src/lib/offering';

// Same sort cycle as the app's marketplace screen.
const nextSort = (current: string) =>
  current === 'price_low' ? 'price_high' : current === 'price_high' ? 'created_at' : 'price_low';

const Marketplace = () => {
  const { gear, total, loading, error, filters, page, limit, setPage, handleFiltersChange } =
    useMarketplaceData();
  const { width } = useWindowDimensions();

  const categories = [
    'All',
    ...Array.from(new Set(gear.map((g: any) => g.category).filter(Boolean))),
  ] as string[];

  const containerWidth = Math.min(width - (width < 720 ? 32 : 48), 1152);
  const columns = width >= 1100 ? 4 : width >= 820 ? 3 : 2;
  const cardWidth = Math.floor((containerWidth - (columns - 1) * 14) / columns);
  const pageCount = Math.max(1, Math.ceil(total / limit));

  const handleClearFilters = () =>
    handleFiltersChange({
      category: '',
      search: '',
      providerType: '',
      listingType: '',
      sortBy: 'created_at',
    });

  return (
    <SiteShell>
      <Head>
        <title>Tide &amp; Trail — Marketplace</title>
        <meta
          name="description"
          content="Browse and book adventure gear, licensed boat excursions, guided trail hikes and instruction from local hosts and manufacturers."
        />
      </Head>

      <View style={styles.header}>
        <Text style={styles.h1}>Explore gear, excursions &amp; guidance</Text>
        {total > 0 && (
          <Text style={styles.count}>
            {total} listing{total === 1 ? '' : 's'} available — book hourly to monthly, delivery
            included where you choose it
          </Text>
        )}
      </View>

      <View style={styles.filterCard}>
        <View style={styles.searchRow}>
          <TextInput
            placeholder="Search gear, excursions, hikes, lessons…"
            style={styles.searchInput}
            value={filters.search}
            onChangeText={(text) => handleFiltersChange({ search: text })}
          />
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClearFilters}
            disabled={!filters.search}
          >
            <Text style={[styles.clearText, !filters.search && styles.clearTextDisabled]}>
              Clear
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.chipsRow}>
          {categories.map((c) => {
            const active = c === 'All' ? filters.category === '' : filters.category === c;
            return (
              <TouchableOpacity
                key={c}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => handleFiltersChange({ category: c === 'All' ? '' : c })}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {active && c !== 'All' ? '✓ ' : ''}
                  {c}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {(filters.category !== '' || filters.search !== '') && (
          <View style={styles.filterSummary}>
            <Text style={styles.filterSummaryText} numberOfLines={1}>
              Showing{filters.category ? ` ${filters.category}` : ''}
              {filters.search ? ` matching “${filters.search}”` : ''}
            </Text>
            <TouchableOpacity onPress={handleClearFilters}>
              <Text style={styles.filterClearText}>Clear all ✕</Text>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={styles.sortButton}
          onPress={() => handleFiltersChange({ sortBy: nextSort(filters.sortBy) })}
        >
          <Text style={styles.sortText}>
            Sort by: {filters.sortBy.replace('_', ' ').toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      {loading && gear.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : error && gear.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Couldn’t load the marketplace: {error}</Text>
          <Text style={styles.hintText}>
            The API runs locally during development — start it with{' '}
            <Text style={styles.mono}>npm run start:dev</Text> in{' '}
            <Text style={styles.mono}>backend/</Text>.
          </Text>
        </View>
      ) : gear.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>No listings match your filters yet.</Text>
          <TouchableOpacity style={styles.emptyButton} onPress={handleClearFilters}>
            <Text style={styles.emptyButtonText}>Clear filters</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={[styles.grid, { width: containerWidth }]}>
            {gear.map((item: any) => {
              const badge = offeringBadge(item);
              return (
                <Link key={item.id} href={`/gear/${item.id}`} asChild>
                  <TouchableOpacity
                    style={[styles.card, { width: cardWidth }]}
                    activeOpacity={0.85}
                  >
                    <View style={styles.imageContainer}>
                      {item.image_url ? (
                        <Image source={{ uri: item.image_url }} style={styles.image} />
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
                      {badge && (
                        <View style={[styles.offeringBadge, { backgroundColor: badge.color }]}>
                          <Text style={styles.offeringBadgeText}>{badge.label}</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.cardContent}>
                      <Text style={styles.cardCategory}>{item.category}</Text>
                      <Text style={styles.cardName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={styles.cardPriceRow}>
                        <Text style={styles.cardPrice}>
                          ${Number(item.display_price || 0).toFixed(2)}
                        </Text>
                        <Text style={styles.cardCondition}>{item.condition}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </Link>
              );
            })}
          </View>

          {pageCount > 1 && (
            <View style={styles.pager}>
              <TouchableOpacity
                style={[styles.pageButton, page <= 1 && styles.pageButtonDisabled]}
                onPress={() => setPage((p: number) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <Text style={styles.pageButtonText}>‹ Previous</Text>
              </TouchableOpacity>
              <Text style={styles.pageInfo}>
                Page {page} of {pageCount}
              </Text>
              <TouchableOpacity
                style={[styles.pageButton, page >= pageCount && styles.pageButtonDisabled]}
                onPress={() => setPage((p: number) => Math.min(pageCount, p + 1))}
                disabled={page >= pageCount}
              >
                <Text style={styles.pageButtonText}>Next ›</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </SiteShell>
  );
};

const styles = StyleSheet.create({
  header: { paddingVertical: 24 },
  h1: { fontSize: 30, fontWeight: 'bold', color: '#111', marginBottom: 6 },
  count: { fontSize: 14, color: '#666' },
  filterCard: {
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  clearButton: { marginLeft: 10 },
  clearText: { color: Colors.primary, fontWeight: 'bold' },
  clearTextDisabled: { color: '#BBB' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#fff',
    minHeight: 42,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { color: '#666', fontWeight: '600', fontSize: 14 },
  chipTextActive: { color: '#fff' },
  filterSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0F7F3',
    borderWidth: 1,
    borderColor: '#CBE3D8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  filterSummaryText: { flex: 1, fontSize: 13, color: Colors.primary, fontWeight: '600', marginRight: 8 },
  filterClearText: { color: '#B3421B', fontWeight: 'bold', fontSize: 13 },
  sortButton: { paddingTop: 8, borderTopWidth: 1, borderTopColor: '#EEE', alignSelf: 'flex-start' },
  sortText: { color: Colors.primary, fontWeight: 'bold', fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignSelf: 'center', gap: 14 },
  card: {
    backgroundColor: '#FCFCFC',
    borderWidth: 1,
    borderColor: '#E8E8E8',
    borderRadius: 14,
    overflow: 'hidden',
  },
  imageContainer: { height: 150, backgroundColor: '#EEF3F8' },
  image: { width: '100%', height: '100%' },
  imagePlaceholder: { justifyContent: 'center', alignItems: 'center' },
  imagePlaceholderEmoji: { fontSize: 40 },
  campaignBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FF9900',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  campaignBadgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  offeringBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  offeringBadgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  cardContent: { padding: 12 },
  cardCategory: { fontSize: 10, color: '#999', textTransform: 'uppercase', marginBottom: 2 },
  cardName: { fontSize: 15, fontWeight: 'bold', color: '#1A1A1A', marginBottom: 6 },
  cardPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPrice: { fontSize: 16, fontWeight: 'bold', color: Colors.primary },
  cardCondition: { fontSize: 11, color: '#666' },
  pager: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginTop: 24,
  },
  pageButton: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pageButtonDisabled: { borderColor: '#DDD' },
  pageButtonText: { color: Colors.primary, fontWeight: '600', fontSize: 13 },
  pageInfo: { fontSize: 13, color: '#666' },
  center: { alignItems: 'center', paddingVertical: 60 },
  errorText: { color: '#D93025', fontSize: 15, textAlign: 'center', marginBottom: 8 },
  hintText: { fontSize: 13, color: '#888', textAlign: 'center' },
  mono: { fontFamily: 'monospace' },
  emptyText: { color: '#999', fontSize: 16, marginBottom: 16 },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  emptyButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
});

export default Marketplace;