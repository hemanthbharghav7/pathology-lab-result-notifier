import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FileText,
  LayoutDashboard,
  Stethoscope,
  GitBranch,
  BarChart3,
  Search,
  Cpu,
  Sliders,
  CheckSquare,
  ShieldAlert,
  Activity,
  Layers,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isHandler = user?.role === 'handler' || isAdmin;

  const coreNavItems = [
    { id: 'submit', label: 'Submit Report', icon: FileText, desc: 'Requisition & live DFA' },
    { id: 'user-dashboard', label: 'User Dashboard', icon: LayoutDashboard, desc: 'Pipeline & timeline' },
    ...(isHandler ? [{ id: 'handler-dashboard', label: 'Handler Workspace', icon: Stethoscope, desc: 'Workload & status' }] : []),
    ...(isAdmin ? [{ id: 'routing-dashboard', label: 'Routing & Dispatch', icon: GitBranch, desc: 'Rules & waiting queue' }] : []),
    { id: 'analytics', label: 'Live Analytics', icon: BarChart3, desc: 'Database metrics' },
    { id: 'track', label: 'Track Report ID', icon: Search, desc: 'Public lookup' },
  ];

  const academicNavItems = [
    { id: 'dfa-simulator', label: 'DFA Automata Simulator', icon: Cpu, badge: 'M=(Q,Σ,δ,q0,F)' },
    { id: 'dispatch-simulator', label: 'Classification & Dispatch', icon: Sliders, badge: '5 Categories' },
    { id: 'test-suite', label: 'Academic Test Suite', icon: CheckSquare, badge: '22 Tests' }
  ];

  function handleNav(id) {
    setActiveTab(id);
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-30 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 z-30 w-72 h-screen bg-[#071328] border-r border-slate-800/80 flex flex-col text-slate-300 transition-transform duration-200 ease-in-out shadow-2xl ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-800/80 flex items-center gap-3 flex-shrink-0 bg-[#061022]">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-teal-900/40 ring-1 ring-teal-400/30">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-base tracking-tight text-white block truncate">
              PathLab Notifier
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-teal-400 block truncate">
              Clinical LIS & Automata
            </span>
          </div>
        </div>

        {/* Scrollable Navigation Body */}
        <div className="flex-1 overflow-y-auto py-5 px-3.5 space-y-6">
          
          {/* Section 1: Laboratory Portals */}
          <div>
            <div className="px-3 mb-2.5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-teal-500" />
                Laboratory Portals
              </span>
            </div>

            <nav className="space-y-1">
              {coreNavItems.map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left group ${
                      active
                        ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-lg shadow-teal-950/50 ring-1 ring-teal-400/40'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg transition-colors ${
                      active ? 'bg-teal-800/80 text-white' : 'bg-slate-800/60 text-teal-400 group-hover:text-white group-hover:bg-slate-700'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="truncate font-bold">{item.label}</div>
                      {item.desc && (
                        <div className={`text-[10px] font-normal truncate mt-0.5 ${active ? 'text-teal-100' : 'text-slate-400'}`}>
                          {item.desc}
                        </div>
                      )}
                    </div>

                    {active && <ChevronRight className="w-3.5 h-3.5 text-teal-200" />}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Section 2: Formal Automata Theory & Simulation */}
          <div>
            <div className="px-3 mb-2.5 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                Academic Engines
              </span>
              <span className="text-[9px] bg-teal-950 text-teal-300 font-mono font-bold px-1.5 py-0.5 rounded border border-teal-800">
                Core Theory
              </span>
            </div>

            <nav className="space-y-1">
              {academicNavItems.map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left group ${
                      active
                        ? 'bg-gradient-to-r from-cyan-600 to-teal-700 text-white shadow-lg shadow-cyan-950/50 ring-1 ring-cyan-400/40'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`p-1.5 rounded-lg transition-colors ${
                        active ? 'bg-cyan-800/80 text-white' : 'bg-slate-800/60 text-cyan-400 group-hover:text-white group-hover:bg-slate-700'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="truncate font-bold">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        active ? 'bg-cyan-950/60 text-cyan-100' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

        </div>

        {/* Sidebar Footer Info */}
        <div className="p-4 border-t border-slate-800/80 bg-[#050d1c] text-xs space-y-1.5">
          <div className="flex items-center justify-between font-bold text-slate-200">
            <span>Healthcare SaaS v1.0</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400 text-[11px]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              API Live
            </span>
          </div>
          <div className="text-[10px] text-slate-400 font-medium">
            MERN Architecture • Deterministic LIS
          </div>
        </div>
      </aside>
    </>
  );
}
