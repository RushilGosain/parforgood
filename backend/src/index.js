// ═══════════════════════════════════════════════════
// PAR FOR GOOD — Express Backend Entry Point
// ═══════════════════════════════════════════════════
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { scheduleCronJobs } from './services/cron.js';

// Routes
import authRoutes         from './routes/auth.js';
import subscriptionRoutes from './routes/subscriptions.js';
import scoreRoutes        from './routes/scores.js';
import drawRoutes         from './routes/draws.js';
import charityRoutes      from './routes/charities.js';
import winnerRoutes       from './routes/winners.js';
import adminRoutes        from './routes/admin.js';
import webhookRoutes      from './routes/webhooks.js';

const app = express();
const PORT = process.env.PORT || 4000;

// ── Security middleware ──────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);
app.use(morgan('dev'));

// ── Stripe webhooks need raw body ─────────────────
app.use('/api/webhooks/stripe', express.raw({ type: 'application/json' }));
app.use(express.json());

// ── Routes ─────────────────────────────────────────
app.use('/api/auth',          authRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/scores',        scoreRoutes);
app.use('/api/draws',         drawRoutes);
app.use('/api/charities',     charityRoutes);
app.use('/api/winners',       winnerRoutes);
app.use('/api/admin',         adminRoutes);
app.use('/api/webhooks',      webhookRoutes);

// ── Health check ───────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', ts: new Date() }));

// ── Global error handler ───────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

// ── Start ──────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🟢 Par For Good API running on port ${PORT}`);
  scheduleCronJobs();
});

export default app;
