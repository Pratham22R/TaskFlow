import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import { Activity, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

const Notifications = () => {
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardService.getStats,
    refetchInterval: 30000 // refresh every 30 seconds
  });

  const recentActivity = dashboardData?.recentActivity || [];

  useEffect(() => {
    if (recentActivity.length > 0) {
      const latestDate = new Date(recentActivity[0].createdAt).getTime();
      localStorage.setItem('lastSeenActivityDate', latestDate.toString());
      window.dispatchEvent(new Event('notifications_read'));
    }
  }, [recentActivity]);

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
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-6 max-w-4xl mx-auto">
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Bell className="h-6 w-6 text-blue-600" />
          Notifications
        </h1>
        <p className="text-sm text-slate-500 mt-1">Live feed of all activity across your projects.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        {recentActivity.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {recentActivity.map((activity: any) => (
              <div key={activity.id} className="p-6 hover:bg-slate-50 transition-colors flex items-start gap-4">
                <div className="mt-1 bg-blue-50 p-2 rounded-full text-blue-600 shrink-0">
                  <Activity className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-base text-slate-900 leading-snug">
                    <span className="font-semibold">{activity.user.name}</span>{' '}
                    {activity.details.toLowerCase()}{' '}
                    <span className="text-slate-500">in project</span>{' '}
                    <span className="font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded ml-1">
                      {activity.task.project.name}
                    </span>
                  </p>
                  <p className="text-sm text-slate-500 mt-2">
                    {new Date(activity.createdAt).toLocaleString(undefined, {
                      weekday: 'long', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-16 text-center text-slate-500 flex flex-col items-center">
            <Bell className="h-12 w-12 text-slate-300 mb-4" />
            <p className="text-lg font-medium text-slate-900">All caught up!</p>
            <p className="text-sm mt-1">There are no new notifications at this time.</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default Notifications;
