import api from './api';

export interface DashboardStats {
  stats: {
    totalTasks: number;
    completedTasks: number;
    pendingTasks: number;
    overdueTasks: number;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    details: string;
    createdAt: string;
    user: { name: string };
    task: { title: string; project: { name: string } };
  }>;
}

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/dashboard/stats');
    return response.data.data;
  },
  
  getProjectActivity: async (projectId: string) => {
    const response = await api.get(`/dashboard/project-activity/${projectId}`);
    return response.data.data;
  }
};
