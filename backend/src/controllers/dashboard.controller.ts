import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma';

export class DashboardController {
  static async getStats(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      
      // Get all tasks assigned to the user
      const userTasks = await prisma.task.findMany({
        where: { assignedTo: userId }
      });

      const totalTasks = userTasks.length;
      const completedTasks = userTasks.filter(t => t.status === 'COMPLETED').length;
      const pendingTasks = userTasks.filter(t => t.status !== 'COMPLETED').length;
      
      const now = new Date();
      const overdueTasks = userTasks.filter(t => 
        t.status !== 'COMPLETED' && 
        t.dueDate && 
        new Date(t.dueDate) < now
      ).length;

      // Get recent activity across user's projects
      const recentActivity = await prisma.activityLog.findMany({
        where: {
          task: {
            project: {
              OR: [
                { createdBy: userId },
                { members: { some: { userId: userId } } }
              ]
            }
          }
        },
        include: {
          user: { select: { name: true } },
          task: { select: { title: true, project: { select: { name: true } } } }
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      });

      res.status(200).json({
        success: true,
        message: 'Dashboard stats retrieved',
        data: {
          stats: {
            totalTasks,
            completedTasks,
            pendingTasks,
            overdueTasks
          },
          recentActivity
        }
      });
    } catch (error: unknown) {
      next(error);
    }
  }

  static async getProjectActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const projectId = req.params.projectId as string;
      
      const activity = await prisma.activityLog.findMany({
        where: {
          task: { projectId: projectId }
        },
        include: {
          user: { select: { name: true } },
          task: { select: { title: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: 20
      });

      res.status(200).json({
        success: true,
        data: activity
      });
    } catch (error: unknown) {
      next(error);
    }
  }
}
