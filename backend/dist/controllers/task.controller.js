"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskController = void 0;
const task_service_1 = require("../services/task.service");
const task_validation_1 = require("../validations/task.validation");
class TaskController {
    static async createTask(req, res, next) {
        try {
            const userId = req.user.userId;
            const data = task_validation_1.createTaskSchema.parse(req.body);
            const task = await task_service_1.TaskService.createTask(data, userId);
            res.status(201).json({
                success: true,
                message: 'Task created successfully',
                data: task,
            });
        }
        catch (error) {
            if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
                res.status(400).json({ success: false, message: 'Validation error', errors: error.errors });
                return;
            }
            next(error);
        }
    }
    static async getTasksByProject(req, res, next) {
        try {
            const userId = req.user.userId;
            const projectId = req.params.projectId;
            const tasks = await task_service_1.TaskService.getTasksByProjectId(projectId, userId);
            res.status(200).json({
                success: true,
                message: 'Tasks retrieved successfully',
                data: tasks,
            });
        }
        catch (error) {
            if (error instanceof Error && error.message.includes('not found')) {
                res.status(404).json({ success: false, message: error.message, errors: [] });
                return;
            }
            next(error);
        }
    }
    static async getMyTasks(req, res, next) {
        try {
            const userId = req.user.userId;
            const tasks = await task_service_1.TaskService.getMyTasks(userId);
            res.status(200).json({
                success: true,
                message: 'My tasks retrieved successfully',
                data: tasks,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async updateTask(req, res, next) {
        try {
            const userId = req.user.userId;
            const taskId = req.params.id;
            const data = task_validation_1.updateTaskSchema.parse(req.body);
            const task = await task_service_1.TaskService.updateTask(taskId, data, userId);
            res.status(200).json({
                success: true,
                message: 'Task updated successfully',
                data: task,
            });
        }
        catch (error) {
            if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
                res.status(400).json({ success: false, message: 'Validation error', errors: error.errors });
                return;
            }
            if (error instanceof Error && (error.message.includes('not found') || error.message.includes('denied'))) {
                res.status(404).json({ success: false, message: error.message, errors: [] });
                return;
            }
            next(error);
        }
    }
    static async deleteTask(req, res, next) {
        try {
            const userId = req.user.userId;
            const taskId = req.params.id;
            await task_service_1.TaskService.deleteTask(taskId, userId);
            res.status(200).json({
                success: true,
                message: 'Task deleted successfully',
                data: {},
            });
        }
        catch (error) {
            if (error instanceof Error && (error.message.includes('not found') || error.message.includes('admin'))) {
                res.status(403).json({ success: false, message: error.message, errors: [] });
                return;
            }
            next(error);
        }
    }
}
exports.TaskController = TaskController;
