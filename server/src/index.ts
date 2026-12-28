import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { healthRouter } from './routes/health.js';
import { directoryRouter } from './routes/directory.js';
import { enquiriesRouter } from './routes/enquiries.js';
import { casesRouter } from './routes/cases.js';
import { documentsRouter } from './routes/documents.js';
import { profileRouter } from './routes/profile.js';
import { bookingsRouter } from './routes/bookings.js';
import { financeRouter } from './routes/finance.js';

const app = express();

app.use(
  helmet({
    frameguard: false,
    crossOriginResourcePolicy: false,
  })
);
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.use('/api/v1/health', healthRouter);
app.use('/api/v1/directory', directoryRouter);
app.use('/api/v1/enquiries', enquiriesRouter);
app.use('/api/v1/cases', casesRouter);
app.use('/api/v1/documents', documentsRouter);
app.use('/api/v1', profileRouter);
app.use('/api/v1/bookings', bookingsRouter);
app.use('/api/v1/finance', financeRouter);

app.listen(env.PORT, () => {
  console.log(`OneCare India API listening on http://localhost:${env.PORT}`);
});
