import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/project.service';
import { createProjectSchema, updateProjectSchema } from '../validations/project.validation';

export class ProjectController {
  static async createProject(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const data = createProjectSchema.parse(req.body);
      const project = await ProjectService.createProject(data, userId);

      res.status(201).json({
        success: true,
        message: 'Project created successfully',
        data: project,
      });
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
        res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
        return;
      }
      next(error);
    }
  }

  static async getProjects(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const projects = await ProjectService.getProjects(userId);

      res.status(200).json({
        success: true,
        message: 'Projects retrieved successfully',
        data: projects,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getProjectById(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const id = req.params.id as string;
      const project = await ProjectService.getProjectById(id, userId);

      res.status(200).json({
        success: true,
        message: 'Project retrieved successfully',
        data: project,
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes('not found')) {
        res.status(404).json({ success: false, message: error.message, errors: [] });
        return;
      }
      next(error);
    }
  }

  static async updateProject(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const id = req.params.id as string;
      const data = updateProjectSchema.parse(req.body);
      const project = await ProjectService.updateProject(id, data, userId);

      res.status(200).json({
        success: true,
        message: 'Project updated successfully',
        data: project,
      });
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
        res.status(400).json({ success: false, message: 'Validation error', errors: (error as any).errors });
        return;
      }
      if (error instanceof Error && error.message.includes('not found')) {
        res.status(404).json({ success: false, message: error.message, errors: [] });
        return;
      }
      next(error);
    }
  }

  static async deleteProject(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const id = req.params.id as string;
      await ProjectService.deleteProject(id, userId);

      res.status(200).json({
        success: true,
        message: 'Project deleted successfully',
        data: {},
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes('not found')) {
        res.status(404).json({ success: false, message: error.message, errors: [] });
        return;
      }
      next(error);
    }
  }
}
