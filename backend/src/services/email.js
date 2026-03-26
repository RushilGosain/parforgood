import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST,
  port:   parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail({ to, subject, html, text }) {
  try {
    await transporter.sendMail({
      from: `"Par For Good" <${process.env.SMTP_FROM || 'noreply@parforgood.com'}>`,
      to, subject, html, text,
    });
  } catch (err) {
    console.error('Email send error:', err.message);
  }
}

// ── Email templates ─────────────────────────────────

export function welcomeEmail(name) {
  return {
    subject: '🏌️ Welcome to Par For Good!',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#0a0a0a">Welcome, ${name}! ⛳</h2>
        <p>You're now part of a community that plays golf, wins prizes, and changes lives.</p>
        <p><strong>What's next?</strong></p>
        <ul>
          <li>Enter your last 5 Stableford scores in your dashboard</li>
          <li>Your scores become your draw entries automatically</li>
          <li>The monthly draw runs at the end of each month</li>
        </ul>
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background:#b8e04a;color:#0a0a0a;padding:12px 24px;border-radius:100px;text-decoration:none;display:inline-block;margin-top:16px">
          Go to Dashboard →
        </a>
        <p style="color:#999;font-size:12px;margin-top:32px">Par For Good · Built for a better game</p>
      </div>
    `,
  };
}

export function winnerEmail(name, tier, amount) {
  const tierLabel = { five_match: '🏆 JACKPOT (5-Match)', four_match: '🥇 4-Match Win', three_match: '🥉 3-Match Win' };
  return {
    subject: `🎉 You won £${amount.toFixed(2)} in the Par For Good draw!`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2 style="color:#b8e04a">${tierLabel[tier]}</h2>
        <p>Congratulations <strong>${name}</strong>! Your scores matched in this month's draw.</p>
        <p style="font-size:2rem;font-weight:700">£${amount.toFixed(2)}</p>
        <p>To claim your prize, please upload proof of your scores from your golf club platform within 14 days.</p>
        <a href="${process.env.FRONTEND_URL}/dashboard/winnings" style="background:#b8e04a;color:#0a0a0a;padding:12px 24px;border-radius:100px;text-decoration:none;display:inline-block;margin-top:16px">
          Claim My Prize →
        </a>
      </div>
    `,
  };
}

export function drawResultsEmail(drawnNumbers, totalWinners) {
  return {
    subject: `🎰 This Month's Par For Good Draw Results`,
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
        <h2>This Month's Winning Numbers</h2>
        <div style="font-size:2rem;letter-spacing:.2em;font-weight:700;color:#b8e04a">${drawnNumbers.join(' · ')}</div>
        <p>Total winners this month: <strong>${totalWinners}</strong></p>
        <a href="${process.env.FRONTEND_URL}/draws" style="background:#b8e04a;color:#0a0a0a;padding:12px 24px;border-radius:100px;text-decoration:none;display:inline-block;margin-top:16px">
          View Full Results →
        </a>
      </div>
    `,
  };
}
