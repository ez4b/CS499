import express from 'express';
import cors from 'cors';
import activitiesRouter from './routes/activities.js';
import healthRouter from './routes/health.js';
import usersRouter from './routes/users.js';
import authRouter from './routes/auth.js';
import connectionsRouter from './routes/connections.js';
import conversationsRouter from './routes/conversations.js';
import notificationsRouter from './routes/notifications.js';
import eventsRouter from './routes/events.js';
import { errorHandler, notFound } from './middleware/errorHandlers.js';

const app = express();

// Allow the React app to call the API: any origin listed in CLIENT_ORIGIN, plus the
// Vite dev server on any local port (Vite moves to 5174, 5175, ... if 5173 is busy).
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());
const LOCAL_DEV_ORIGIN = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/;
app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = !origin || allowedOrigins.includes(origin) || LOCAL_DEV_ORIGIN.test(origin);
      callback(null, allowed);
    },
  }),
);

app.use(express.json());

app.use('/api/health', healthRouter);
app.use('/api/activities', activitiesRouter);
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/connections', connectionsRouter);
app.use('/api/conversations', conversationsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/events', eventsRouter);

app.use('/api', notFound);
app.use(errorHandler);

export default app;
