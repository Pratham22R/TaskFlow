"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("../services/auth.service");
const auth_validation_1 = require("../validations/auth.validation");
class AuthController {
    static async signup(req, res, next) {
        try {
            const data = auth_validation_1.signupSchema.parse(req.body);
            const result = await auth_service_1.AuthService.signup(data);
            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: result,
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
    static async login(req, res, next) {
        try {
            const data = auth_validation_1.loginSchema.parse(req.body);
            const result = await auth_service_1.AuthService.login(data);
            res.status(200).json({
                success: true,
                message: 'Login successful',
                data: result,
            });
        }
        catch (error) {
            if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
                res.status(400).json({ success: false, message: 'Validation error', errors: error.errors });
                return;
            }
            if (error instanceof Error && error.message === 'Invalid email or password') {
                res.status(401).json({ success: false, message: error.message, errors: [] });
                return;
            }
            next(error);
        }
    }
}
exports.AuthController = AuthController;
