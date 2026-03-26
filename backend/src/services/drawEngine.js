// ═══════════════════════════════════════════════════════════
// PAR FOR GOOD — Draw Engine
// Handles: random draw, algorithmic (weighted) draw,
//          matching, prize pool calculation, simulation
// ═══════════════════════════════════════════════════════════
import supabase from '../lib/supabase.js';

// ── Prize pool distribution ──────────────────────────────
export const PRIZE_POOL_SPLIT = {
  five_match:   0.40,
  four_match:   0.35,
  three_match:  0.25,
};

// ── Generate 5 random numbers in range 1-45 ─────────────
export function randomDraw() {
  const numbers = new Set();
  while (numbers.size < 5) {
    numbers.add(Math.floor(Math.random() * 45) + 1);
  }
  return [...numbers].sort((a, b) => a - b);
}

// ── Algorithmic draw: weighted by frequency in user scores ──
// High-frequency scores drawn MORE often (reward common players)
// OR least-frequent (harder to match = bigger jackpot buildup)
// mode: 'most_common' | 'least_common'
export async function algorithmicDraw(mode = 'most_common') {
  const { data: scores } = await supabase
    .from('scores')
    .select('score_value')
    .gte('created_at', new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString()); // last 60 days

  if (!scores?.length) return randomDraw();

  // Build frequency map
  const freq = {};
  scores.forEach(({ score_value }) => {
    freq[score_value] = (freq[score_value] || 0) + 1;
  });

  // Build weighted pool
  const pool = [];
  const maxFreq = Math.max(...Object.values(freq));
  for (const [val, count] of Object.entries(freq)) {
    const weight = mode === 'most_common'
      ? Math.ceil((count / maxFreq) * 10)
      : Math.ceil(((maxFreq - count + 1) / maxFreq) * 10);
    for (let i = 0; i < weight; i++) pool.push(parseInt(val));
  }

  // Draw 5 unique numbers from pool
  const drawn = new Set();
  const shuffled = pool.sort(() => Math.random() - 0.5);
  for (const n of shuffled) {
    if (drawn.size === 5) break;
    drawn.add(n);
  }

  // If pool didn't have 5 unique, fill with random
  while (drawn.size < 5) {
    const r = Math.floor(Math.random() * 45) + 1;
    drawn.add(r);
  }

  return [...drawn].sort((a, b) => a - b);
}

// ── Count matching numbers between user scores and draw ─
export function countMatches(userScores, drawnNumbers) {
  const drawnSet = new Set(drawnNumbers);
  return userScores.filter(s => drawnSet.has(s)).length;
}

// ── Determine win tier ──────────────────────────────────
export function getWinTier(matches) {
  if (matches >= 5) return 'five_match';
  if (matches === 4) return 'four_match';
  if (matches === 3) return 'three_match';
  return null;
}

// ── Calculate prize pools from active subscribers ──────
export async function calculatePrizePools(drawMonth, rolloverAmount = 0) {
  // Sum up all active subscription contributions this month
  const { data: subs } = await supabase
    .from('subscriptions')
    .select('amount_pence, charity_pct')
    .eq('status', 'active');

  if (!subs?.length) return { total: 0, jackpot: 0, four: 0, three: 0 };

  // Prize pool contribution = subscription amount minus charity %
  const totalPool = subs.reduce((sum, s) => {
    const amount = s.amount_pence / 100;
    const charityShare = amount * (s.charity_pct / 100);
    return sum + (amount - charityShare) * 0.7; // 70% of non-charity goes to prize pool
  }, 0);

  const effective = totalPool + rolloverAmount;

  return {
    total:   parseFloat(effective.toFixed(2)),
    jackpot: parseFloat((effective * PRIZE_POOL_SPLIT.five_match).toFixed(2)),
    four:    parseFloat((effective * PRIZE_POOL_SPLIT.four_match).toFixed(2)),
    three:   parseFloat((effective * PRIZE_POOL_SPLIT.three_match).toFixed(2)),
  };
}

