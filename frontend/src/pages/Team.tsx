import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { teamService } from '../services/team.service';
import { Card, CardContent } from '../components/ui/card';
import { Mail, Users, UserPlus, X, Briefcase, CheckCircle2, Clock } from 'lucide-react';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';

const Team = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: teamService.getAllUsers
  });

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team Directory</h1>
          <p className="text-sm text-slate-500 mt-1">Browse members across your workspace.</p>
        </div>
        <div className="w-full md:w-72 relative">
          <Input 
            placeholder="Search team members..." 
            className="pl-9 bg-white"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <UserPlus className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredUsers.map((user) => (
          <Card 
            key={user.id} 
            className="hover:shadow-md transition-shadow cursor-pointer hover:border-blue-200"
            onClick={() => setSelectedUserId(user.id)}
          >
            <CardContent className="p-6 text-center">
              <div className="mx-auto h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center text-xl font-bold text-blue-700 mb-4 border-4 border-white shadow-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <h3 className="font-semibold text-slate-900">{user.name}</h3>
              <p className="text-xs text-blue-600 font-medium mt-1 uppercase tracking-wide bg-blue-50 inline-block px-2 py-0.5 rounded-full">
                {user.role}
              </p>
              
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-center text-sm text-slate-500">
                <Mail className="mr-2 h-4 w-4" />
                <span className="truncate">{user.email}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {filteredUsers.length === 0 && (
          <div className="col-span-full py-12 text-center">
            <Users className="mx-auto h-12 w-12 text-slate-300 mb-3" />
            <h3 className="text-lg font-medium text-slate-900">No members found</h3>
            <p className="text-slate-500">Try adjusting your search criteria.</p>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUserId && (
        <UserDetailsModal userId={selectedUserId} onClose={() => setSelectedUserId(null)} />
      )}
    </div>
  );
};

const UserDetailsModal = ({ userId, onClose }: { userId: string, onClose: () => void }) => {
  const { data, isLoading } = useQuery({
    queryKey: ['user-details', userId],
    queryFn: () => teamService.getUserDetails(userId)
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4" onClick={onClose}>
      <Card 
        className="w-full max-w-lg shadow-2xl animate-in fade-in zoom-in-95 duration-200 bg-white border-0 overflow-hidden" 
        onClick={(e) => e.stopPropagation()}
      >
        {isLoading ? (
          <div className="p-12 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          </div>
        ) : data ? (
          <>
            <div className="bg-slate-50 border-b border-slate-100 p-6 flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center text-2xl font-bold text-blue-700 border-4 border-white shadow-sm">
                  {data.user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{data.user.name}</h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                      {data.user.role}
                    </p>
                    <p className="text-sm text-slate-500 flex items-center gap-1">
                      <Mail className="h-3.5 w-3.5" />
                      {data.user.email}
                    </p>
                  </div>
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:bg-slate-200 hover:text-slate-600 rounded-full" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50/50 border border-green-100 rounded-xl p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{data.stats.completedTasks}</p>
                    <p className="text-xs font-medium text-green-700">Completed Tasks</p>
                  </div>
                </div>
                <div className="bg-orange-50/50 border border-orange-100 rounded-xl p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-900">{data.stats.activeTasks}</p>
                    <p className="text-xs font-medium text-orange-700">Ongoing Tasks</p>
                  </div>
                </div>
              </div>

              {/* Projects */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-slate-400" />
                  Projects ({data.projects.length})
                </h3>
                {data.projects.length > 0 ? (
                  <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2">
                    {data.projects.map((project: any) => (
                      <div key={project.id} className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                        <p className="font-semibold text-slate-800 text-sm">{project.name}</p>
                        {project.description && (
                          <p className="text-xs text-slate-500 mt-0.5 truncate">{project.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 italic bg-slate-50 border border-slate-100 rounded-lg p-4 text-center">
                    Not assigned to any projects yet.
                  </p>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center text-red-500">Failed to load user details.</div>
        )}
      </Card>
    </div>
  );
};

export default Team;
