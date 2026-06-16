import { Request, Response, NextFunction } from 'express';
import { TaskService } from '../services/task.service';
import { createTaskSchema, updateTaskSchema } from '../validations/task.validation';

export class TaskController {
  static async createTask(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const data = createTaskSchema.parse(req.body);
      const task = await TaskService.createTask(data, userId);

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: task,
      });
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
        res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
        return;
      }
      next(error);
    }
  }

  static async getTasksByProject(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const projectId = req.params.projectId as string;
      const tasks = await TaskService.getTasksByProjectId(projectId, userId);

      res.status(200).json({
        success: true,
        message: 'Tasks retrieved successfully',
        data: tasks,
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes('not found')) {
        res.status(404).json({ success: false, message: error.message, errors: [] });
        return;
      }
      next(error);
    }
  }

  static async getMyTasks(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const tasks = await TaskService.getMyTasks(userId);

      res.status(200).json({
        success: true,
        message: 'My tasks retrieved successfully',
        data: tasks,
      });
    } catch (error: unknown) {
      next(error);
    }
  }

  static async updateTask(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const taskId = req.params.id as string;
      const data = updateTaskSchema.parse(req.body);
      const task = await TaskService.updateTask(taskId, data, userId);

      res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: task,
      });
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
        res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
        return;
      }
      if (error instanceof Error && (error.message.includes('not found') || error.message.includes('denied'))) {
        res.status(404).json({ success: false, message: error.message, errors: [] });
        return;
      }
      next(error);
    }
  }

  static async deleteTask(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const taskId = req.params.id as string;
      await TaskService.deleteTask(taskId, userId);

      res.status(200).json({
        success: true,
        message: 'Task deleted successfully',
        data: {},
      });
    } catch (error: unknown) {
      if (error instanceof Error && (error.message.includes('not found') || error.message.includes('admin'))) {
        res.status(403).json({ success: false, message: error.message, errors: [] });
        return;
      }
      next(error);
    }
  }
}
