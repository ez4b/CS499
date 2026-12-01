import express from 'express';
import cors from 'cors';
import activitiesRouter from './routes/activities.js';
import healthRouter from './routes/health.js';
import usersRouter from './routes/users.js';
import { errorHandler, notFound } from './middleware/errorHandlers.js';

const app = express();

// Allow the React app (Vite dev server, or another origin listed in CLIENT_ORIGIN) to call the API.
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins }));

app.use(express.json());

app.use('/api/health', healthRouter);
app.use('/api/activities', activitiesRouter);
app.use('/api/users', usersRouter);

app.use('/api', notFound);
app.use(errorHandler);

export default app;
