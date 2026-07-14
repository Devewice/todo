import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import todoRoutes from './routes/todo.routes';
import { setupSwagger } from './docs/swagger';
import { errorHandler } from './middleware/errorHandler';
import { apiRoutes } from './routes/definitions';

const app = express();

app.use(cors());
app.use(express.json());

setupSwagger(app);

app.get(apiRoutes.health.expressPath, (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);

app.use(errorHandler);

export default app;