// ── Main draw execution ─────────────────────────────────
// Returns full draw result without saving (used for simulation too)
export async function executeDraw(drawId, drawType = 'random', simulate = false) {
  // 1. Generate winning numbers
  const drawnNumbers = drawType === 'algorithmic'
    ? await algorithmicDraw('most_common')
    : randomDraw();

  // 2. Fetch all active subscribers with their latest 5 scores
  const { data: activeSubs } = await supabase
    .from('subscriptions')
    .select('user_id')
    .eq('status', 'active');

  if (!activeSubs?.length) {
    return { drawnNumbers, entries: [], winners: { five_match: [], four_match: [], three_match: [] } };
  }

  const userIds = activeSubs.map(s => s.user_id);

  // 3. Fetch scores for all active subscribers
  const { data: allScores } = await supabase
    .from('scores')
    .select('user_id, score_value')
    .in('user_id', userIds)
    .order('played_on', { ascending: false });

  // 4. Group into user score arrays (latest 5)
  const userScoreMap = {};
  allScores?.forEach(({ user_id, score_value }) => {
    if (!userScoreMap[user_id]) userScoreMap[user_id] = [];
    if (userScoreMap[user_id].length < 5) userScoreMap[user_id].push(score_value);
  });

  // 5. Evaluate each user
  const entries = [];
  const winners = { five_match: [], four_match: [], three_match: [] };

  for (const userId of userIds) {
    const scores = userScoreMap[userId] || [];
    if (scores.length === 0) continue;  // skip users with no scores

    const matched  = countMatches(scores, drawnNumbers);
    const tier     = getWinTier(matched);

    const entry = { user_id: userId, score_array: scores, matched, win_tier: tier };
    entries.push(entry);

    if (tier) winners[tier].push(userId);
  }

  // 6. Calculate prize splits
  const { data: draw } = await supabase
    .from('draws')
    .select('jackpot_pool, four_match_pool, three_match_pool, jackpot_rollover')
    .eq('id', drawId)
    .single();

  const pools = draw || { jackpot_pool: 0, four_match_pool: 0, three_match_pool: 0 };
  const prizes = {
    five_match:  winners.five_match.length
      ? pools.jackpot_pool / winners.five_match.length
      : null,
    four_match:  winners.four_match.length
      ? pools.four_match_pool / winners.four_match.length
      : null,
    three_match: winners.three_match.length
      ? pools.three_match_pool / winners.three_match.length
      : null,
  };

  // 7. If not simulation, persist results
  if (!simulate) {
    // Save entries
    await supabase.from('draw_entries').insert(
      entries.map(e => ({ ...e, draw_id: drawId }))
    );

    // Save winners
    const winnerInserts = [];
    for (const [tier, uids] of Object.entries(winners)) {
      for (const uid of uids) {
        const entry = entries.find(e => e.user_id === uid);
        winnerInserts.push({
          draw_id:       drawId,
          user_id:       uid,
          win_tier:      tier,
          prize_amount:  prizes[tier] || 0,
          payment_status: 'pending',
        });
      }
    }
    if (winnerInserts.length) await supabase.from('winners').insert(winnerInserts);

    // Handle jackpot rollover
    const jackpotRollover = winners.five_match.length === 0 ? pools.jackpot_pool : 0;

    // Update draw as published
    await supabase.from('draws').update({
      drawn_numbers: drawnNumbers,
      status:        'published',
      published_at:  new Date().toISOString(),
      active_subs:   activeSubs.length,
      ...(jackpotRollover > 0 && { jackpot_rollover: jackpotRollover }),
    }).eq('id', drawId);
  }

  return {
    drawnNumbers,
    totalEntries:  entries.length,
    winners: {
      five_match:  { users: winners.five_match,  prize: prizes.five_match,  count: winners.five_match.length },
      four_match:  { users: winners.four_match,  prize: prizes.four_match,  count: winners.four_match.length },
      three_match: { users: winners.three_match, prize: prizes.three_match, count: winners.three_match.length },
    },
    jackpotRolledOver: winners.five_match.length === 0,
  };
}
