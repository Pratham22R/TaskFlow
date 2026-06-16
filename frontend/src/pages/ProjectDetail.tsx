import { useState } from 'react';
import { TaskBoard } from '../components/TaskBoard';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../services/project.service';
import { dashboardService } from '../services/dashboard.service';
import { teamService } from '../services/team.service';
import { useAuth } from '../store/AuthContext';
import { Button } from '../components/ui/button';
import { ArrowLeft, Edit, Trash2, UserPlus } from 'lucide-react';
import { cn } from '../utils/cn';
import { toast } from 'sonner';

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'team', label: 'Team' },
  { id: 'board', label: 'Task Board' },
];

const ProjectDetail = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('overview');
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', description: '' });

  const { data: project, isLoading, isError } = useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getProjectById(id!),
    enabled: !!id,
  });

  const { data: activity = [] } = useQuery({
    queryKey: ['project-activity', id],
    queryFn: () => dashboardService.getProjectActivity(id!),
    enabled: !!id,
  });

  const { data: allUsers = [], isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: teamService.getAllUsers,
    enabled: isAddMemberOpen,
  });

  const addMemberMutation = useMutation({
    mutationFn: (userId: string) => teamService.addProjectMember(id!, userId),
    onSuccess: () => {
      toast.success('Member added successfully');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      setIsAddMemberOpen(false);
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to add member');
    }
  });

  const handleAddMember = (userId: string) => {
    addMemberMutation.mutate(userId);
  };

  const deleteMutation = useMutation({
    mutationFn: () => projectService.deleteProject(id!),
    onSuccess: () => {
      toast.success('Project deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      navigate('/projects');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to delete project');
    }
  });

  const updateMutation = useMutation({
    mutationFn: (data: { name: string; description: string }) => projectService.updateProject(id!, data),
    onSuccess: () => {
      toast.success('Project updated successfully');
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsEditOpen(false);
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to update project');
    }
  });

  const handleOpenEdit = () => {
    if (project) {
      setEditForm({ name: project.name, description: project.description || '' });
      setIsEditOpen(true);
    }
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim()) return toast.error('Project name is required');
    updateMutation.mutate(editForm);
  };

  const handleDeleteConfirm = () => {
    deleteMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (isError || !project) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-slate-800">Project not found</h2>
        <Button className="mt-4" onClick={() => navigate('/projects')}>Back to Projects</Button>
      </div>
    );
  }

  const handleDelete = () => {
    setIsDeleteOpen(true);
  };

  const progress = project.tasks && project.tasks.length > 0 
    ? Math.round((project.tasks.filter((t: { status: string }) => t.status === 'COMPLETED').length / project.tasks.length) * 100) 
    : 0;

  const availableUsers = allUsers.filter(
    (u: any) => !project.members?.some((m: any) => m.userId === u.id)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button variant="ghost" size="sm" className="-ml-2 mb-2 text-slate-500" onClick={() => navigate('/projects')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Projects
        </Button>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
            <p className="text-sm text-slate-500 mt-1">{project.description || 'No description'}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleOpenEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleteMutation.isPending}>
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>
        
        {/* Progress summary in header */}
        <div className="mt-6 flex items-center max-w-md gap-4">
          <div className="flex-1">
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-slate-500">Overall Progress</span>
              <span className="font-bold text-slate-700">{progress}%</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <div className="flex -space-x-2">
            {project.members?.slice(0, 3).map((m: { user: { name: string } }, i: number) => (
              <div key={i} className="h-8 w-8 rounded-full bg-slate-300 border-2 border-slate-50 flex items-center justify-center text-xs font-bold text-slate-600 z-10" style={{ zIndex: 10 - i }}>
                {m.user.name.charAt(0).toUpperCase()}
              </div>
            ))}
            {(project.members?.length || 0) > 3 && (
              <div className="h-8 w-8 rounded-full bg-slate-100 border-2 border-slate-50 flex items-center justify-center text-xs font-bold text-slate-500 z-0">
                +{(project.members?.length || 0) - 3}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors",
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content Placeholder */}
      <div className="py-4">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Project Details</h3>
                <p className="text-slate-600 whitespace-pre-wrap">{project.description || 'No description provided.'}</p>
                
                <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-100 pt-6">
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Created</p>
                    <p className="text-slate-900 mt-1">{new Date(project.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Members</p>
                    <p className="text-slate-900 mt-1">{project.members?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Total Tasks</p>
                    <p className="text-slate-900 mt-1">{project.tasks?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-medium">Completed</p>
                    <p className="text-slate-900 mt-1">
                      {project.tasks?.filter((t: { status: string }) => t.status === 'COMPLETED').length || 0}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden h-fit">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                <h3 className="font-bold text-slate-900">Recent Activity</h3>
              </div>
              <div className="p-0">
                {activity.length > 0 ? (
                  <div className="divide-y divide-slate-100 max-h-[400px] overflow-y-auto">
                    {activity.map((log: any) => (
                      <div key={log.id} className="p-4 text-sm hover:bg-slate-50">
                        <p className="text-slate-900">
                          <span className="font-semibold">{log.user.name}</span> {log.details.toLowerCase()}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">{new Date(log.createdAt).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-slate-500 text-sm">
                    No activity recorded yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        {activeTab === 'tasks' && (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mt-2">
            {project.tasks && project.tasks.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {project.tasks.map((task: any) => (
                  <div key={task.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5">
                        {task.status === 'COMPLETED' ? (
                          <div className="h-5 w-5 rounded-full border-2 border-green-500 flex items-center justify-center bg-green-50">
                            <div className="h-2.5 w-2.5 bg-green-500 rounded-full" />
                          </div>
                        ) : task.status === 'IN_PROGRESS' ? (
                          <div className="h-5 w-5 rounded-full border-2 border-blue-500 flex items-center justify-center bg-blue-50">
                            <div className="h-2.5 w-2.5 bg-blue-500 rounded-full" />
                          </div>
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-slate-300" />
                        )}
                      </div>
                      <div>
                        <h4 className={cn("text-sm font-medium", task.status === 'COMPLETED' ? 'text-slate-400 line-through' : 'text-slate-900')}>
                          {task.title}
                        </h4>
                        <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                          <span className={cn(
                            "font-semibold px-1.5 py-0.5 rounded",
                            task.priority === 'HIGH' ? 'bg-red-50 text-red-600' : 
                            task.priority === 'MEDIUM' ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'
                          )}>
                            {task.priority}
                          </span>
                          {task.assignee && (
                            <span className="flex items-center gap-1">
                              <div className="h-4 w-4 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-[8px] font-bold">
                                {task.assignee.name.charAt(0).toUpperCase()}
                              </div>
                              {task.assignee.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setActiveTab('board')}>
                      View on Board
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-500">
                <p className="text-base font-medium text-slate-900">No tasks found</p>
                <p className="text-sm mt-1 mb-4">Get started by adding some tasks to this project.</p>
                <Button onClick={() => setActiveTab('board')}>Go to Task Board</Button>
              </div>
            )}
          </div>
        )}
        {activeTab === 'team' && (
          <div className="space-y-4 mt-2">
            {user?.id === project.createdBy && (
              <div className="flex justify-end">
                <Button onClick={() => setIsAddMemberOpen(true)} size="sm">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Member
                </Button>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {project.members?.map((m: any) => (
                <div key={m.userId} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-lg">
                    {m.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">{m.user.name}</h4>
                    <p className="text-xs text-slate-500">{m.user.email}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {activeTab === 'board' && (
          <TaskBoard projectId={project.id} members={project.members} projectCreatorId={project.createdBy} />
        )}
      </div>

      {/* Add Member Modal */}
      {isAddMemberOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-900">Add Team Member</h3>
            </div>
            
            {usersLoading ? (
              <div className="text-center py-4 text-slate-500">Loading users...</div>
            ) : availableUsers.length === 0 ? (
              <div className="text-center py-4 text-slate-500">No users available to add.</div>
            ) : (
              <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                {availableUsers.map((u: any) => (
                  <div key={u.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-colors">
                    <div>
                      <p className="font-medium text-slate-900 text-sm">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => handleAddMember(u.id)}
                      disabled={addMemberMutation.isPending}
                    >
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setIsAddMemberOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Edit Project</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Project Name</label>
                <input 
                  type="text" 
                  className="flex h-10 w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-sm ring-offset-background transition-all hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
                  value={editForm.name}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Description</label>
                <textarea 
                  className="flex min-h-[100px] w-full rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-sm ring-offset-background transition-all hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
                  value={editForm.description}
                  onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4 text-red-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Delete Project</h3>
            <p className="text-sm text-slate-500 mb-6">
              Are you sure you want to delete <span className="font-semibold text-slate-700">{project.name}</span>? 
              This action is permanent and cannot be undone. All tasks and associated data will be permanently lost.
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDeleteConfirm} disabled={deleteMutation.isPending}>
                {deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete Project'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectDetail;
