"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TeamController = void 0;
const prisma_1 = __importDefault(require("../prisma"));
class TeamController {
    static async getAllUsers(req, res, next) {
        try {
            // Exclude passwords
            const users = await prisma_1.default.user.findMany({
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    createdAt: true,
                },
                orderBy: { name: 'asc' }
            });
            res.status(200).json({
                success: true,
                data: users
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async addMemberToProject(req, res, next) {
        try {
            const { projectId, userId } = req.body;
            const currentUserId = req.user.userId;
            // Verify if current user is the project creator
            const project = await prisma_1.default.project.findUnique({ where: { id: projectId } });
            if (!project || project.createdBy !== currentUserId) {
                res.status(403).json({ success: false, message: 'Only project creators can add members', errors: [] });
                return;
            }
            // Add member
            const member = await prisma_1.default.projectMember.create({
                data: {
                    projectId,
                    userId
                },
                include: {
                    user: { select: { id: true, name: true, email: true } }
                }
            });
            res.status(200).json({
                success: true,
                message: 'Member added to project',
                data: member
            });
        }
        catch (error) {
            if (error && typeof error === 'object' && 'code' in error && error.code === 'P2002') {
                res.status(400).json({ success: false, message: 'User is already a member of this project', errors: [] });
                return;
            }
            next(error);
        }
    }
    static async getUserDetails(req, res, next) {
        try {
            const id = req.params.id;
            const user = await prisma_1.default.user.findUnique({
                where: { id },
                select: { id: true, name: true, email: true, role: true, createdAt: true }
            });
            if (!user) {
                res.status(404).json({ success: false, message: 'User not found' });
                return;
            }
            // Projects where user is creator or member
            const projects = await prisma_1.default.project.findMany({
                where: {
                    OR: [
                        { createdBy: id },
                        { members: { some: { userId: id } } }
                    ]
                },
                select: { id: true, name: true, description: true }
            });
            // Task stats
            const tasks = await prisma_1.default.task.findMany({
                where: { assignedTo: id },
                select: { status: true }
            });
            const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length;
            const activeTasks = tasks.filter(t => t.status === 'IN_PROGRESS' || t.status === 'TODO').length;
            res.status(200).json({
                success: true,
                data: {
                    user,
                    projects,
                    stats: {
                        completedTasks,
                        activeTasks,
                        totalTasks: tasks.length
                    }
                }
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.TeamController = TeamController;
