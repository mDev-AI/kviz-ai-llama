import express from 'express';
import dotenv from 'dotenv';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import cors from 'cors';

dotenv.config();

const app = express();

// Allow the SPA to call the API
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*'
}));

app.use(express.json());

// Allow long-running AI calls (e.g., up to 10 minutes)
app.use((req, res, next) => {
  // extend only for quiz endpoints if you prefer
  res.setTimeout(10 * 60 * 1000); // 10 minutes
  next();
});

app.use('/api', routes);
app.get('/', (req, res) => res.send({ message: 'Quiz backend is running' }));
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
}

export default app;
