import { initStripe } from '@stripe/stripe-react-native';

// In a production app, these would be environment variables
const publishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder';

let stripeInitialized = false;

export const initializeStripe = () => {
  if (stripeInitialized) return;
  try {
    initStripe({
      publishableKey,
      merchantIdentifier: process.env.EXPO_PUBLIC_STRIPE_MERCHANT_ID || undefined,
    });
    stripeInitialized = true;
  } catch (err) {
    console.warn('Stripe initialization failed:', err);
  }
};

