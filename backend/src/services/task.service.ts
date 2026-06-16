import prisma from '../prisma';
import { CreateTaskInput, UpdateTaskInput } from '../validations/task.validation';
import { getIO } from '../socket';

export class TaskService {
  static async createTask(data: CreateTaskInput, userId: string) {
    // Verify project access
    const project = await prisma.project.findFirst({
      where: {
        id: data.projectId,
        OR: [
          { createdBy: userId },
          { members: { some: { userId: userId } } }
        ]
      }
    });

    if (!project) {
      throw new Error('Project not found or access denied');
    }

    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description || '',
        priority: data.priority || 'MEDIUM',
        status: data.status || 'TODO',
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        projectId: data.projectId,
        assignedTo: data.assignedTo || null,
        createdBy: userId,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      }
    });

    // Log activity
    await prisma.activityLog.create({
      data: {
        action: 'task-created',
        details: `Task "${task.title}" was created.`,
        taskId: task.id,
        userId: userId,
      }
    });

    // Emit socket event
    try {
      getIO().emit('project_updated', { projectId: task.projectId });
    } catch (error) {
      console.error('Socket error:', error);
    }

    return task;
  }

  static async getTasksByProjectId(projectId: string, userId: string) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { createdBy: userId },
          { members: { some: { userId: userId } } }
        ]
      }
    });

    if (!project) {
      throw new Error('Project not found or access denied');
    }

    return await prisma.task.findMany({
      where: { projectId },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        creator: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async getMyTasks(userId: string) {
    return await prisma.task.findMany({
      where: {
        assignedTo: userId
      },
      include: {
        project: { select: { id: true, name: true } },
        creator: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  static async updateTask(taskId: string, data: UpdateTaskInput, userId: string) {
    const taskToUpdate = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true }
    });

    if (!taskToUpdate) {
      throw new Error('Task not found');
    }

    // Verify access
    const hasAccess = taskToUpdate.createdBy === userId || 
                      taskToUpdate.assignedTo === userId ||
                      taskToUpdate.project.createdBy === userId;
    
    if (!hasAccess) {
      // Check if user is a project member
      const isMember = await prisma.projectMember.findUnique({
        where: {
          userId_projectId: {
            userId: userId,
            projectId: taskToUpdate.projectId
          }
        }
      });
      if (!isMember) {
        throw new Error('Access denied');
      }
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
      }
    });

    // Log activity if status changed
    if (data.status && data.status !== taskToUpdate.status) {
      // Restrict status change to assignee or project creator
      if (taskToUpdate.assignedTo && taskToUpdate.assignedTo !== userId && taskToUpdate.project.createdBy !== userId) {
        throw new Error('Only the assigned user can change the task status');
      }

      await prisma.activityLog.create({
        data: {
          action: 'status-changed',
          details: `Status changed from ${taskToUpdate.status} to ${data.status}`,
          taskId: taskId,
          userId: userId,
        }
      });
    }

    // Emit socket event
    try {
      getIO().emit('project_updated', { projectId: updatedTask.projectId });
    } catch (error) {
      console.error('Socket error:', error);
    }

    return updatedTask;
  }

  static async deleteTask(taskId: string, userId: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: { project: true }
    });

    if (!task) {
      throw new Error('Task not found');
    }

    // Only creator of task or creator of project can delete
    if (task.createdBy !== userId && task.project.createdBy !== userId) {
      throw new Error('Only the task creator or project admin can delete this task');
    }

    const deletedTask = await prisma.task.delete({
      where: { id: taskId },
    });

    // Emit socket event
    try {
      getIO().emit('project_updated', { projectId: task.projectId });
    } catch (error) {
      console.error('Socket error:', error);
    }

    return deletedTask;
  }
}
