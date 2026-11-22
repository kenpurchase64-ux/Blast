import {
  Controller,
  Post,
  Req,
  BadRequestException,
  RawBodyRequest,
} from '@nestjs/common';
import { Request } from 'express';
import { StripeService } from './stripe.service';
import { SupabaseService } from '../database/supabase.service';

@Controller('stripe')
export class StripeWebhookController {
  constructor(
    private readonly stripeService: StripeService,
    private readonly supabaseService: SupabaseService,
  ) {}

  @Post('webhook')
  async handleWebhook(@Req() request: RawBodyRequest<Request>) {
    // Verify the request actually came from Stripe before trusting the body.
    let event;
    try {
      event = this.stripeService.constructWebhookEvent(
        request.rawBody,
        request.headers['stripe-signature'] as string | undefined,
      );
    } catch (err: any) {
      throw new BadRequestException(`Webhook signature verification failed: ${err?.message}`);
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as any;
        const bookingId = paymentIntent.metadata?.booking_id;

        if (bookingId) {
          const { error } = await this.supabaseService.getSupabase()
            .from('bookings')
            .update({ status: 'confirmed' })
            .eq('id', bookingId);

          if (error) {
            console.error('Error updating booking status:', error);
          } else {
            console.log(`Booking ${bookingId} confirmed.`);
          }
        }
        break;
      }
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return { received: true };
  }
}

