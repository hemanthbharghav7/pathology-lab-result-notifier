import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Activity,
  Bell,
  Search,
  ChevronRight,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  LogOut,
  RefreshCw,
  Sparkles,
  CheckCircle,
  Menu
} from 'lucide-react';

const TAB_BREADCRUMBS = {
  'submit': { section: 'Laboratory Portals', title: 'Submit Requisition Report', subtitle: 'Specimen Intake & Automata Verification' },
  'user-dashboard': { section: 'Clinical Dashboards', title: 'User / Patient Dashboard', subtitle: 'Live Pipeline & Lifecycle Monitoring' },
  'handler-dashboard': { section: 'Specialist Workspace', title: 'Pathologist Duty Workspace', subtitle: 'Workload & Diagnostic Sign-off' },
  'routing-dashboard': { section: 'System Administration', title: 'Routing Table & Dispatch Engine', subtitle: 'Algorithmic Distribution Rules' },
  'analytics': { section: 'Executive Insights', title: 'Real-Time Laboratory Analytics', subtitle: 'Database Volume & SLA Adherence' },
  'dfa-simulator': { section: 'Formal Automata Lab', title: 'DFA State Machine Simulator', subtitle: 'M = (Q, Σ, δ, q0, F) Tape Execution' },
  'dispatch-simulator': { section: 'Academic Algorithms', title: 'Classification & Routing Playground', subtitle: 'Precedence & Exceptional Fallback Lab' },
  'test-suite': { section: 'Academic Verification', title: 'Automated Test Suite (22 Tests)', subtitle: 'Automata, Precedence & Dispatch Verification' },
  'track': { section: 'Public Portal', title: 'Specimen Lifecycle Tracker', subtitle: 'Stage-by-Stage Requisition History' }
};

export default function Navbar({ activeTab, onToggleSidebar }) {
  const { user, handler, quickSwitchRole, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const breadcrumb = TAB_BREADCRUMBS[activeTab] || {
    section: 'Laboratory Portal',
    title: 'Pathology Management System',
    subtitle: 'Diagnostic Information Platform'
  };

  const notifications = [
    { id: 1, title: 'Critical Alert', desc: 'Thrombocytopenia specimen PLR-HEM-Z1-1001-C assigned to Dr. Sharma', time: '10m ago', urgent: true },
    { id: 2, title: 'Escalation Event', desc: 'Operating Room Biopsy escalated to Chief Surgical Pathologist', time: '42m ago', urgent: true },
    { id: 3, title: 'Queue Reassignment', desc: 'Waiting queue batch completed: 3 specimens assigned', time: '1h ago', urgent: false }
  ];

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200/90 shadow-sm h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      
      {/* Left: Mobile Toggle & Page Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl focus:outline-none transition-colors"
          title="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Breadcrumb Display */}
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            <span className="hover:text-teal-600 transition-colors cursor-pointer">{breadcrumb.section}</span>
            <ChevronRight className="w-3 h-3 text-slate-300" />
            <span className="text-teal-600 font-bold truncate">{breadcrumb.title}</span>
          </div>
          <div className="hidden sm:block text-xs text-slate-500 font-medium truncate">
            {breadcrumb.subtitle}
          </div>
        </div>
      </div>

      {/* Right Controls: Role Switcher, Notification Bell & User Profile */}
      <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
        
        {/* Quick Demo Switcher Pill */}
        <div className="hidden md:flex items-center bg-slate-100/90 p-1 rounded-xl border border-slate-200/80 shadow-inner">
          <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-500" />
            Role:
          </span>
          <button
            onClick={() => quickSwitchRole('admin')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              user?.role === 'admin'
                ? 'bg-navy-900 text-white shadow-sm ring-1 ring-slate-900'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Admin
          </button>
          <button
            onClick={() => quickSwitchRole('handler')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              user?.role === 'handler'
                ? 'bg-teal-600 text-white shadow-sm ring-1 ring-teal-600'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Handler
          </button>
          <button
            onClick={() => quickSwitchRole('reporter')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              user?.role === 'reporter'
                ? 'bg-blue-600 text-white shadow-sm ring-1 ring-blue-600'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
            }`}
          >
            Reporter
          </button>
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            title="System Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white animate-pulse"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-50 text-xs space-y-2 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-slate-900">
                <span>Clinical Priority Notifications</span>
                <span className="text-[10px] text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full font-semibold">
                  3 New
                </span>
              </div>
              <div className="space-y-1.5">
                {notifications.map(n => (
                  <div key={n.id} className={`p-2.5 rounded-xl border ${n.urgent ? 'bg-rose-50/50 border-rose-200' : 'bg-slate-50 border-slate-200'}`}>
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span className={n.urgent ? 'text-rose-700' : 'text-slate-800'}>{n.title}</span>
                      <span className="text-[10px] text-slate-400 font-normal">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Pill */}
        {user ? (
          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-slate-900 leading-tight">{user.name}</div>
              <div className="text-[10px] text-teal-600 font-semibold uppercase tracking-wider">
                {user.role} {handler ? `• ${handler.specializations?.join('/')}` : ''}
              </div>
            </div>

            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-navy-900 to-slate-700 text-white flex items-center justify-center font-bold text-xs shadow-sm ring-2 ring-slate-100">
              {user.role === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-amber-400" />
              ) : user.role === 'handler' ? (
                <Stethoscope className="w-4 h-4 text-teal-300" />
              ) : (
                <UserCheck className="w-4 h-4 text-blue-300" />
              )}
            </div>

            <button
              onClick={logout}
              title="Sign out of current account"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : null}

      </div>

    </header>
  );
}
