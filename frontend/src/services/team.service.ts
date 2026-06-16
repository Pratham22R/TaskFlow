import api from './api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export const teamService = {
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get('/team/users');
    return response.data.data;
  },

  addProjectMember: async (projectId: string, userId: string) => {
    const response = await api.post('/team/project-member', { projectId, userId });
    return response.data.data;
  },

  getUserDetails: async (userId: string) => {
    const response = await api.get(`/team/users/${userId}`);
    return response.data.data;
  }
};
