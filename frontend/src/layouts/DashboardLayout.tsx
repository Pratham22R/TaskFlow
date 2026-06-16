import { Outlet, NavLink } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardService } from '../services/dashboard.service';
import { useAuth } from '../store/AuthContext';
import { socketService } from '../lib/socket';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Users,
  Bell,
  Menu,
  ChevronLeft
} from 'lucide-react';
import { cn } from '../utils/cn';

const DashboardLayout = () => {
  const { user } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) return;
    
    const socket = socketService.connect();
    
    socket.on('project_updated', (data: { projectId: string }) => {
      console.log('Real-time update received for project:', data.projectId);
      queryClient.invalidateQueries({ queryKey: ['project', data.projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['project-activity', data.projectId] });
      queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
    });

    return () => {
      socket.off('project_updated');
      socketService.disconnect();
    };
  }, [user, queryClient]);

  const { data: dashboardData } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardService.getStats,
    refetchInterval: 30000 // refresh every 30 seconds
  });

  const recentActivity = dashboardData?.recentActivity || [];

  useEffect(() => {
    const checkUnread = () => {
      if (recentActivity.length > 0) {
        const latestActivityDate = new Date(recentActivity[0].createdAt).getTime();
        const lastSeen = localStorage.getItem('lastSeenActivityDate');
        if (!lastSeen || latestActivityDate > parseInt(lastSeen, 10)) {
          setHasUnread(true);
        } else {
          setHasUnread(false);
        }
      } else {
        setHasUnread(false);
      }
    };

    checkUnread();
    
    window.addEventListener('notifications_read', checkUnread);
    return () => window.removeEventListener('notifications_read', checkUnread);
  }, [recentActivity]);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/projects', icon: FolderKanban },
    { name: 'My Tasks', href: '/tasks', icon: CheckSquare },
    { name: 'Team', href: '/team', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Premium Frosted Glass */}
      <aside 
        className={cn(
          "fixed inset-y-0 left-0 bg-white/80 backdrop-blur-xl border-r border-slate-200/60 flex flex-col z-20 shadow-sm transition-all duration-300",
          isSidebarCollapsed ? "w-20" : "w-64"
        )}
      >
        <div className={cn("h-16 flex items-center px-4 border-b border-slate-200/60", isSidebarCollapsed ? "justify-center" : "justify-between")}>
          {!isSidebarCollapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="bg-blue-600 p-1.5 rounded-lg shadow-sm shadow-blue-600/20 shrink-0">
                <LayoutDashboard className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 whitespace-nowrap">
                Team Task
              </span>
            </div>
          )}
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {isSidebarCollapsed ? <Menu className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
          </button>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto overflow-x-hidden">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                  isActive 
                    ? "text-blue-700 bg-blue-50/80 shadow-sm ring-1 ring-blue-100" 
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 inset-y-0 w-1 bg-blue-600 rounded-r-md"></span>
                  )}
                  <item.icon className={cn(
                    "h-5 w-5 transition-colors shrink-0", 
                    isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600",
                    isSidebarCollapsed && "mx-auto"
                  )} />
                  {!isSidebarCollapsed && <span className="truncate">{item.name}</span>}
                </>
              )}
            </NavLink>
          ))}
          
          {/* Notifications Button in Sidebar */}
          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden",
                isActive 
                  ? "text-blue-700 bg-blue-50/80 shadow-sm ring-1 ring-blue-100" 
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )
            }
            title="Notifications"
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 inset-y-0 w-1 bg-blue-600 rounded-r-md"></span>
                )}
                <div className={cn("relative flex items-center justify-center shrink-0", isSidebarCollapsed && "mx-auto")}>
                  <Bell className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
                  )} />
                  {hasUnread && (
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                  )}
                </div>
                {!isSidebarCollapsed && <span className="truncate">Notifications</span>}
              </>
            )}
          </NavLink>
        </nav>

        <div className="p-4 border-t border-slate-200/60">
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2 rounded-xl transition-colors w-full",
                isActive ? "bg-slate-100" : "hover:bg-slate-100",
                isSidebarCollapsed && "justify-center px-0"
              )
            }
            title={user?.name}
          >
            <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shadow-sm ring-2 ring-white">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {!isSidebarCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-slate-900 truncate">{user?.name}</span>
                <span className="text-xs text-slate-500 truncate capitalize">{user?.role.toLowerCase()}</span>
              </div>
            )}
          </NavLink>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 flex flex-col min-h-screen transition-all duration-300",
        isSidebarCollapsed ? "ml-20" : "ml-64"
      )}>
        {/* Page Content */}
        <div className="flex-1 p-8 overflow-x-hidden pt-12">
          <div className="max-w-7xl mx-auto h-full">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
