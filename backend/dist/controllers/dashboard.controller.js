"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const prisma_1 = __importDefault(require("../prisma"));
class DashboardController {
    static async getStats(req, res, next) {
        try {
            const userId = req.user.userId;
            // Get all tasks assigned to the user
            const userTasks = await prisma_1.default.task.findMany({
                where: { assignedTo: userId }
            });
            const totalTasks = userTasks.length;
            const completedTasks = userTasks.filter(t => t.status === 'COMPLETED').length;
            const pendingTasks = userTasks.filter(t => t.status !== 'COMPLETED').length;
            const now = new Date();
            const overdueTasks = userTasks.filter(t => t.status !== 'COMPLETED' &&
                t.dueDate &&
                new Date(t.dueDate) < now).length;
            // Get recent activity across user's projects
            const recentActivity = await prisma_1.default.activityLog.findMany({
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
        }
        catch (error) {
            next(error);
        }
    }
    static async getProjectActivity(req, res, next) {
        try {
            const projectId = req.params.projectId;
            const activity = await prisma_1.default.activityLog.findMany({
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
        }
        catch (error) {
            next(error);
        }
    }
}
exports.DashboardController = DashboardController;
