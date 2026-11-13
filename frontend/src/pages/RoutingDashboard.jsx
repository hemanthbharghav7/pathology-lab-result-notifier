import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import MetricCard from '../components/MetricCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import {
  GitBranch,
  Plus,
  Play,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Users,
  ShieldAlert,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  FileText,
  X
} from 'lucide-react';

export default function RoutingDashboard() {
  const [rules, setRules] = useState([]);
  const [handlers, setHandlers] = useState([]);
  const [waitingQueue, setWaitingQueue] = useState([]);
  const [escalations, setEscalations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reassigning, setReassigning] = useState(false);

  // New Rule Modal
  const [newRuleModal, setNewRuleModal] = useState(false);
  const [newRuleData, setNewRuleData] = useState({
    ruleName: 'RULE-HEM-Z3-AMBULATORY',
    category: 'HEM',
    zone: 'Z3',
    priority: 'ALL',
    primaryHandlerId: '',
    backupHandlerId: '',
    escalationDestination: 'CHIEF_HEMATOPATHOLOGIST_ON_CALL',
    description: 'Outpatient Ambulatory Hematology Dispatch'
  });

  async function loadRoutingData() {
    setLoading(true);
    try {
      const [rulesRes, handlersRes, waitRes, escRes] = await Promise.all([
        api.getRoutingRules(),
        api.getHandlers(),
        api.getWaitingQueue(),
        api.getEscalations()
      ]);

      if (rulesRes.success) setRules(rulesRes.rules);
      if (handlersRes.success) setHandlers(handlersRes.handlers);
      if (waitRes.success) setWaitingQueue(waitRes.queue);
      if (escRes.success) setEscalations(escRes.escalations);

      if (handlersRes.success && handlersRes.handlers.length > 0) {
        setNewRuleData(prev => ({
          ...prev,
          primaryHandlerId: handlersRes.handlers[0]._id,
          backupHandlerId: handlersRes.handlers[1]?._id || handlersRes.handlers[0]._id
        }));
      }
    } catch (err) {
      console.error('Failed to load routing data:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoutingData();
  }, []);

  async function handleToggleRule(rule) {
    try {
      const res = await api.updateRoutingRule(rule._id, { isActive: !rule.isActive });
      if (res.success) {
        setRules(prev => prev.map(r => r._id === rule._id ? { ...r, isActive: !r.isActive } : r));
      }
    } catch (err) {
      alert('Failed to update rule state: ' + err.message);
    }
  }

  async function handleCreateRule(e) {
    e.preventDefault();
    try {
      const res = await api.createRoutingRule(newRuleData);
      if (res.success) {
        setNewRuleModal(false);
        loadRoutingData();
      }
    } catch (err) {
      alert('Failed to create routing rule: ' + err.message);
    }
  }

  async function handleReassignQueue() {
    setReassigning(true);
    try {
      const res = await api.reassignWaitingQueue();
      if (res.success) {
        alert(res.message);
        loadRoutingData();
      }
    } catch (err) {
      alert('Reassignment failed: ' + err.message);
    } finally {
      setReassigning(false);
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              System Administration
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <GitBranch className="w-6 h-6 text-teal-600" />
            Routing Table & Dispatch Engine Administration
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage deterministic routing rules: Category + Zone + Priority &rarr; Primary / Backup / Escalation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setNewRuleModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white text-xs font-bold rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Routing Rule
          </button>

          <button
            onClick={loadRoutingData}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl shadow-sm transition-all"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard title="Active Rules" value={rules.filter(r => r.isActive).length} subtitle={`Total ${rules.length} configured`} icon={GitBranch} color="blue" />
        <MetricCard title="Waiting Queue" value={waitingQueue.length} subtitle="Capacity full backlog" icon={Clock} color="amber" />
        <MetricCard title="Escalated Queue" value={escalations.length} subtitle="Critical priority overrides" icon={AlertTriangle} color="rose" />
        <MetricCard title="Active Handlers" value={handlers.filter(h => h.status === 'available').length} subtitle={`Total ${handlers.length} rostered`} icon={Users} color="emerald" />
      </div>

      {/* Handler Workload & Capacity Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            Handler Roster: Live Availability & Workload Capacity
          </h2>
          <span className="text-xs text-slate-400">Determines automated assignment eligibility</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {handlers.map(h => {
            const utilization = h.maxCapacity > 0 ? Math.round((h.currentWorkload / h.maxCapacity) * 100) : 0;
            return (
              <div key={h._id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900 truncate">Dr. {h.name}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                    h.status === 'available' ? 'bg-emerald-100 text-emerald-800' :
                    h.status === 'busy' ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-200 text-slate-700'
                  }`}>
                    {h.status}
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 truncate">
                  Dept: <strong className="text-slate-700">{h.specializations?.join(', ')}</strong>
                </div>

                {/* Progress */}
                <div className="space-y-1">
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        utilization >= 100 ? 'bg-rose-500' : utilization >= 80 ? 'bg-amber-500' : 'bg-teal-500'
                      }`}
                      style={{ width: `${Math.min(utilization, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 font-medium">
                    <span>Load: {h.currentWorkload}/{h.maxCapacity}</span>
                    <span>{utilization}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Routing Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-teal-600" />
            Configured Routing Rules Table ({rules.length})
          </h2>
          <span className="text-xs text-slate-400">Rules evaluate in deterministic order</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Rule Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Zone</th>
                <th className="py-3 px-4">Priority Scope</th>
                <th className="py-3 px-4">Primary Handler</th>
                <th className="py-3 px-4">Backup Handler</th>
                <th className="py-3 px-4">Escalation Destination</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {rules.map(rule => (
                <tr key={rule._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {rule.ruleName}
                  </td>

                  <td className="py-3 px-4">
                    <span className="font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                      {rule.category}
                    </span>
                  </td>

                  <td className="py-3 px-4 font-mono font-bold text-slate-700">
                    {rule.zone}
                  </td>

                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      {rule.priority}
                    </span>
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">Dr. {rule.primaryHandlerName}</div>
                    <div className="text-[10px] text-slate-400 capitalize">● {rule.primaryHandlerStatus}</div>
                  </td>

                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">Dr. {rule.backupHandlerName}</div>
                    <div className="text-[10px] text-slate-400 capitalize">● {rule.backupHandlerStatus}</div>
                  </td>

                  <td className="py-3 px-4 font-mono text-[11px] text-rose-700">
                    {rule.escalationDestination}
                  </td>

                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleToggleRule(rule)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                        rule.isActive
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {rule.isActive ? <ToggleRight className="w-4 h-4 text-emerald-600" /> : <ToggleLeft className="w-4 h-4" />}
                      {rule.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Waiting Queue & Escalations Side-by-Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Waiting Queue Manager */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500" />
                Priority Waiting Queue ({waitingQueue.length})
              </h3>
              <p className="text-[11px] text-slate-400">Ordered by Priority weight (Critical &gt; Urgent &gt; Routine) then FIFO</p>
            </div>

            <button
              onClick={handleReassignQueue}
              disabled={reassigning || waitingQueue.length === 0}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                waitingQueue.length > 0
                  ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Play className="w-3.5 h-3.5" />
              {reassigning ? 'Re-evaluating...' : 'Reassign Eligible'}
            </button>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {waitingQueue.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No reports currently stalled in waiting queue.
              </div>
            ) : (
              waitingQueue.map((item, idx) => (
                <div key={item._id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-teal-700">{item.trackingId}</span>
                      <PriorityBadge priority={item.priority} />
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {item.category} • Zone {item.routingZone} • {item.reporterName}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">Queue #{idx + 1}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Escalated Queue Monitor */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Emergency Escalation Log ({escalations.length})
              </h3>
              <p className="text-[11px] text-slate-400">Critical reports requiring immediate senior pathologist review</p>
            </div>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {escalations.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                No emergency escalations open.
              </div>
            ) : (
              escalations.map((esc, idx) => (
                <div key={esc._id || idx} className="p-3 rounded-xl border border-rose-200 bg-rose-50/40 text-xs space-y-1">
                  <div className="flex items-center justify-between font-bold text-rose-950">
                    <span className="font-mono">{esc.trackingId}</span>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-rose-200 text-rose-900 rounded">
                      {esc.destination}
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-800 leading-snug">
                    {esc.reason}
                  </p>
                  <div className="text-[10px] text-slate-400 pt-1">
                    Logged at {new Date(esc.createdAt).toLocaleTimeString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* New Rule Modal */}
      {newRuleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Add New Routing Rule</h3>
              <button onClick={() => setNewRuleModal(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleCreateRule} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Rule Name *</label>
                <input
                  type="text"
                  required
                  value={newRuleData.ruleName}
                  onChange={e => setNewRuleData({ ...newRuleData, ruleName: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={newRuleData.category}
                    onChange={e => setNewRuleData({ ...newRuleData, category: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none bg-white font-bold"
                  >
                    <option value="HEM">Hematology</option>
                    <option value="BIO">Biochemistry</option>
                    <option value="HIS">Histopathology</option>
                    <option value="MIC">Microbiology</option>
                    <option value="IMM">Immunology</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Zone *</label>
                  <select
                    value={newRuleData.zone}
                    onChange={e => setNewRuleData({ ...newRuleData, zone: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none bg-white font-mono"
                  >
                    <option value="Z1">Z1</option>
                    <option value="Z2">Z2</option>
                    <option value="Z3">Z3</option>
                    <option value="Z4">Z4</option>
                    <option value="Z5">Z5</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={newRuleData.priority}
                    onChange={e => setNewRuleData({ ...newRuleData, priority: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none bg-white"
                  >
                    <option value="ALL">ALL (Any)</option>
                    <option value="Critical">Critical Only</option>
                    <option value="Urgent">Urgent Only</option>
                    <option value="Routine">Routine Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Primary Handler *</label>
                  <select
                    value={newRuleData.primaryHandlerId}
                    onChange={e => setNewRuleData({ ...newRuleData, primaryHandlerId: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none bg-white"
                  >
                    {handlers.map(h => (
                      <option key={h._id} value={h._id}>Dr. {h.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Backup Handler</label>
                  <select
                    value={newRuleData.backupHandlerId}
                    onChange={e => setNewRuleData({ ...newRuleData, backupHandlerId: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg outline-none bg-white"
                  >
                    {handlers.map(h => (
                      <option key={h._id} value={h._id}>Dr. {h.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Escalation Destination</label>
                <input
                  type="text"
                  value={newRuleData.escalationDestination}
                  onChange={e => setNewRuleData({ ...newRuleData, escalationDestination: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg outline-none font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setNewRuleModal(false)}
                  className="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-sm"
                >
                  Create Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

