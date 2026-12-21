import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { initSchema } from './db.js';
import { seedIfEmpty } from './seed.js';
import { aiStatus } from './services/ai.js';
import authRoutes from './routes/auth.js';
import universityRoutes from './routes/universities.js';
import courseRoutes from './routes/courses.js';
import matchRoutes from './routes/match.js';
import equivalenceRoutes from './routes/equivalences.js';
import journeyRoutes from './routes/journey.js';
import questionRoutes from './routes/questions.js';
import oipRoutes from './routes/oip.js';
import notificationRoutes from './routes/notifications.js';

const app = express();
app.use(cors());
// Uploaded PDF catalogs can be big; every other request stays small
app.use('/api/oip/ai-courses', express.json({ limit: '35mb' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true, ai: aiStatus() }));
app.use('/api/auth', authRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/aui-courses', courseRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/equivalences', equivalenceRoutes);
app.use('/api/journey', journeyRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/oip', oipRoutes);
app.use('/api/notifications', notificationRoutes);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// In production the backend also serves the built React app, so one link runs everything
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// Any error thrown in a route ends up here
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 4000;

await initSchema();
await seedIfEmpty();
app.listen(PORT, () => {
  const ai = aiStatus();
  console.log(`AUIBridge API running on port ${PORT}`);
  console.log(`AI provider: ${ai.provider} (${ai.configured ? 'key found' : 'no key, using keyword fallback'})`);
});
