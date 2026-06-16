"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectService = void 0;
const prisma_1 = __importDefault(require("../prisma"));
class ProjectService {
    static async createProject(data, userId) {
        const project = await prisma_1.default.project.create({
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
    static async getProjects(userId) {
        // Get projects where the user is a member or creator
        return await prisma_1.default.project.findMany({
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
    static async getProjectById(projectId, userId) {
        const project = await prisma_1.default.project.findFirst({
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
    static async updateProject(projectId, data, userId) {
        const project = await prisma_1.default.project.findFirst({
            where: { id: projectId, createdBy: userId },
        });
        if (!project) {
            throw new Error('Project not found or only the creator can update it');
        }
        return await prisma_1.default.project.update({
            where: { id: projectId },
            data,
        });
    }
    static async deleteProject(projectId, userId) {
        const project = await prisma_1.default.project.findFirst({
            where: { id: projectId, createdBy: userId },
        });
        if (!project) {
            throw new Error('Project not found or only the creator can delete it');
        }
        return await prisma_1.default.project.delete({
            where: { id: projectId },
        });
    }
}
exports.ProjectService = ProjectService;
