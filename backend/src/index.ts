import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { connectDb } from './db/connect';
import { seedRoles } from './db/seedRoles';
import authRoutes from './routes/auth.routes';
import organizationsRoutes from './routes/organizations.routes';
import flagsRoutes from './routes/flags.routes';

const app = express();

app.use(cors({ origin: env.corsOrigins, credentials: true }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationsRoutes);
app.use('/api/flags', flagsRoutes);

async function start() {
  try {
    await connectDb();
    await seedRoles();
    app.listen(env.port, () => {
      console.log(`API running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
