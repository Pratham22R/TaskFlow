"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProjectSchema = exports.createProjectSchema = void 0;
const zod_1 = require("zod");
exports.createProjectSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Project name is required'),
    description: zod_1.z.string().optional(),
});
exports.updateProjectSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Project name is required').optional(),
    description: zod_1.z.string().optional(),
});
