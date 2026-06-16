"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectController = void 0;
const project_service_1 = require("../services/project.service");
const project_validation_1 = require("../validations/project.validation");
class ProjectController {
    static async createProject(req, res, next) {
        try {
            const userId = req.user.userId;
            const data = project_validation_1.createProjectSchema.parse(req.body);
            const project = await project_service_1.ProjectService.createProject(data, userId);
            res.status(201).json({
                success: true,
                message: 'Project created successfully',
                data: project,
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
    static async getProjects(req, res, next) {
        try {
            const userId = req.user.userId;
            const projects = await project_service_1.ProjectService.getProjects(userId);
            res.status(200).json({
                success: true,
                message: 'Projects retrieved successfully',
                data: projects,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async getProjectById(req, res, next) {
        try {
            const userId = req.user.userId;
            const id = req.params.id;
            const project = await project_service_1.ProjectService.getProjectById(id, userId);
            res.status(200).json({
                success: true,
                message: 'Project retrieved successfully',
                data: project,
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
    static async updateProject(req, res, next) {
        try {
            const userId = req.user.userId;
            const id = req.params.id;
            const data = project_validation_1.updateProjectSchema.parse(req.body);
            const project = await project_service_1.ProjectService.updateProject(id, data, userId);
            res.status(200).json({
                success: true,
                message: 'Project updated successfully',
                data: project,
            });
        }
        catch (error) {
            if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
                res.status(400).json({ success: false, message: 'Validation error', errors: error.errors });
                return;
            }
            if (error instanceof Error && error.message.includes('not found')) {
                res.status(404).json({ success: false, message: error.message, errors: [] });
                return;
            }
            next(error);
        }
    }
    static async deleteProject(req, res, next) {
        try {
            const userId = req.user.userId;
            const id = req.params.id;
            await project_service_1.ProjectService.deleteProject(id, userId);
            res.status(200).json({
                success: true,
                message: 'Project deleted successfully',
                data: {},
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
}
exports.ProjectController = ProjectController;
