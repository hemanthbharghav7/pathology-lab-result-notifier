import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MetricCard from '../components/MetricCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import {
  Stethoscope,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Play,
  Check,
  ArrowUpRight,
  UserCheck,
  ShieldAlert,
  Sliders,
  RefreshCw,
  X,
  Activity,
  Layers
} from 'lucide-react';

export default function HandlerDashboard() {
  const { user, handler: contextHandler } = useAuth();
  const [handler, setHandler] = useState(contextHandler);
  const [stats, setStats] = useState(null);
  const [activeReports, setActiveReports] = useState([]);
  const [loading, setLoading] = useState(true);

  // Status Action Modal
  const [actionModal, setActionModal] = useState({ open: false, type: '', report: null });
  const [actionNotes, setActionNotes] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);

  // Capacity adjustment state
  const [capacityInput, setCapacityInput] = useState(5);
  const [updatingCapacity, setUpdatingCapacity] = useState(false);

  async function loadHandlerData() {
    setLoading(true);
    try {
      let handlerId = user?.handlerId || (contextHandler && contextHandler._id);
      if (!handlerId) {
        const hRes = await api.getHandlers();
        if (hRes.success && hRes.handlers.length > 0) {
          handlerId = hRes.handlers[0]._id;
        }
      }

      if (handlerId) {
        const res = await api.getHandlerDashboard(handlerId);
        if (res.success) {
          setHandler(res.handler);
          setStats(res.stats);
          setActiveReports(res.activeReports || []);
          setCapacityInput(res.handler.maxCapacity || 5);
        }
      }
    } catch (err) {
      console.error('Failed to load handler dashboard:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHandlerData();
  }, [user]);

  async function handleAvailabilityChange(newStatus) {
    if (!handler) return;
    try {
      const res = await api.updateAvailability(handler._id, newStatus);
      if (res.success) {
        setHandler(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert('Failed to update availability: ' + err.message);
    }
  }

  async function handleCapacityUpdate(e) {
    e.preventDefault();
    if (!handler) return;
    setUpdatingCapacity(true);
    try {
      const res = await api.updateCapacity(handler._id, capacityInput);
      if (res.success) {
        setHandler(prev => ({ ...prev, maxCapacity: parseInt(capacityInput, 10) }));
        loadHandlerData();
      }
    } catch (err) {
      alert('Failed to update capacity: ' + err.message);
    } finally {
      setUpdatingCapacity(false);
    }
  }

  function openActionModal(type, report) {
    setActionModal({ open: true, type, report });
    setActionNotes(
      type === 'Resolve' ? 'Pathology analysis completed. Findings verified and signed off.' :
      type === 'Escalate' ? 'Critical specimen complexity exceeds standard ward protocol. Diverted to emergency supervisor.' : ''
    );
  }

  async function submitStatusAction(e) {
    e.preventDefault();
    if (!actionModal.report) return;

    setActionSubmitting(true);
    try {
      const newStatus = actionModal.type === 'Processing' ? 'Processing' :
                        actionModal.type === 'Resolve' ? 'Resolved' : 'Escalated';

      const res = await api.updateReportStatus(actionModal.report._id || actionModal.report.trackingId, {
        newStatus,
        reason: actionNotes
      });

      if (res.success) {
        setActionModal({ open: false, type: '', report: null });
        loadHandlerData();
      }
    } catch (err) {
      alert('Failed to update report status: ' + err.message);
    } finally {
      setActionSubmitting(false);
    }
  }

  const utilization = handler?.maxCapacity > 0
    ? Math.round(((stats?.activeWorkload || activeReports.length) / handler.maxCapacity) * 100)
    : 0;

  return (
    <div className="space-y-6">
      
      {/* Header & Pathologist Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Pathology Duty Workspace
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
              handler?.status === 'available' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
              handler?.status === 'busy' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
              'bg-slate-200 text-slate-700'
            }`}>
              ● {handler?.status || 'Unknown'}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <Stethoscope className="w-6 h-6 text-teal-600" />
            {handler ? (handler.title || `Dr. ${handler.name}`) : 'Laboratory Handler Workspace'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Specialization: <strong className="text-slate-800">{handler?.specializations?.join(', ') || 'General'}</strong> • Assigned Zones: <strong className="text-slate-800">{handler?.assignedZones?.join(', ') || 'All Zones'}</strong>
          </p>
        </div>

        <button
          onClick={loadHandlerData}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all self-start md:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
          Sync Workload
        </button>
      </div>

      {/* Control Panel: Availability & Capacity Management */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Availability Toggle */}
        <div className="md:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Operational Availability State
            </span>
            <span className="text-[11px] text-slate-400">Controls automated routing dispatch</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { id: 'available', label: 'Available', desc: 'Accepting intake' },
              { id: 'busy', label: 'Busy', desc: 'Saturated' },
              { id: 'offline', label: 'Offline', desc: 'Shift ended' },
              { id: 'on_leave', label: 'On Leave', desc: 'Auto-fallback active' }
            ].map(st => {
              const active = handler?.status === st.id;
              return (
                <button
                  key={st.id}
                  onClick={() => handleAvailabilityChange(st.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-teal-600 bg-teal-50/80 shadow-sm ring-2 ring-teal-500 text-teal-950 font-bold'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-extrabold flex items-center justify-between">
                    {st.label}
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-teal-600"></span>}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 font-medium">{st.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Workload Meter & Capacity Limit */}
        <div className="md:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Workload Meter & Max Capacity
            </span>
            <span className={`text-xs font-extrabold ${
              utilization >= 100 ? 'text-rose-600' : utilization >= 80 ? 'text-amber-600' : 'text-teal-600'
            }`}>
              {utilization}% Capacity
            </span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner">
              <div
                className={`h-full transition-all duration-300 ${
                  utilization >= 100 ? 'bg-rose-500' : utilization >= 80 ? 'bg-amber-500' : 'bg-gradient-to-r from-teal-500 to-teal-600'
                }`}
                style={{ width: `${Math.min(utilization, 100)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[11px] text-slate-500 font-medium">
              <span>Active Reports: <strong className="text-slate-900">{stats?.activeWorkload || activeReports.length}</strong></span>
              <span>Max Capacity: <strong className="text-slate-900">{handler?.maxCapacity || 5}</strong></span>
            </div>
          </div>

          {/* Capacity Form */}
          <form onSubmit={handleCapacityUpdate} className="flex items-center gap-2 pt-1">
            <input
              type="number"
              min="1"
              max="30"
              value={capacityInput}
              onChange={e => setCapacityInput(e.target.value)}
              className="w-24 px-3 py-1.5 text-xs border border-slate-300 rounded-xl outline-none font-bold focus:ring-2 focus:ring-teal-500"
            />
            <button
              type="submit"
              disabled={updatingCapacity}
              className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
            >
              Update Limit
            </button>
          </form>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard title="Assigned Pipeline" value={activeReports.length} subtitle="Active specimens" icon={Clock} color="teal" />
        <MetricCard title="Resolved Lifetime" value={stats?.resolvedCount || 0} subtitle="Signed off" icon={CheckCircle2} color="emerald" />
        <MetricCard title="Escalated Away" value={stats?.escalatedCount || 0} subtitle="Secondary review" icon={AlertTriangle} color="rose" />
        <MetricCard title="Concurrent Limit" value={handler?.maxCapacity || 5} subtitle="Maximum concurrent" icon={Sliders} color="purple" />
      </div>

      {/* Active Workload Queue Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-600" />
            Active Clinical Queue ({activeReports.length} Specimens)
          </h2>
          <span className="text-xs text-slate-400 font-medium">Click action buttons to update state</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-4 px-5">Report ID</th>
                <th className="py-4 px-4">Identifier / Dept</th>
                <th className="py-4 px-4">Zone</th>
                <th className="py-4 px-4">Priority</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Clinical Findings</th>
                <th className="py-4 px-5 text-right">Pathologist Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {activeReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-slate-400">
                    <CheckCircle2 className="w-8 h-8 text-teal-500 mx-auto mb-2 opacity-50" />
                    No active reports currently assigned to your queue. All caught up!
                  </td>
                </tr>
              ) : (
                activeReports.map(rep => (
                  <tr key={rep._id || rep.trackingId} className="hover:bg-slate-50/90 transition-colors">
                    <td className="py-4 px-5 font-mono font-extrabold text-teal-700 whitespace-nowrap text-xs">
                      {rep.trackingId}
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-mono text-slate-800 font-bold">{rep.structuredIdentifier}</div>
                      <div className="text-[11px] text-teal-600 font-bold">{rep.categoryName}</div>
                    </td>

                    <td className="py-4 px-4 font-mono">
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-800 font-bold border border-slate-200">
                        {rep.routingZone}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <PriorityBadge priority={rep.priority} />
                    </td>

                    <td className="py-4 px-4">
                      <StatusBadge status={rep.status} />
                    </td>

                    <td className="py-4 px-4 text-slate-600 max-w-xs truncate font-medium">
                      {rep.clinicalDescription || 'No detailed impressions recorded.'}
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap space-x-1.5">
                      {rep.status === 'Assigned' && (
                        <button
                          onClick={() => openActionModal('Processing', rep)}
                          className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl font-bold inline-flex items-center gap-1 transition-colors shadow-2xs"
                        >
                          <Play className="w-3 h-3" />
                          Start Processing
                        </button>
                      )}

                      <button
                        onClick={() => openActionModal('Resolve', rep)}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl font-bold inline-flex items-center gap-1 transition-colors shadow-2xs"
                      >
                        <Check className="w-3 h-3 text-emerald-600" />
                        Resolve
                      </button>

                      <button
                        onClick={() => openActionModal('Escalate', rep)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 rounded-xl font-bold inline-flex items-center gap-1 transition-colors shadow-2xs"
                      >
                        <ArrowUpRight className="w-3 h-3 text-rose-600" />
                        Escalate
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Dialog / Modal */}
      {actionModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                {actionModal.type === 'Processing' ? 'Begin Specimen Analysis' :
                 actionModal.type === 'Resolve' ? 'Final Diagnostic Sign-Off' :
                 'Emergency Report Escalation'}
              </h3>
              <button onClick={() => setActionModal({ open: false, type: '', report: null })}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl text-xs space-y-1.5 border border-slate-200">
              <div><strong>Report ID:</strong> <span className="font-mono text-teal-700 font-bold">{actionModal.report?.trackingId}</span></div>
              <div><strong>Identifier:</strong> <span className="font-mono">{actionModal.report?.structuredIdentifier}</span></div>
              <div><strong>Priority:</strong> <span className="font-bold">{actionModal.report?.priority}</span></div>
            </div>

            <form onSubmit={submitStatusAction} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {actionModal.type === 'Resolve' ? 'Final Diagnostic Sign-Off Notes *' :
                   actionModal.type === 'Escalate' ? 'Clinical Reason for Escalation *' :
                   'Processing Notes'}
                </label>
                <textarea
                  rows={3}
                  required
                  value={actionNotes}
                  onChange={e => setActionNotes(e.target.value)}
                  className="health-input text-xs"
                  placeholder="Enter medical sign-off notes..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActionModal({ open: false, type: '', report: null })}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionSubmitting}
                  className={`px-5 py-2.5 text-xs font-extrabold rounded-xl text-white shadow-md transition-all ${
                    actionModal.type === 'Resolve' ? 'bg-emerald-600 hover:bg-emerald-700' :
                    actionModal.type === 'Escalate' ? 'bg-rose-600 hover:bg-rose-700' :
                    'bg-purple-600 hover:bg-purple-700'
                  }`}
                >
                  {actionSubmitting ? 'Submitting...' : `Confirm ${actionModal.type}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
