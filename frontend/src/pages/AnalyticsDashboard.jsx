import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import MetricCard from '../components/MetricCard';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  Activity,
  Users,
  ShieldCheck,
  RefreshCw,
  Filter
} from 'lucide-react';

const COLORS = ['#0d9488', '#2563eb', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b'];

export default function AnalyticsDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [zoneFilter, setZoneFilter] = useState('ALL');

  async function loadAnalytics() {
    setLoading(true);
    try {
      const res = await api.getAnalytics({
        category: categoryFilter,
        zone: zoneFilter
      });
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, [categoryFilter, zoneFilter]);

  if (loading && !data) {
    return (
      <div className="py-24 text-center text-slate-400">
        <div className="inline-block w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <div className="text-sm font-semibold">Aggregating live laboratory analytics...</div>
      </div>
    );
  }

  // Transform Category Data for Chart
  const categoryChartData = Object.entries(data?.categoryCounts || {}).map(([name, count]) => ({
    name,
    count
  }));

  // Transform Zone Data for Chart
  const zoneChartData = Object.entries(data?.zoneCounts || {}).map(([name, count]) => ({
    name: name.split(' ')[0],
    fullName: name,
    count
  }));

  // Transform Priority Data for Chart
  const priorityChartData = Object.entries(data?.priorityCounts || {}).map(([name, count]) => ({
    name,
    count
  }));

  // Transform Status Data for Chart
  const statusChartData = Object.entries(data?.statusCounts || {}).map(([name, count]) => ({
    name,
    count
  }));

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Executive Intelligence
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-teal-600" />
            Executive Clinical & Diagnostic Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Aggregated in real-time directly from persistent database records.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Quick Category Filter */}
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="health-input text-xs font-bold bg-white text-slate-700 shadow-2xs w-auto"
          >
            <option value="ALL">All Categories</option>
            <option value="HEM">Hematology</option>
            <option value="BIO">Biochemistry</option>
            <option value="HIS">Histopathology</option>
            <option value="MIC">Microbiology</option>
            <option value="IMM">Immunology</option>
          </select>

          {/* Quick Zone Filter */}
          <select
            value={zoneFilter}
            onChange={e => setZoneFilter(e.target.value)}
            className="health-input text-xs font-bold bg-white text-slate-700 shadow-2xs w-auto"
          >
            <option value="ALL">All Zones</option>
            <option value="Z1">Zone 1 (ICU)</option>
            <option value="Z2">Zone 2 (Inpatient)</option>
            <option value="Z3">Zone 3 (Outpatient)</option>
            <option value="Z4">Zone 4 (Surgical)</option>
            <option value="Z5">Zone 5 (Satellite)</option>
          </select>

          <button
            onClick={loadAnalytics}
            className="p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-sm transition-colors"
            title="Refresh Analytics"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-teal-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <MetricCard title="Total Lab Submissions" value={data?.summary?.totalReports || 0} subtitle="Database volume" icon={Activity} color="teal" />
        <MetricCard title="Active In-Processing" value={data?.summary?.activeReports || 0} subtitle="Assigned + Processing" icon={TrendingUp} color="blue" />
        <MetricCard title="Clinical Resolution Rate" value={`${data?.summary?.resolutionRate || 0}%`} subtitle="Fully finalized reports" icon={ShieldCheck} color="emerald" />
        <MetricCard title="Active Pathologists" value={`${data?.summary?.availableHandlers || 0}/${data?.summary?.totalHandlers || 0}`} subtitle="Available on duty" icon={Users} color="purple" />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Five-Category Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-teal-600" />
              Departmental Category Breakdown
            </h3>
            <span className="text-[11px] font-mono text-slate-400">5 Formal Categories</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="count"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Zone Distribution */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-teal-600" />
              Routing Zone Workload Distribution
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Z1 through Z5</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-slate-900 text-white text-xs p-2 rounded-lg shadow">
                        <div className="font-bold">{payload[0].payload.fullName}</div>
                        <div>Total Reports: {payload[0].value}</div>
                      </div>
                    );
                  }
                  return null;
                }} />
                <Bar dataKey="count" fill="#0d9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Handler Workload vs Max Capacity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-600" />
              Handler Utilization vs Maximum Capacity
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Workload / Cap</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.handlerMetrics || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="activeWorkload" name="Active Load" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="maxCapacity" name="Max Capacity" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Priority & Status Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-teal-600" />
              Report Lifecycle Status Breakdown
            </h3>
            <span className="text-[11px] font-mono text-slate-400">Current Pipeline</span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}

