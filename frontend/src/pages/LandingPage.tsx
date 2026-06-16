import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useAuth } from '../store/AuthContext';
import { Button } from '../components/ui/button';
import { 
  ArrowRight, LayoutDashboard, Zap, Users, CheckCircle2, 
  XCircle, Bell, MessageSquare, Lock, Blocks, 
  Briefcase, GraduationCap, Code, Rocket, Megaphone, LineChart, 
  Check, Columns
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  // Statistics counters
  const [tasks, setTasks] = useState(0);
  const [teams, setTeams] = useState(0);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTasks(prev => (prev < 10000 ? prev + 123 : 10000));
      setTeams(prev => (prev < 1000 ? prev + 14 : 1000));
      setUptime(prev => (prev < 99.9 ? +(prev + 1.1).toFixed(1) : 99.9));
    }, 20);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] text-white font-sans selection:bg-blue-500/30 overflow-hidden relative">
      
      {/* Global Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] rounded-full bg-blue-600/20 blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute top-[30%] right-[-10%] w-[30vw] h-[30vw] rounded-full bg-indigo-600/10 blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="absolute bottom-[-10%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-blue-900/20 blur-[150px] pointer-events-none mix-blend-screen" />

      {/* ----------------- NAVBAR ----------------- */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-[#020617]/50 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <LayoutDashboard className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Team Task Manager</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Button onClick={() => navigate('/dashboard')} className="rounded-full px-5 h-9 bg-white text-black hover:bg-gray-200 font-medium transition-all text-sm">
                Go to Dashboard
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors hidden sm:block">Log in</Link>
                <Button onClick={() => navigate('/signup')} className="rounded-full px-5 h-9 bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] border border-blue-500 transition-all text-sm">
                  Start for Free
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ----------------- 1. HERO SECTION ----------------- */}
      <section className="relative pt-40 pb-20 px-6 flex flex-col items-center text-center z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="max-w-5xl flex flex-col items-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-10 backdrop-blur-sm shadow-[0_0_20px_rgba(59,130,246,0.1)]">
            <span>✨</span> Introducing Team Task Manager
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tighter mb-8 leading-[1.05] text-transparent bg-clip-text bg-gradient-to-b from-white via-white to-gray-500">
            Work together.<br />
            Stay aligned.<br />
            Ship faster.
          </h1>
          
          <div className="text-lg md:text-2xl text-gray-400 mb-12 max-w-3xl mx-auto font-normal leading-relaxed">
            A modern task management platform built for teams that need one simple space to organize work, collaborate effortlessly, and stay updated in real time.
          </div>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            <Button onClick={() => navigate(user ? '/dashboard' : '/signup')} size="lg" className="rounded-full px-8 py-7 text-lg bg-white text-black hover:bg-gray-100 shadow-[0_0_40px_rgba(255,255,255,0.15)] transition-all w-full sm:w-auto font-medium border-0">
              {user ? 'Open Workspace' : 'Get Started Free'}
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-8 py-7 text-lg border-white/10 text-white bg-white/5 hover:bg-white/10 hover:text-white w-full sm:w-auto transition-all backdrop-blur-sm font-medium">
              Explore Workspace
              <ArrowRight className="ml-2 h-5 w-5 text-gray-400" />
            </Button>
          </div>
        </motion.div>

      </section>

      {/* ----------------- 2. STORYTELLING SECTION ----------------- */}
      <section className="py-40 px-6 relative z-10 bg-[#020617]">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-16"
          >
            Every team starts the same way.
          </motion.h2>

          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ staggerChildren: 0.2 }}
            className="text-2xl md:text-4xl font-medium text-gray-500 leading-tight space-y-8"
          >
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              Tasks get <span className="text-white">lost</span> in endless threads.
            </motion.p>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              Conversations become <span className="text-white">scattered</span> across apps.
            </motion.p>
            <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              Emails pile up. Nobody knows who <span className="text-white">owns</span> what.
            </motion.p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mt-32"
          >
            <h3 className="text-3xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500 mb-8">
              That's why we built Team Task Manager.
            </h3>
            <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Not another complicated project management platform.<br/><br/>
              Just one <span className="text-white">simple workspace</span> where teams can organize tasks, collaborate, and stay connected.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ----------------- 3. PROBLEM VS SOLUTION ----------------- */}
      <section className="py-24 px-6 relative z-10 bg-[#020617]">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* The Problem */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-red-950/10 border border-red-900/30 rounded-[2rem] p-10 md:p-14 backdrop-blur-md hover:bg-red-950/20 transition-all"
            >
              <h3 className="text-2xl font-bold text-red-400 mb-8">The Old Way</h3>
              <ul className="space-y-6">
                {[
                  "Lost tasks & dropped balls",
                  "Endless status meetings",
                  "Scattered information",
                  "Multiple communication tools",
                  "Zero visibility into progress",
                  "Isolated team silos"
                ].map((item, i) => (
                  <li key={i} className="flex items-center text-lg text-gray-300">
                    <XCircle className="h-6 w-6 text-red-500 mr-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* The Solution */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-blue-900/10 border border-blue-500/30 rounded-[2rem] p-10 md:p-14 backdrop-blur-md hover:bg-blue-900/20 shadow-[0_0_50px_rgba(59,130,246,0.1)] transition-all relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 blur-[80px] rounded-full" />
              <h3 className="text-2xl font-bold text-blue-400 mb-8 relative z-10">With Team Task Manager</h3>
              <ul className="space-y-6 relative z-10">
                {[
                  "Visual Kanban boards",
                  "Real-time updates without refreshing",
                  "Instant notifications on changes",
                  "Clear ownership and assignment",
                  "Seamless team collaboration",
                  "100% transparent workflows"
                ].map((item, i) => (
                  <li key={i} className="flex items-center text-lg text-white font-medium">
                    <CheckCircle2 className="h-6 w-6 text-blue-500 mr-4 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ----------------- 4. FEATURE SHOWCASE (Alternating) ----------------- */}
      <section className="py-32 px-6 relative z-10 space-y-40 bg-[#020617]">
        
        {/* Feature 1: Kanban */}
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6">
              <Columns className="h-6 w-6 text-blue-400" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">Visualize Work with Kanban Boards.</h2>
            <p className="text-xl text-gray-400 leading-relaxed">
              Instantly see where every task stands. Drag and drop cards across customizable columns to keep projects moving forward. Everyone knows exactly what's to do, doing, and done.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full" />
            <div className="relative bg-[#0f172a] border border-white/10 rounded-2xl p-6 shadow-2xl flex gap-4">
              {['TODO', 'IN PROGRESS', 'DONE'].map((col, i) => (
                <div key={col} className="flex-1 bg-[#020617] rounded-xl border border-white/5 p-4 flex flex-col gap-3">
                  <div className="text-xs font-bold text-gray-500 mb-2">{col}</div>
                  <div className={`h-24 rounded-lg border border-white/5 bg-white/[0.02] p-3 flex flex-col justify-between ${i === 1 ? 'ring-1 ring-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.2)] scale-105 transform -translate-y-2' : ''}`}>
                    <div className="h-2 w-3/4 bg-gray-600 rounded" />
                    <div className="h-2 w-1/2 bg-gray-700 rounded" />
                    <div className="flex justify-between mt-auto">
                      <div className="h-4 w-12 bg-blue-500/20 rounded text-[8px] text-blue-400 flex items-center justify-center">Design</div>
                      <div className="h-5 w-5 rounded-full bg-gray-600 border border-[#0f172a]" />
                    </div>
                  </div>
                  {i === 0 && <div className="h-24 rounded-lg border border-white/5 bg-white/[0.02]" />}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Feature 2: Real-time */}
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="order-2 lg:order-1 relative">
            <div className="absolute inset-0 bg-purple-500/20 blur-[100px] rounded-full" />
            <div className="relative h-[400px] bg-[#0f172a] border border-white/10 rounded-2xl p-6 shadow-2xl flex flex-col items-center justify-center overflow-hidden">
               {/* Animated mock notifications */}
               <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} className="w-full max-w-sm bg-[#020617] border border-white/10 rounded-xl p-4 shadow-xl mb-4 flex items-center gap-4 z-20">
                 <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center"><Check className="h-5 w-5 text-green-500" /></div>
                 <div><p className="text-sm text-white font-medium">Alex completed <span className="text-gray-400">Homepage Redesign</span></p><p className="text-xs text-gray-500">Just now</p></div>
               </motion.div>
               <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }} className="w-full max-w-sm bg-[#020617] border border-white/10 rounded-xl p-4 shadow-xl flex items-center gap-4 z-10 opacity-70 transform scale-95">
                 <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center"><MessageSquare className="h-5 w-5 text-blue-500" /></div>
                 <div><p className="text-sm text-white font-medium">Sarah commented on <span className="text-gray-400">API Docs</span></p><p className="text-xs text-gray-500">2m ago</p></div>
               </motion.div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="order-1 lg:order-2">
            <div className="h-12 w-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-6">
              <Zap className="h-6 w-6 text-purple-400" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">Real-Time Collaboration.</h2>
            <p className="text-xl text-gray-400 leading-relaxed">
              Whenever someone creates, updates, or completes a task, every team member sees changes instantly. No manual refreshing required. Experience a workspace that feels alive.
            </p>
          </motion.div>
        </div>

        {/* Feature 3: Team Collboration */}
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-6">
              <Users className="h-6 w-6 text-indigo-400" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6">Seamless Team Ownership.</h2>
            <p className="text-xl text-gray-400 leading-relaxed">
              Assign tasks, establish clear ownership, and share progress across the entire workspace. See who is working on what with beautiful avatar clusters and granular activity logs.
            </p>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="relative">
            <div className="absolute inset-0 bg-indigo-500/20 blur-[100px] rounded-full" />
            <div className="relative bg-[#0f172a] border border-white/10 rounded-2xl p-8 shadow-2xl flex flex-col gap-6">
               <div className="flex items-center justify-between border-b border-white/5 pb-4">
                 <div className="flex items-center gap-3">
                   <div className="flex -space-x-3">
                     <div className="h-10 w-10 rounded-full bg-blue-500 border-2 border-[#0f172a] flex items-center justify-center text-xs font-bold text-white">JD</div>
                     <div className="h-10 w-10 rounded-full bg-purple-500 border-2 border-[#0f172a] flex items-center justify-center text-xs font-bold text-white">AS</div>
                     <div className="h-10 w-10 rounded-full bg-green-500 border-2 border-[#0f172a] flex items-center justify-center text-xs font-bold text-white">MK</div>
                   </div>
                   <span className="text-sm text-gray-400 ml-2">8 members</span>
                 </div>
                 <Button size="sm" variant="outline" className="bg-white/5 border-white/10 text-white hover:text-white hover:bg-white/10">Invite</Button>
               </div>
               <div className="bg-[#020617] rounded-xl p-4 border border-white/5 flex items-center justify-between">
                 <div>
                   <p className="text-white font-medium text-sm mb-1">Frontend Migration</p>
                   <p className="text-xs text-gray-500">Assigned to <span className="text-blue-400">Alex</span></p>
                 </div>
                 <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400"><Users className="h-4 w-4" /></div>
               </div>
            </div>
          </motion.div>
        </div>

      </section>

      {/* ----------------- 5. BENTO GRID SECTION ----------------- */}
      <section className="py-32 px-6 relative z-10 bg-[#020617]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-white">Powerful. Fast. Minimal.</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">Everything you expect from a premium workspace, designed to stay out of your way.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 auto-rows-[240px]">
            {/* Bento Box 1: Large */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="md:col-span-2 lg:col-span-2 row-span-2 bg-white/[0.02] border border-white/10 rounded-[2rem] p-8 hover:bg-white/[0.04] transition-all backdrop-blur-sm relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-6 border border-blue-500/20">
                <Zap className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="text-3xl font-bold text-white mb-4">Fast Performance</h3>
              <p className="text-gray-400 text-lg max-w-md">Built on a modern React and Node.js stack. Interactions are instant, transitions are buttery smooth, and data loads instantly.</p>
              
              <div className="absolute bottom-[-20%] right-[-10%] w-[80%] h-[80%] bg-[url('/hero-mockup.png')] bg-cover opacity-20 rounded-tl-3xl border-t border-l border-white/10 transform group-hover:-translate-y-4 group-hover:-translate-x-4 transition-transform duration-500"></div>
            </motion.div>

            {/* Bento Box 2 */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="bg-white/[0.02] border border-white/10 rounded-[2rem] p-8 hover:bg-white/[0.04] transition-all flex flex-col justify-center">
              <Bell className="h-8 w-8 text-indigo-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Instant Notifications</h3>
              <p className="text-gray-400 text-sm">Never miss an update. Get alerted when tasks are assigned or completed.</p>
            </motion.div>

            {/* Bento Box 3 */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="bg-white/[0.02] border border-white/10 rounded-[2rem] p-8 hover:bg-white/[0.04] transition-all flex flex-col justify-center">
              <Lock className="h-8 w-8 text-green-400 mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Secure Authentication</h3>
              <p className="text-gray-400 text-sm">Enterprise-grade security with JWT and role-based access controls.</p>
            </motion.div>

            {/* Bento Box 4: Wide */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} className="md:col-span-2 lg:col-span-2 bg-white/[0.02] border border-white/10 rounded-[2rem] p-8 hover:bg-white/[0.04] transition-all flex items-center justify-between overflow-hidden relative">
              <div className="relative z-10 max-w-sm">
                <LineChart className="h-8 w-8 text-orange-400 mb-4" />
                <h3 className="text-2xl font-bold text-white mb-2">Progress Tracking</h3>
                <p className="text-gray-400">Keep an eye on team velocity and task completion rates with built-in analytics dashboards.</p>
              </div>
              <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-orange-500/10 to-transparent" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ----------------- 6. INDUSTRIES SECTION ----------------- */}
      <section className="py-32 px-6 relative z-10 border-y border-white/5 bg-[#0f172a]/20">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-12">Built for Every Team.</h2>
          
          <div className="flex flex-wrap justify-center gap-4">
            {[
              { icon: Code, name: "Software Teams" },
              { icon: Rocket, name: "Startups" },
              { icon: Megaphone, name: "Marketing" },
              { icon: Blocks, name: "Design" },
              { icon: Briefcase, name: "Operations" },
              { icon: Users, name: "HR Teams" },
              { icon: GraduationCap, name: "Students" },
            ].map((industry, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 px-6 py-4 bg-[#020617] border border-white/10 rounded-full hover:border-blue-500/50 hover:bg-white/5 transition-all cursor-default"
              >
                <industry.icon className="h-5 w-5 text-gray-400" />
                <span className="text-white font-medium">{industry.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------- 8. STATISTICS SECTION ----------------- */}
      <section className="py-24 px-6 relative z-10 bg-[#020617]">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-y border-white/10 py-16">
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-white mb-2">{tasks.toLocaleString()}+</p>
              <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Tasks Managed</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-white mb-2">{teams.toLocaleString()}+</p>
              <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Teams Collaborating</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-white mb-2">{uptime}%</p>
              <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Uptime Guarantee</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 mb-2">&lt; 10ms</p>
              <p className="text-sm text-gray-500 uppercase tracking-wider font-medium">Real-Time Sync</p>
            </div>
          </div>
        </div>
      </section>

      {/* ----------------- 9. FINAL STORYTELLING ----------------- */}
      <section className="py-32 px-6 relative z-10 bg-[#020617]">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-8 leading-tight">
            Work isn't complicated.<br />
            <span className="text-gray-500">But managing it often is.</span>
          </h2>
          <p className="text-xl md:text-3xl text-gray-400 font-light leading-relaxed">
            Team Task Manager brings everything your team needs into one place—<br/><br/>
            so you can spend less time managing work, and <span className="text-white font-medium">more time doing meaningful work.</span>
          </p>
        </motion.div>
      </section>

      {/* ----------------- 10. FINAL CTA ----------------- */}
      <section className="py-40 px-6 relative z-10 overflow-hidden bg-[#020617]">
        <div className="absolute inset-0 bg-blue-600/10 blur-[120px]" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto bg-gradient-to-br from-[#0f172a] to-[#020617] border border-white/10 rounded-[3rem] p-12 md:p-24 text-center relative shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden"
        >
          <div className="absolute inset-0 bg-[url('/hero-mockup.png')] opacity-[0.03] mix-blend-overlay bg-cover bg-center"></div>
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
          
          <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-8 relative z-10 text-white">Bring order to teamwork.</h2>
          <p className="text-xl md:text-2xl text-gray-400 mb-12 max-w-2xl mx-auto relative z-10 leading-relaxed font-light">
            Join teams that are building, planning, and collaborating smarter with Team Task Manager.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <Button onClick={() => navigate(user ? '/dashboard' : '/signup')} size="lg" className="rounded-full px-12 py-8 text-xl bg-white text-black hover:bg-gray-100 shadow-[0_0_40px_rgba(255,255,255,0.2)] transition-all font-medium border-0 w-full sm:w-auto">
              {user ? 'Open Workspace' : 'Start for Free'}
            </Button>
            <Button size="lg" variant="outline" className="rounded-full px-12 py-8 text-xl border-white/20 text-white bg-transparent hover:bg-white/10 hover:text-white w-full sm:w-auto transition-all backdrop-blur-sm font-medium">
              Contact Sales
            </Button>
          </div>
        </motion.div>
      </section>

      {/* ----------------- FOOTER ----------------- */}
      <footer className="py-12 border-t border-white/5 text-center text-gray-600 relative z-10 bg-[#020617]">
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="h-8 w-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg grayscale opacity-80">
            <LayoutDashboard className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-gray-400 tracking-tight text-xl">Team Task Manager</span>
        </div>
        <p>&copy; {new Date().getFullYear()} Team Task Manager Inc. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
