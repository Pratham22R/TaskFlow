"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = __importDefault(require("http"));
const socket_1 = require("./socket");
dotenv_1.default.config();
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = (0, socket_1.initSocket)(server);
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const project_routes_1 = __importDefault(require("./routes/project.routes"));
const task_routes_1 = __importDefault(require("./routes/task.routes"));
const dashboard_routes_1 = __importDefault(require("./routes/dashboard.routes"));
const team_routes_1 = __importDefault(require("./routes/team.routes"));
// Setup /api router namespace
const apiRouter = express_1.default.Router();
app.use('/api', apiRouter);
// Register routes
apiRouter.use('/auth', auth_routes_1.default);
apiRouter.use('/projects', project_routes_1.default);
apiRouter.use('/tasks', task_routes_1.default);
apiRouter.use('/dashboard', dashboard_routes_1.default);
apiRouter.use('/team', team_routes_1.default);
// Health check route
apiRouter.get('/health', (req, res) => {
    res.status(200).json({ success: true, message: 'Server is running', data: {} });
});
// Socket.io is initialized in socket.ts
// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        errors: err.errors || [],
    });
});
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
