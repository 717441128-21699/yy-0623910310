import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquareWarning,
  FileBarChart,
  Bell,
  User,
  Radio,
  Clock,
} from 'lucide-react';
import { cn } from '@/utils/format';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { to: '/', label: '监控首页', icon: LayoutDashboard },
  { to: '/review', label: '复盘记录', icon: FileBarChart },
];

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const currentTime = new Date().toLocaleString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-slate-900/50 to-transparent rounded-full" />
      </div>

      <header className="relative z-10 border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-xl">
        <div className="max-w-[1600px] mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <Radio className="w-5 h-5 text-white" />
                  </div>
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-900 animate-pulse" />
                </div>
                <div>
                  <h1 className="text-base font-bold text-white">舆情值班台</h1>
                  <p className="text-[10px] text-slate-500">GAME COMMUNITY MONITOR</p>
                </div>
              </div>

              <nav className="flex items-center gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    (item.to === '/' && location.pathname === '/') ||
                    (item.to !== '/' && location.pathname.startsWith(item.to));
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={cn(
                        'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all',
                        isActive
                          ? 'bg-blue-500/15 text-blue-400'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                      )}
                    >
                      <Icon className="w-4.5 h-4.5" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-slate-700/50">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-mono text-slate-300">{currentTime}</span>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-emerald-400">实时监控中</span>
              </div>

              <button className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
              </button>

              <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-slate-200">张运营</p>
                  <p className="text-[10px] text-slate-500">早班值岗</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-0 max-w-[1600px] mx-auto px-6 py-6">
        {children}
      </main>
    </div>
  );
};
