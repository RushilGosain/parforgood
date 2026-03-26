import cron from 'node-cron';
import supabase from '../lib/supabase.js';
import { calculatePrizePools } from './drawEngine.js';
import { sendEmail } from './email.js';

export function scheduleCronJobs() {
  console.log('⏰ Cron jobs scheduled');

  // ── 1st of every month at 00:05: auto-create next draw ──
  cron.schedule('5 0 1 * *', async () => {
    console.log('📅 Auto-creating draw for next month...');
    try {
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      nextMonth.setDate(1);
      const monthStr = nextMonth.toISOString().slice(0, 10);

      // Get previous jackpot rollover
      const { data: lastDraw } = await supabase
        .from('draws')
        .select('jackpot_rollover')
        .order('month', { ascending: false })
        .limit(1)
        .single();

      const rollover = lastDraw?.jackpot_rollover || 0;
      const pools = await calculatePrizePools(monthStr, rollover);

      await supabase.from('draws').insert({
        month:            monthStr,
        status:           'scheduled',
        draw_type:        'random',
        total_pool:       pools.total,
        jackpot_pool:     pools.jackpot + rollover,  // jackpot includes rollover
        four_match_pool:  pools.four,
        three_match_pool: pools.three,
        jackpot_rollover: rollover,
      });

      console.log(`✅ Draw created for ${monthStr}, pool: £${pools.total}`);
    } catch (err) {
      console.error('❌ Draw creation error:', err.message);
    }
  });

  // ── 28th of month at 23:00: remind admin to run draw ──
  cron.schedule('0 23 28 * *', async () => {
    const { data: admins } = await supabase
      .from('profiles')
      .select('email')
      .eq('role', 'admin');

    for (const admin of admins || []) {
      await sendEmail({
        to:      admin.email,
        subject: '🏌️ Par For Good — Monthly Draw Due',
        html:    `<p>The monthly draw is due. Please log in to the admin panel to run or simulate the draw.</p>`,
      });
    }
  });

  // ── Monthly: log charity donations for all active subs ──
  cron.schedule('0 2 1 * *', async () => {
    console.log('💚 Logging monthly charity donations...');
    try {
      const now     = new Date();
      const period  = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().slice(0, 10);

      const { data: subs } = await supabase
        .from('subscriptions')
        .select('id, user_id, charity_id, charity_contribution')
        .eq('status', 'active')
        .not('charity_id', 'is', null);

      if (!subs?.length) return;

      const inserts = subs.map(s => ({
        user_id:         s.user_id,
        charity_id:      s.charity_id,
        subscription_id: s.id,
        amount:          s.charity_contribution,
        period_month:    period,
      }));

      await supabase.from('charity_donations').insert(inserts);

      // Update charity totals
      for (const s of subs) {
        await supabase.rpc('increment_charity_total', {
          p_charity_id: s.charity_id,
          p_amount:     s.charity_contribution,
        });
      }

      console.log(`✅ Logged ${inserts.length} charity donations for ${period}`);
    } catch (err) {
      console.error('❌ Charity donation log error:', err.message);
    }
  });
}
