import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService, type TaskStatus } from '../services/task.service';
import { CheckCircle2, Circle, Clock, FolderKanban, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../utils/cn';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';

const Tasks = () => {
  const queryClient = useQueryClient();
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['my-tasks'],
    queryFn: taskService.getMyTasks,
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string, status: TaskStatus }) => taskService.updateTask(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
      toast.success('Task status updated');
    },
    onError: () => {
      toast.error('Failed to update task status');
    }
  });

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'IN_PROGRESS': return <Clock className="h-5 w-5 text-blue-500" />;
      default: return <Circle className="h-5 w-5 text-slate-300" />;
    }
  };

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
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of all tasks assigned to you across projects.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {tasks.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {tasks.map(task => (
              <div key={task.id} className="group flex flex-col transition-colors hover:bg-slate-50">
                <div 
                  className="p-4 flex items-center gap-4 cursor-pointer"
                  onClick={() => setExpandedTaskId(expandedTaskId === task.id ? null : task.id)}
                >
                  <div className="mt-0.5 shrink-0">
                    {getStatusIcon(task.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className={cn("text-sm font-medium", task.status === 'COMPLETED' ? 'text-slate-400 line-through' : 'text-slate-900')}>
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      {task.project && (
                        <span className="flex items-center text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded">
                          <FolderKanban className="mr-1 h-3 w-3" />
                          {task.project.name}
                        </span>
                      )}
                      <span className={cn(
                        "font-semibold px-1.5 py-0.5 rounded",
                        task.priority === 'HIGH' ? 'bg-red-50 text-red-600' : 
                        task.priority === 'MEDIUM' ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'
                      )}>
                        {task.priority}
                      </span>
                      {task.dueDate && (
                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      className="text-xs font-medium rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-700 outline-none focus:ring-2 focus:ring-blue-500/30"
                      value={task.status}
                      onChange={(e) => updateStatusMutation.mutate({ id: task.id, status: e.target.value as TaskStatus })}
                      disabled={updateStatusMutation.isPending}
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                    </select>
                    {expandedTaskId === task.id ? (
                      <ChevronUp className="h-5 w-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                </div>

                <AnimatePresence>
                  {expandedTaskId === task.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-12 pb-4 pt-2 border-t border-slate-100 bg-slate-50/50">
                        <h5 className="text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">Description</h5>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap">
                          {task.description || <span className="italic text-slate-400">No description provided.</span>}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-slate-500 flex flex-col items-center">
            <CheckCircle2 className="h-12 w-12 text-slate-300 mb-3" />
            <p className="text-base font-medium text-slate-900">You're all caught up!</p>
            <p className="text-sm">No tasks assigned to you right now.</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default Tasks;
