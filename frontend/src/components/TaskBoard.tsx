import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService, type TaskStatus } from '../services/task.service';
import { useAuth } from '../store/AuthContext';
import { Button } from './ui/button';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus, Calendar, Edit, Trash2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { toast } from 'sonner';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';

interface TaskBoardProps {
  projectId: string;
  members?: any[];
  projectCreatorId?: string;
}

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'TODO', label: 'To Do', color: 'border-slate-300' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'border-blue-400' },
  { id: 'COMPLETED', label: 'Completed', color: 'border-green-400' },
];

export const TaskBoard = ({ projectId, members = [], projectCreatorId }: TaskBoardProps) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({ title: '', description: '', status: 'TODO' as TaskStatus, assignedTo: '', priority: 'MEDIUM' as any });
  
  // Local state for optimistic drag and drop updates
  const [localTasks, setLocalTasks] = useState<any[]>([]);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => taskService.getTasksByProject(projectId),
  });

  // Sync local tasks when server tasks change
  useEffect(() => {
    setLocalTasks(tasks);
  }, [tasks]);

  const createMutation = useMutation({
    mutationFn: taskService.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setIsModalOpen(false);
      setNewTask({ title: '', description: '', status: 'TODO', assignedTo: '', priority: 'MEDIUM' });
      toast.success('Task created');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to create task');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: any }) => taskService.updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      setIsModalOpen(false);
      setEditingTaskId(null);
      setNewTask({ title: '', description: '', status: 'TODO', assignedTo: '', priority: 'MEDIUM' });
      toast.success('Task updated');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to update task');
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: TaskStatus }) => taskService.updateTask(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      toast.success('Task status updated');
    },
    onError: () => {
      // Revert optimistic update on failure
      setLocalTasks(tasks);
      toast.error('Failed to update task status');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: taskService.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', projectId] });
      toast.success('Task deleted');
    },
    onError: () => {
      toast.error('Failed to delete task');
    }
  });

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) {
      toast.error('Task title is required');
      return;
    }
    
    if (editingTaskId) {
      updateMutation.mutate({
        id: editingTaskId,
        data: {
          title: newTask.title,
          description: newTask.description,
          assignedTo: newTask.assignedTo || null,
          priority: newTask.priority,
        }
      });
    } else {
      createMutation.mutate({ 
        title: newTask.title, 
        description: newTask.description, 
        status: newTask.status, 
        priority: newTask.priority as any,
        assignedTo: newTask.assignedTo || undefined,
        projectId 
      });
    }
  };

  const handleEditTask = (task: any) => {
    setEditingTaskId(task.id);
    setNewTask({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority || 'MEDIUM',
      assignedTo: task.assignee?.id || ''
    });
    setIsModalOpen(true);
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteMutation.mutate(taskId);
    }
  };

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    // Dropped outside the list
    if (!destination) {
      return;
    }

    // Dropped in same position
    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    const newStatus = destination.droppableId as TaskStatus;

    // Optimistically update UI
    const updatedTasks = localTasks.map(task => {
      if (task.id === draggableId) {
        return { ...task, status: newStatus };
      }
      return task;
    });
    setLocalTasks(updatedTasks);

    // Fire mutation to backend
    if (source.droppableId !== destination.droppableId) {
      updateStatusMutation.mutate({ id: draggableId, status: newStatus });
    }
  };

  if (isLoading) {
    return <div className="py-8 text-center text-slate-500">Loading tasks...</div>;
  }

  return (
    <div className="mt-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-medium text-slate-900">Task Board</h2>
        <Button onClick={() => setIsModalOpen(true)} size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COLUMNS.map((column) => {
            const columnTasks = localTasks.filter((t) => t.status === column.id);

            return (
              <div key={column.id} className="flex flex-col bg-slate-100/50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="font-semibold text-slate-700 flex items-center">
                    <div className={cn('w-3 h-3 rounded-full border-2 mr-2', column.color)} />
                    {column.label}
                    <span className="ml-2 text-xs font-medium text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                      {columnTasks.length}
                    </span>
                  </h3>
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-slate-600" onClick={() => { setNewTask({ ...newTask, status: column.id }); setIsModalOpen(true); }}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>

                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div 
                      {...provided.droppableProps} 
                      ref={provided.innerRef}
                      className={cn(
                        "flex-1 space-y-3 min-h-[150px] transition-colors rounded-lg",
                        snapshot.isDraggingOver ? "bg-slate-200/50" : ""
                      )}
                    >
                      {columnTasks.map((task, index) => {
                        const canDrag = !task.assignee || task.assignee.id === user?.id || user?.id === projectCreatorId;
                        const canEditOrDelete = user?.id === projectCreatorId || task.assignee?.id === user?.id || task.creator?.id === user?.id;
                        
                        return (
                          <Draggable key={task.id} draggableId={task.id} index={index} isDragDisabled={!canDrag}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                // Add slight rotation when dragging for polish
                                transform: snapshot.isDragging 
                                  ? `${provided.draggableProps.style?.transform} rotate(2deg)` 
                                  : provided.draggableProps.style?.transform,
                              }}
                                className={cn(
                                  "transition-shadow rounded-xl group",
                                  snapshot.isDragging ? "shadow-xl ring-2 ring-blue-500/20" : "shadow-sm",
                                  !canDrag && "opacity-90"
                                )}
                              >
                                <Card className={cn("bg-white", canDrag ? "cursor-grab active:cursor-grabbing hover:border-blue-300" : "cursor-not-allowed")}>
                                  <CardContent className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                      <h4 className="font-medium text-slate-900 text-sm leading-tight pr-8">{task.title}</h4>
                                      <div className="flex gap-1 absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {canEditOrDelete && (
                                          <>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-blue-600 bg-white shadow-sm border border-slate-100" onClick={() => handleEditTask(task)}>
                                              <Edit className="h-3 w-3" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-red-600 bg-white shadow-sm border border-slate-100" onClick={() => handleDeleteTask(task.id)}>
                                              <Trash2 className="h-3 w-3" />
                                            </Button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  
                                  {task.description && (
                                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">{task.description}</p>
                                  )}
                                  
                                  <div className="flex items-center justify-between mt-4">
                                    <div className="flex items-center gap-2">
                                      {task.assignee ? (
                                        <div className="h-6 w-6 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-700 border border-white shadow-sm" title={task.assignee.name}>
                                          {task.assignee.name.charAt(0).toUpperCase()}
                                        </div>
                                      ) : (
                                        <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shadow-sm" title="Unassigned">
                                          <span className="text-slate-400 text-[10px]">?</span>
                                        </div>
                                      )}
                                      <span className={cn(
                                        "text-[10px] font-semibold px-1.5 py-0.5 rounded",
                                        task.priority === 'HIGH' ? 'bg-red-50 text-red-600' : 
                                        task.priority === 'MEDIUM' ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'
                                      )}>
                                        {task.priority}
                                      </span>
                                    </div>
                                    
                                    {task.dueDate && (
                                      <div className="flex items-center text-[10px] text-slate-500">
                                        <Calendar className="mr-1 h-3 w-3" />
                                        {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                      </div>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          )}
                        </Draggable>
                        );
                      })}
                      {provided.placeholder}
                      
                      {columnTasks.length === 0 && !snapshot.isDraggingOver && (
                        <div className="h-full min-h-[100px] border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-xs text-slate-400 bg-slate-50/50">
                          Drop tasks here
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Quick Task Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4">
          <Card className="w-full max-w-md shadow-2xl animate-in fade-in zoom-in-95 duration-200 bg-white border-0">
            <form onSubmit={handleSaveTask}>
              <CardHeader className="pb-4">
                <CardTitle className="text-xl">{editingTaskId ? 'Edit Task' : 'Create Task'}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="taskTitle" className="text-sm font-medium text-slate-700">Task Title</Label>
                  <Input
                    id="taskTitle"
                    autoFocus
                    placeholder="What needs to be done?"
                    className="bg-slate-50 border-transparent hover:bg-slate-100 focus-visible:bg-white focus-visible:border-blue-500 focus-visible:ring-4 focus-visible:ring-blue-500/10 shadow-none transition-all rounded-xl"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taskDesc" className="text-sm font-medium text-slate-700">Description</Label>
                  <textarea
                    id="taskDesc"
                    className="flex min-h-[100px] w-full rounded-xl bg-slate-50 px-3 py-2 text-sm border-transparent hover:bg-slate-100 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 shadow-none transition-all resize-none"
                    placeholder="Add more details..."
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignedTo" className="text-sm font-medium text-slate-700">Assignee</Label>
                  <select
                    id="assignedTo"
                    className="flex h-10 w-full rounded-xl bg-slate-50 px-3 py-2 text-sm border-transparent hover:bg-slate-100 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 shadow-none transition-all appearance-none cursor-pointer"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1em 1em', paddingRight: '2.5rem' }}
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                  >
                    <option value="">Unassigned</option>
                    {members.map((m) => (
                      <option key={m.userId} value={m.userId}>{m.user.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority" className="text-sm font-medium text-slate-700">Priority</Label>
                  <select
                    id="priority"
                    className="flex h-10 w-full rounded-xl bg-slate-50 px-3 py-2 text-sm border-transparent hover:bg-slate-100 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/10 shadow-none transition-all appearance-none cursor-pointer"
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundPosition: 'right 0.75rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1em 1em', paddingRight: '2.5rem' }}
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </CardContent>
              <div className="p-6 pt-2 flex justify-end gap-3">
                <Button type="button" variant="ghost" className="rounded-xl hover:bg-slate-100" onClick={() => { setIsModalOpen(false); setEditingTaskId(null); }}>
                  Cancel
                </Button>
                <Button type="submit" className="rounded-xl shadow-md shadow-blue-500/20" disabled={createMutation.isPending || updateMutation.isPending}>
                  {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save Task'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
