import prisma from '../prisma';
import { CreateProjectInput, UpdateProjectInput } from '../validations/project.validation';

export class ProjectService {
  static async createProject(data: CreateProjectInput, userId: string) {
    const project = await prisma.project.create({
      data: {
        name: data.name,
        description: data.description || '',
        createdBy: userId,
        members: {
          create: {
            userId: userId,
          },
        },
      },
      include: {
        _count: {
          select: { members: true, tasks: true },
        },
      },
    });

    return project;
  }

  static async getProjects(userId: string) {
    // Get projects where the user is a member or creator
    return await prisma.project.findMany({
      where: {
        OR: [
          { createdBy: userId },
          { members: { some: { userId: userId } } }
        ]
      },
      include: {
        _count: {
          select: { members: true, tasks: true },
        },
        tasks: {
          select: { status: true }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getProjectById(projectId: string, userId: string) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        OR: [
          { createdBy: userId },
          { members: { some: { userId: userId } } }
        ]
      },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, role: true } }
          }
        },
        tasks: {
          include: {
            assignee: { select: { id: true, name: true, email: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!project) {
      throw new Error('Project not found or access denied');
    }

    return project;
  }

  static async updateProject(projectId: string, data: UpdateProjectInput, userId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, createdBy: userId },
    });

    if (!project) {
      throw new Error('Project not found or only the creator can update it');
    }

    return await prisma.project.update({
      where: { id: projectId },
      data,
    });
  }

  static async deleteProject(projectId: string, userId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, createdBy: userId },
    });

    if (!project) {
      throw new Error('Project not found or only the creator can delete it');
    }

    return await prisma.project.delete({
      where: { id: projectId },
    });
  }
}
