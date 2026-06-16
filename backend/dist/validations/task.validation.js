"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateTaskSchema = exports.createTaskSchema = void 0;
const zod_1 = require("zod");
exports.createTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Task title is required'),
    description: zod_1.z.string().optional(),
    priority: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    status: zod_1.z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
    dueDate: zod_1.z.string().datetime().optional().nullable(),
    projectId: zod_1.z.string().uuid('Invalid project ID'),
    assignedTo: zod_1.z.string().uuid('Invalid user ID').optional().nullable(),
});
exports.updateTaskSchema = zod_1.z.object({
    title: zod_1.z.string().min(1, 'Task title is required').optional(),
    description: zod_1.z.string().optional(),
    priority: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    status: zod_1.z.enum(['TODO', 'IN_PROGRESS', 'COMPLETED']).optional(),
    dueDate: zod_1.z.string().datetime().optional().nullable(),
    assignedTo: zod_1.z.string().uuid('Invalid user ID').optional().nullable(),
});
