import { useAuth } from '../store/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Mail, User as UserIcon, Shield, Calendar, LogOut } from 'lucide-react';

const Profile = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account settings and preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1">
          <CardContent className="p-6 flex flex-col items-center text-center">
            <div className="h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center text-3xl font-bold text-blue-700 mb-4 border-4 border-white shadow-md">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-slate-900">{user.name}</h2>
            <p className="text-sm font-medium text-blue-600 uppercase tracking-wide bg-blue-50 px-3 py-1 rounded-full mt-2 inline-block">
              {user.role}
            </p>
            
            <Button variant="outline" className="w-full mt-8 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={logout}>
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader className="border-b border-slate-100 bg-slate-50/50">
            <CardTitle className="text-lg">Account Details</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                <UserIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Full Name</p>
                <p className="text-base font-medium text-slate-900 mt-0.5">{user.name}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Email Address</p>
                <p className="text-base font-medium text-slate-900 mt-0.5">{user.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-500">Role & Permissions</p>
                <p className="text-base font-medium text-slate-900 mt-0.5">{user.role}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {user.role === 'ADMIN' ? 'Full access to workspace settings.' : 'Standard project access.'}
                </p>
              </div>
            </div>

            {user.createdAt && (
              <div className="flex items-start gap-4">
                <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">Member Since</p>
                  <p className="text-base font-medium text-slate-900 mt-0.5">
                    {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
