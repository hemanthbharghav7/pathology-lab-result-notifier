import React from 'react';

export default function MetricCard({ title, value, subtitle, icon: Icon, color = 'blue', trend }) {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50',
      iconBg: 'bg-gradient-to-tr from-blue-600 to-indigo-500 text-white',
      border: 'border-slate-200/90',
      glow: 'shadow-blue-500/10'
    },
    teal: {
      bg: 'bg-teal-50',
      iconBg: 'bg-gradient-to-tr from-teal-600 to-emerald-500 text-white',
      border: 'border-slate-200/90',
      glow: 'shadow-teal-500/10'
    },
    emerald: {
      bg: 'bg-emerald-50',
      iconBg: 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white',
      border: 'border-slate-200/90',
      glow: 'shadow-emerald-500/10'
    },
    amber: {
      bg: 'bg-amber-50',
      iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-400 text-white',
      border: 'border-slate-200/90',
      glow: 'shadow-amber-500/10'
    },
    rose: {
      bg: 'bg-rose-50',
      iconBg: 'bg-gradient-to-tr from-rose-600 to-red-500 text-white',
      border: 'border-slate-200/90',
      glow: 'shadow-rose-500/10'
    },
    purple: {
      bg: 'bg-purple-50',
      iconBg: 'bg-gradient-to-tr from-purple-600 to-indigo-500 text-white',
      border: 'border-slate-200/90',
      glow: 'shadow-purple-500/10'
    }
  };

  const scheme = colorMap[color] || colorMap.blue;

  return (
    <div className={`bg-white rounded-2xl border ${scheme.border} p-5 shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col justify-between group`}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-600 transition-colors">
          {title}
        </span>
        <div className={`w-10 h-10 rounded-xl ${scheme.iconBg} flex items-center justify-center shadow-md flex-shrink-0 group-hover:scale-105 transition-transform`}>
          {Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-sans">
            {value}
          </span>
          {trend && (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              {trend}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500 font-medium">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
