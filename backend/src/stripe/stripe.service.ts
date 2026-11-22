import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe: Stripe;
  private webhookSecret: string | undefined;

  constructor(private configService: ConfigService) {
    this.stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY'), {
      apiVersion: '2023-10-16', // Use latest stable
    });
    this.webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
  }

  async createPaymentIntent(amount: number, currency: string = 'usd', metadata?: any) {
    try {
      const paymentIntent = await this.stripe.paymentIntents.create({
        amount,
        currency,
        metadata,
        // In a real app, we'd use Stripe Connect here to specify the connected account
        // For now, this creates a standard PaymentIntent
      });
      return paymentIntent;
    } catch (error) {
      console.error('Stripe error:', error);
      throw error;
    }
  }

  /**
   * Verifies the webhook signature and returns the trusted event.
   * Throws if STRIPE_WEBHOOK_SECRET is not configured or the signature is invalid.
   */
  constructWebhookEvent(rawBody: Buffer | undefined, signature: string | undefined) {
    if (!this.webhookSecret) {
      throw new Error('STRIPE_WEBHOOK_SECRET is not configured');
    }
    if (!rawBody || !signature) {
      throw new Error('Missing webhook payload or signature');
    }
    return this.stripe.webhooks.constructEvent(rawBody, signature, this.webhookSecret);
  }

  // Placeholder for Stripe Connect Split Payments
  async createSplitPayment(amount: number, hostId: string, platformFee: number) {
    // This is where we'd use Stripe Connect's Transfer or Destination Charges
    // For now, we'll simulate the creation of a payment intent
    return this.createPaymentIntent(amount, 'usd', {
      hostId,
      platformFee,
      type: 'split_payment'
    });
  }
}

