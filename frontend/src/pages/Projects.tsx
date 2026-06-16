import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, CheckSquare, FolderKanban } from 'lucide-react';
import { motion } from 'framer-motion';
import { projectService, type Project } from '../services/project.service';
import { Button } from '../components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

const Projects = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });

  const { data: projectsData, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectService.getProjects,
  });

  const projects = Array.isArray(projectsData) ? projectsData : [];

  const createMutation = useMutation({
    mutationFn: projectService.createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsModalOpen(false);
      setNewProject({ name: '', description: '' });
      toast.success('Project created successfully!');
    },
    onError: () => {
      toast.error('Failed to create project');
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;
    createMutation.mutate(newProject);
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your team's projects and track progress.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </motion.div>

      {projects.length === 0 ? (
        <motion.div variants={itemVariants} className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-12 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-50 rounded-full blur-3xl -mr-10 -mt-10 opacity-50 pointer-events-none" />
          <FolderKanban className="mx-auto h-16 w-16 text-blue-200 mb-4 relative z-10" />
          <h3 className="text-lg font-medium text-slate-900 mb-1 relative z-10">No projects found</h3>
          <p className="text-slate-500 mb-4 relative z-10">Get started by creating a new project for your team.</p>
          <Button onClick={() => setIsModalOpen(true)} className="relative z-10">Create Project</Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {projects?.map((project: Project) => (
            <motion.div variants={itemVariants} key={project.id} className="h-full">
              <Card className="h-full flex flex-col hover:shadow-lg hover:border-blue-300 transition-all duration-300 hover:-translate-y-1 cursor-pointer bg-white" onClick={() => navigate(`/projects/${project.id}`)}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate pr-2">{project.name}</span>
                    <FolderKanban className="h-5 w-5 text-slate-400 shrink-0" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <p className="text-sm text-slate-500 line-clamp-2 min-h-[40px] mb-6">
                    {project.description || 'No description provided.'}
                  </p>
                  
                  <div className="mt-auto grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400 font-medium">Team</span>
                      <span className="flex items-center text-sm font-semibold text-slate-700 mt-1">
                        <Users className="mr-1.5 h-4 w-4 text-blue-500" />
                        {project._count?.members || 0}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400 font-medium">Tasks</span>
                      <span className="flex items-center text-sm font-semibold text-slate-700 mt-1">
                        <CheckSquare className="mr-1.5 h-4 w-4 text-green-500" />
                        {project._count?.tasks || 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <Card className="w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <form onSubmit={handleCreate}>
              <CardHeader>
                <CardTitle>Create New Project</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Project Name</Label>
                  <Input
                    id="name"
                    autoFocus
                    placeholder="e.g. Marketing Campaign"
                    value={newProject.name}
                    onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <textarea
                    id="description"
                    className="flex min-h-[80px] w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600"
                    placeholder="What is this project about?"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  />
                </div>
              </CardContent>
              <div className="p-6 pt-0 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Creating...' : 'Create Project'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </motion.div>
  );
};

export default Projects;
