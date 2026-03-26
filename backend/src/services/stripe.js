import Stripe from 'stripe';
import supabase from '../lib/supabase.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const PLANS = {
  monthly: {
    name:        'Par For Good Monthly',
    amount:      999,    // £9.99 in pence
    currency:    'gbp',
    interval:    'month',
    priceId:     process.env.STRIPE_MONTHLY_PRICE_ID,
  },
  yearly: {
    name:        'Par For Good Yearly',
    amount:      8999,   // £89.99 in pence
    currency:    'gbp',
    interval:    'year',
    priceId:     process.env.STRIPE_YEARLY_PRICE_ID,
  },
};

// Create or retrieve Stripe customer
export async function getOrCreateCustomer(userId, email, name) {
  const { data: sub } = await supabase
    .from('subscriptions')
    .select('stripe_customer_id')
    .eq('user_id', userId)
    .single();

  if (sub?.stripe_customer_id) {
    return stripe.customers.retrieve(sub.stripe_customer_id);
  }

  return stripe.customers.create({ email, name, metadata: { userId } });
}

// Create Stripe Checkout session
export async function createCheckoutSession({ userId, email, name, plan, charityId, charityPct, successUrl, cancelUrl }) {
  const planConfig = PLANS[plan];
  if (!planConfig) throw new Error('Invalid plan');

  const customer = await getOrCreateCustomer(userId, email, name);

  const session = await stripe.checkout.sessions.create({
    customer:   customer.id,
    mode:       'subscription',
    line_items: [{ price: planConfig.priceId, quantity: 1 }],
    success_url: successUrl,
    cancel_url:  cancelUrl,
    metadata: { userId, plan, charityId, charityPct: charityPct.toString() },
    subscription_data: {
      metadata: { userId, plan, charityId, charityPct: charityPct.toString() },
    },
    allow_promotion_codes: true,
  });

  return session;
}

// Create Stripe billing portal session
export async function createPortalSession(customerId, returnUrl) {
  return stripe.billingPortal.sessions.create({
    customer:   customerId,
    return_url: returnUrl,
  });
}

// Verify webhook signature
export function constructWebhookEvent(payload, sig) {
  return stripe.webhooks.constructEvent(
    payload,
    sig,
    process.env.STRIPE_WEBHOOK_SECRET
  );
}

export default stripe;
