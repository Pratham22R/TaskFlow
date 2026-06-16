import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', TaskController.createTask);
router.get('/my-tasks', TaskController.getMyTasks);
router.get('/project/:projectId', TaskController.getTasksByProject);
router.put('/:id', TaskController.updateTask);
router.delete('/:id', TaskController.deleteTask);

export default router;
