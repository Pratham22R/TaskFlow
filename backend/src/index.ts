import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import http from 'http';
import { initSocket } from './socket';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = initSocket(server);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import authRouter from './routes/auth.routes';
import projectRouter from './routes/project.routes';
import taskRouter from './routes/task.routes';
import dashboardRouter from './routes/dashboard.routes';
import teamRouter from './routes/team.routes';

// Setup /api router namespace
const apiRouter = express.Router();
app.use('/api', apiRouter);

// Register routes
apiRouter.use('/auth', authRouter);
apiRouter.use('/projects', projectRouter);
apiRouter.use('/tasks', taskRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/team', teamRouter);

// Health check route
apiRouter.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'Server is running', data: {} });
});

// Socket.io is initialized in socket.ts

// Global Error Handler
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error((err as any).stack);
  res.status((err as any).status || 500).json({
    success: false,
    message: (err as any).message || 'Internal Server Error',
    errors: (err as any).errors || [],
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
