import React from 'react';
import { AlertTriangle, Clock, CheckCircle2 } from 'lucide-react';

export default function PriorityBadge({ priority }) {
  if (priority === 'Critical') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-rose-50 to-red-50 text-red-800 border border-red-300 shadow-2xs whitespace-nowrap">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
        </span>
        <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
        Critical
      </span>
    );
  }
  if (priority === 'Urgent') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-amber-600" />
        Urgent
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300 shadow-2xs whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
      Routine
    </span>
  );
}
