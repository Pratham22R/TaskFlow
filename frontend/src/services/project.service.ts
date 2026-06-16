import api from './api';

export interface Project {
  id: string;
  name: string;
  description: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    members: number;
    tasks: number;
  };
  tasks?: { status: string }[];
  members?: { user: { name: string; email?: string; role?: string } }[];
}

export const projectService = {
  getProjects: async (): Promise<Project[]> => {
    const response = await api.get('/projects');
    return response.data.data;
  },

  getProjectById: async (id: string): Promise<Project> => {
    const response = await api.get(`/projects/${id}`);
    return response.data.data;
  },

  createProject: async (data: { name: string; description?: string }): Promise<Project> => {
    const response = await api.post('/projects', data);
    return response.data.data;
  },

  updateProject: async (id: string, data: { name?: string; description?: string }): Promise<Project> => {
    const response = await api.put(`/projects/${id}`, data);
    return response.data.data;
  },

  deleteProject: async (id: string): Promise<void> => {
    await api.delete(`/projects/${id}`);
  },
};
