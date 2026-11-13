import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import MetricCard from '../components/MetricCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import {
  FileText,
  Search,
  Filter,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertTriangle,
  Stethoscope,
  X,
  Calendar,
  User,
  ShieldCheck,
  ChevronRight,
  Activity,
  ArrowUpRight,
  LayoutDashboard
} from 'lucide-react';

export default function UserDashboard({ onSelectReportToTrack }) {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [drawerLoading, setDrawerLoading] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  async function fetchReports() {
    setLoading(true);
    try {
      const res = await api.getAllReports({
        status: statusFilter,
        category: categoryFilter,
        priority: priorityFilter,
        search: searchTerm
      });
      if (res.success) {
        setReports(res.reports);
      }
    } catch (err) {
      console.error('Failed to load reports:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReports();
  }, [statusFilter, categoryFilter, priorityFilter]);

  async function openReportDetails(rep) {
    setSelectedReport(rep);
    setDrawerLoading(true);
    try {
      const res = await api.getReportById(rep.trackingId || rep._id);
      if (res.success) {
        setSelectedReport(res.report);
        setTimeline(res.timeline || []);
      }
    } catch (err) {
      console.error('Error fetching timeline:', err);
    } finally {
      setDrawerLoading(false);
    }
  }

  // Summary Metrics computed from actual records
  const total = reports.length;
  const assigned = reports.filter(r => r.status === 'Assigned').length;
  const processing = reports.filter(r => r.status === 'Processing').length;
  const resolved = reports.filter(r => r.status === 'Resolved').length;
  const escalated = reports.filter(r => r.status === 'Escalated').length;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Clinical Pipeline Monitoring
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <LayoutDashboard className="w-6 h-6 text-teal-600" />
            Pathology Specimen Registry & Dashboard
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time status monitoring, handler assignments, and lifecycle tracking.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
          Refresh Pipeline
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <MetricCard title="Total Pipeline" value={total} subtitle="In current filter" icon={FileText} color="blue" />
        <MetricCard title="Assigned Queue" value={assigned} subtitle="Awaiting handler start" icon={Clock} color="teal" />
        <MetricCard title="In Processing" value={processing} subtitle="Under bench testing" icon={Stethoscope} color="purple" />
        <MetricCard title="Resolved Signed" value={resolved} subtitle="Completed findings" icon={CheckCircle} color="emerald" />
        <MetricCard title="Escalated Bypass" value={escalated} subtitle="Critical exceptions" icon={AlertTriangle} color="rose" />
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          {/* Search Box */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Report ID, patient name, or notes..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchReports()}
              className="health-input pl-10 text-xs font-medium"
            />
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="health-input text-xs font-bold bg-white text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="Assigned">Assigned</option>
              <option value="Processing">Processing</option>
              <option value="Resolved">Resolved</option>
              <option value="Escalated">Escalated</option>
              <option value="Waiting Queue">Waiting Queue</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="health-input text-xs font-bold bg-white text-slate-700"
            >
              <option value="ALL">All Departments</option>
              <option value="HEM">Hematology</option>
              <option value="BIO">Biochemistry</option>
              <option value="HIS">Histopathology</option>
              <option value="MIC">Microbiology</option>
              <option value="IMM">Immunology</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={priorityFilter}
              onChange={e => setPriorityFilter(e.target.value)}
              className="health-input text-xs font-bold bg-white text-slate-700"
            >
              <option value="ALL">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="Urgent">Urgent</option>
              <option value="Routine">Routine</option>
            </select>
          </div>

        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-4 px-5">Report ID</th>
                <th className="py-4 px-4">Reporter / Patient</th>
                <th className="py-4 px-4">Identifier & Dept</th>
                <th className="py-4 px-4">Zone</th>
                <th className="py-4 px-4">Priority</th>
                <th className="py-4 px-4">Assigned Pathologist</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-slate-400">
                    <div className="inline-block w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <div className="font-semibold text-xs">Querying laboratory records...</div>
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-16 text-slate-400">
                    <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    No matching pathology reports found in database.
                  </td>
                </tr>
              ) : (
                reports.map(rep => (
                  <tr
                    key={rep._id || rep.trackingId}
                    className="hover:bg-slate-50/90 transition-colors cursor-pointer group"
                    onClick={() => openReportDetails(rep)}
                  >
                    <td className="py-4 px-5 font-mono font-extrabold text-teal-700 whitespace-nowrap text-xs">
                      {rep.trackingId}
                    </td>

                    <td className="py-4 px-4 text-slate-800">
                      <div className="font-bold">{rep.reporterName}</div>
                      {rep.patientAge && (
                        <div className="text-[11px] text-slate-400 font-medium">
                          {rep.patientAge}y • {rep.patientGender}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <div className="font-mono text-slate-700 font-bold text-[11px]">{rep.structuredIdentifier}</div>
                      <div className="text-[11px] text-teal-600 font-bold">{rep.categoryName || rep.category}</div>
                    </td>

                    <td className="py-4 px-4 font-mono">
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-bold border border-slate-200">
                        {rep.routingZone}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <PriorityBadge priority={rep.priority} />
                    </td>

                    <td className="py-4 px-4 text-slate-700">
                      {rep.assignedHandlerName ? (
                        <span className="font-bold text-slate-900 flex items-center gap-1.5">
                          <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
                          Dr. {rep.assignedHandlerName}
                        </span>
                      ) : rep.isEscalated ? (
                        <span className="text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                          Escalated Queue
                        </span>
                      ) : (
                        <span className="text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          Waiting Queue
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      <StatusBadge status={rep.status} />
                    </td>

                    <td className="py-4 px-5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openReportDetails(rep);
                        }}
                        className="px-3 py-1.5 bg-slate-100 group-hover:bg-teal-50 text-slate-600 group-hover:text-teal-700 rounded-xl font-bold text-xs inline-flex items-center gap-1 transition-all"
                      >
                        Inspect
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-Over Report Detail Drawer */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-hidden">
            
            {/* Drawer Header */}
            <div className="p-6 bg-gradient-to-r from-navy-950 via-slate-900 to-navy-900 text-white flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-teal-400">
                  Specimen Record & Stage Audit
                </span>
                <h3 className="text-2xl font-mono font-extrabold tracking-tight mt-0.5">
                  {selectedReport.trackingId}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Status Banner */}
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200/90">
                <div>
                  <span className="text-xs text-slate-400 block font-bold">Lifecycle State</span>
                  <div className="mt-1">
                    <StatusBadge status={selectedReport.status} />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block font-bold">Clinical Priority</span>
                  <div className="mt-1">
                    <PriorityBadge priority={selectedReport.priority} />
                  </div>
                </div>
              </div>

              {/* Specimen Details */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Requisition Attributes</h4>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Structured Identifier</span>
                    <span className="font-mono font-bold text-slate-900">{selectedReport.structuredIdentifier}</span>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Department</span>
                    <span className="font-bold text-teal-700">{selectedReport.categoryName || selectedReport.category}</span>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Routing Zone</span>
                    <span className="font-bold text-slate-900">{selectedReport.routingZone}</span>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
                    <span className="text-slate-400 block text-[10px] font-bold uppercase">Assigned Pathologist</span>
                    <span className="font-bold text-slate-900">
                      {selectedReport.assignedHandlerName ? `Dr. ${selectedReport.assignedHandlerName}` : 'Unassigned / Escalated'}
                    </span>
                  </div>
                </div>

                {selectedReport.clinicalDescription && (
                  <div className="p-4 bg-slate-50 rounded-2xl text-xs text-slate-700 leading-relaxed border border-slate-200">
                    <span className="font-bold text-slate-900 block mb-1">Clinical Impressions:</span>
                    {selectedReport.clinicalDescription}
                  </div>
                )}
              </div>

              {/* Decision Reason */}
              {selectedReport.decisionReason && (
                <div className="p-4 bg-teal-50 border border-teal-200 rounded-2xl text-xs text-teal-950 space-y-1">
                  <span className="font-bold block text-teal-950">Dispatch Decision Logic:</span>
                  <p>{selectedReport.decisionReason}</p>
                </div>
              )}

              {/* Status History Timeline */}
              <div className="space-y-4 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-teal-600" />
                  Stage Progression History
                </h4>

                {drawerLoading ? (
                  <div className="text-center py-8 text-slate-400 text-xs">Loading stage history...</div>
                ) : timeline.length === 0 ? (
                  <div className="text-xs text-slate-400">No transitions logged.</div>
                ) : (
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {timeline.map((step, idx) => (
                      <div key={idx} className="relative text-xs">
                        <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-teal-600 border-2 border-white shadow-sm flex items-center justify-center">
                          <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                        </div>

                        <div className="flex items-center justify-between font-bold text-slate-900">
                          <span className="flex items-center gap-1.5">
                            <span className="text-slate-400 font-normal">{step.fromStatus} &rarr;</span>
                            <span className="text-teal-700">{step.toStatus}</span>
                          </span>
                          <span className="text-[11px] text-slate-400 font-normal">
                            {new Date(step.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        {step.reason && (
                          <p className="mt-1 text-slate-600 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                            {step.reason}
                          </p>
                        )}

                        <div className="mt-1 text-[10px] text-slate-400">
                          Actor: <span className="font-bold text-slate-600">{step.changedBy || 'System Automated'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Drawer Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
              >
                Close Drawer
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
