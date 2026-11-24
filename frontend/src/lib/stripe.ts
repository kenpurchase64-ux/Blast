// Stripe native module is temporarily removed from the build (see
// useBooking.ts). This keeps the exported API stable until payments are
// re-enabled with a working @stripe/stripe-react-native release.
let stripeInitialized = false;

export const initializeStripe = () => {
  // No-op until the Stripe native module is re-added.
  stripeInitialized = true;
};

export const isStripeInitialized = () => stripeInitialized;

