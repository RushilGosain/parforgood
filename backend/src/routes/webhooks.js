import { Router } from 'express';
import { constructWebhookEvent } from '../services/stripe.js';
import { sendEmail, welcomeEmail } from '../services/email.js';
import supabase from '../lib/supabase.js';

const router = Router();

router.post('/stripe', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = constructWebhookEvent(req.body, sig);
  } catch (err) {
    console.error('Webhook sig error:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Idempotency: skip already-processed events
  const { data: existing } = await supabase
    .from('stripe_events')
    .select('id')
    .eq('id', event.id)
    .single();

  if (existing) return res.json({ received: true });

  await supabase.from('stripe_events').insert({
    id: event.id, type: event.type, payload: event.data.object,
  });

  const obj = event.data.object;

  try {
    switch (event.type) {

      case 'checkout.session.completed': {
        const { userId, plan, charityId, charityPct } = obj.metadata;
        const planAmounts = { monthly: 999, yearly: 8999 };

        await supabase.from('subscriptions').upsert({
          user_id:               userId,
          stripe_subscription_id: obj.subscription,
          stripe_customer_id:    obj.customer,
          plan,
          status:                'active',
          amount_pence:          planAmounts[plan],
          charity_id:            charityId || null,
          charity_pct:           parseFloat(charityPct) || 10,
          current_period_start:  new Date().toISOString(),
          current_period_end:    plan === 'yearly'
            ? new Date(Date.now() + 365*24*3600*1000).toISOString()
            : new Date(Date.now() + 30*24*3600*1000).toISOString(),
          updated_at:            new Date().toISOString(),
        }, { onConflict: 'user_id' });

        // Send welcome email
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('id', userId)
          .single();

        if (profile) {
          const tmpl = welcomeEmail(profile.full_name || 'Golfer');
          await sendEmail({ to: profile.email, ...tmpl });
        }
        break;
      }

      case 'customer.subscription.updated': {
        const status = obj.status === 'active' ? 'active'
          : obj.status === 'canceled' ? 'cancelled'
          : obj.status === 'past_due' ? 'lapsed'
          : 'inactive';

        await supabase
          .from('subscriptions')
          .update({
            status,
            current_period_end: new Date(obj.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('stripe_subscription_id', obj.id);
        break;
      }

      case 'customer.subscription.deleted': {
        await supabase
          .from('subscriptions')
          .update({ status: 'cancelled', cancelled_at: new Date().toISOString(), updated_at: new Date().toISOString() })
          .eq('stripe_subscription_id', obj.id);
        break;
      }

      case 'invoice.payment_failed': {
        await supabase
          .from('subscriptions')
          .update({ status: 'lapsed', updated_at: new Date().toISOString() })
          .eq('stripe_customer_id', obj.customer);
        break;
      }
    }
  } catch (err) {
    console.error(`Error processing ${event.type}:`, err.message);
  }

  res.json({ received: true });
});

export default router;
