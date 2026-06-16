"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskService = void 0;
const prisma_1 = __importDefault(require("../prisma"));
const socket_1 = require("../socket");
class TaskService {
    static async createTask(data, userId) {
        // Verify project access
        const project = await prisma_1.default.project.findFirst({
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
        const task = await prisma_1.default.task.create({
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
        await prisma_1.default.activityLog.create({
            data: {
                action: 'task-created',
                details: `Task "${task.title}" was created.`,
                taskId: task.id,
                userId: userId,
            }
        });
        // Emit socket event
        try {
            (0, socket_1.getIO)().emit('project_updated', { projectId: task.projectId });
        }
        catch (error) {
            console.error('Socket error:', error);
        }
        return task;
    }
    static async getTasksByProjectId(projectId, userId) {
        const project = await prisma_1.default.project.findFirst({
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
        return await prisma_1.default.task.findMany({
            where: { projectId },
            include: {
                assignee: { select: { id: true, name: true, email: true } },
                creator: { select: { id: true, name: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    static async getMyTasks(userId) {
        return await prisma_1.default.task.findMany({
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
    static async updateTask(taskId, data, userId) {
        const taskToUpdate = await prisma_1.default.task.findUnique({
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
            const isMember = await prisma_1.default.projectMember.findUnique({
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
        const updatedTask = await prisma_1.default.task.update({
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
            await prisma_1.default.activityLog.create({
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
            (0, socket_1.getIO)().emit('project_updated', { projectId: updatedTask.projectId });
        }
        catch (error) {
            console.error('Socket error:', error);
        }
        return updatedTask;
    }
    static async deleteTask(taskId, userId) {
        const task = await prisma_1.default.task.findUnique({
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
        const deletedTask = await prisma_1.default.task.delete({
            where: { id: taskId },
        });
        // Emit socket event
        try {
            (0, socket_1.getIO)().emit('project_updated', { projectId: task.projectId });
        }
        catch (error) {
            console.error('Socket error:', error);
        }
        return deletedTask;
    }
}
exports.TaskService = TaskService;
