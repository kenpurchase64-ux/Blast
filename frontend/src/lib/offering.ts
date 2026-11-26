/**
 * Offering classification: distinguishes service-style listings
 * (excursions, guided hikes, instruction) from plain equipment rentals.
 */
const SERVICE_TESTS: { test: RegExp; label: string; color: string }[] = [
  { test: /excursion/i, label: 'Excursion', color: '#0277BD' },
  { test: /hike|trail/i, label: 'Guided hike', color: '#2E7D32' },
  { test: /instruction|lesson|guide/i, label: 'Instruction', color: '#6A1B9A' },
];

export const offeringBadge = (item: { category?: string; name?: string }) => {
  const hay = `${item.category || ''} ${item.name || ''}`;
  const hit = SERVICE_TESTS.find((b) => b.test.test(hay));
  return hit ? { label: hit.label, color: hit.color } : null;
};

export const isServiceOffering = (item: { category?: string; name?: string }) =>
  offeringBadge(item) !== null;
