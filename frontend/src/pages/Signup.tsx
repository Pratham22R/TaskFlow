import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authService } from '../services/auth.service';
import { useAuth } from '../store/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { LayoutDashboard, CheckCircle2 } from 'lucide-react';

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const signupMutation = useMutation({
    mutationFn: authService.signup,
    onSuccess: (data) => {
      login(data.data.user, data.data.token);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Signup failed');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    signupMutation.mutate({
      name: formData.name,
      email: formData.email,
      password: formData.password,
    });
  };

  return (
    <div className="flex min-h-screen bg-slate-50 flex-row-reverse">
      {/* Right Side (DOM First) - Form */}
      <div className="flex w-full flex-col justify-center px-4 sm:px-6 lg:flex-none lg:w-1/2 lg:px-20 xl:px-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-full max-w-sm lg:w-96 py-12"
        >
          <div className="flex items-center gap-2 mb-8">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-600/20">
              <LayoutDashboard className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600">
              Team Task Manager
            </span>
          </div>

          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">Get started</h2>
            <p className="mt-2 text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-500 transition-colors">
                Sign in to your account
              </Link>
            </p>
          </div>

          <div className="mt-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-slate-700">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  required
                  className="bg-white/50 focus:bg-white transition-colors py-6 text-base"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  className="bg-white/50 focus:bg-white transition-colors py-6 text-base"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-700">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  className="bg-white/50 focus:bg-white transition-colors py-6 text-base"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-slate-700">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  className="bg-white/50 focus:bg-white transition-colors py-6 text-base"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full py-6 text-base shadow-lg shadow-blue-600/20 hover:shadow-blue-600/30 transition-all active:scale-[0.98] mt-4"
                disabled={signupMutation.isPending}
              >
                {signupMutation.isPending ? 'Creating account...' : 'Create account'}
              </Button>
            </form>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Premium Gradient / Image */}
      <div className="relative hidden w-0 flex-1 lg:block overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tl from-indigo-600 via-blue-600 to-cyan-500" />
        
        {/* Subtle decorative mesh/circles */}
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-cyan-400/30 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-400/30 rounded-full blur-3xl" />

        <div className="relative flex h-full flex-col items-center justify-center p-12 text-center text-white">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="max-w-md space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium">
              <span className="flex h-2 w-2 rounded-full bg-yellow-400 animate-pulse"></span>
              Fast & Secure Setup
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl text-balance">
              Empower your team workflow.
            </h1>
            <p className="text-lg text-blue-100 text-balance">
              Join today to unlock premium features and start organizing your projects the right way.
            </p>

            <div className="grid grid-cols-2 gap-4 text-left pt-8">
              {[
                'Unlimited Projects',
                'Advanced Permissions',
                'Team Collaboration',
                'Priority Support'
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-2 text-sm font-medium text-blue-50">
                  <CheckCircle2 className="h-5 w-5 text-cyan-300" />
                  {feature}
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
