import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import {
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  ShieldCheck,
  Calendar,
  User,
  Activity,
  ArrowRight,
  RefreshCw
} from 'lucide-react';

export default function TrackReport({ initialTrackingId }) {
  const [trackingId, setTrackingId] = useState(initialTrackingId || 'REP-2026-10492');
  const [report, setReport] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSearch(idToSearch) {
    const id = idToSearch || trackingId;
    if (!id || !id.trim()) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.getReportById(id.trim());
      if (res.success) {
        setReport(res.report);
        setTimeline(res.timeline || []);
      }
    } catch (err) {
      setReport(null);
      setTimeline([]);
      setErrorMsg(err.message || 'Report not found. Please verify tracking ID.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialTrackingId) {
      setTrackingId(initialTrackingId);
      handleSearch(initialTrackingId);
    } else {
      handleSearch('REP-2026-10492');
    }
  }, [initialTrackingId]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Search Header */}
      <div className="text-center space-y-2 pb-2">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center justify-center gap-2">
          <Activity className="w-6 h-6 text-teal-600" />
          Pathology Specimen Lifecycle Tracker
        </h1>
        <p className="text-sm text-slate-500">
          Enter your unique Report ID to inspect complete stage progression and assigned pathologist details.
        </p>

        {/* Search Input */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSearch();
          }}
          className="max-w-lg mx-auto flex items-center gap-2 pt-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              required
              value={trackingId}
              onChange={e => setTrackingId(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 text-sm font-mono border-2 border-slate-200 focus:border-teal-500 rounded-xl outline-none"
              placeholder="e.g. REP-2026-10492"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm transition-colors"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            Track
          </button>
        </form>

        {/* Quick Example IDs */}
        <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-1">
          <span>Sample IDs:</span>
          {['REP-2026-10492', 'REP-2026-20841', 'REP-2026-30915', 'REP-2026-60999'].map(id => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTrackingId(id);
                handleSearch(id);
              }}
              className="font-mono text-teal-600 hover:underline"
            >
              {id}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-sm text-center">
          {errorMsg}
        </div>
      )}

      {/* Report Summary Card */}
      {report && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600">
                Pathology Laboratory Requisition Record
              </span>
              <h2 className="text-2xl font-mono font-extrabold text-slate-900 mt-0.5">
                {report.trackingId}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <StatusBadge status={report.status} />
              <PriorityBadge priority={report.priority} />
            </div>
          </div>

          {/* Key Metric Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 text-[11px] block">Department</span>
              <span className="font-bold text-teal-700 text-sm">{report.categoryName}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 text-[11px] block">Hospital Routing Zone</span>
              <span className="font-bold text-slate-800 text-sm">Zone {report.routingZone}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 text-[11px] block">Assigned Pathologist</span>
              <span className="font-bold text-slate-800 text-sm">
                {report.assignedHandlerName ? `Dr. ${report.assignedHandlerName}` : 'Central Triage'}
              </span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <span className="text-slate-400 text-[11px] block">Formal Identifier</span>
              <span className="font-mono font-bold text-slate-800 text-xs">{report.structuredIdentifier}</span>
            </div>
          </div>

          {/* Clinical Impressions */}
          {report.clinicalDescription && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 text-xs text-slate-700 leading-relaxed space-y-1">
              <span className="font-bold text-slate-900 block">Report Summary / Findings:</span>
              <p>{report.clinicalDescription}</p>
            </div>
          )}

          {/* Lifecycle Stepper Timeline */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-teal-600" />
              Complete Stage Transition History
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {timeline.map((step, idx) => (
                <div key={idx} className="relative text-xs">
                  {/* Dot */}
                  <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-teal-600 border-2 border-white shadow-sm flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>

                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span className="flex items-center gap-2">
                      <span className="text-slate-500 font-normal">{step.fromStatus} &rarr;</span>
                      <span className="text-teal-700">{step.toStatus}</span>
                    </span>
                    <span className="text-[11px] text-slate-400 font-normal">
                      {new Date(step.timestamp).toLocaleString()}
                    </span>
                  </div>

                  {step.reason && (
                    <p className="mt-1.5 text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                      {step.reason}
                    </p>
                  )}

                  <div className="mt-1 text-[10px] text-slate-400">
                    Responsible Actor: <span className="font-medium text-slate-600">{step.changedBy || 'System Automated'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

