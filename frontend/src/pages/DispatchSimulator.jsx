import React, { useState } from 'react';
import { api } from '../services/api';
import PriorityBadge from '../components/PriorityBadge';
import {
  Sliders,
  Play,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  GitBranch,
  ShieldCheck,
  Stethoscope,
  Sparkles,
  RefreshCw,
  Clock
} from 'lucide-react';

export default function DispatchSimulator() {
  // Classification Simulation State
  const [classInput, setClassInput] = useState({
    identifierCategory: '',
    testCode: 'CBC',
    description: 'Patient presents with severe fatigue, low hemoglobin and acute thrombocytopenia.'
  });
  const [classResult, setClassResult] = useState(null);
  const [classLoading, setClassLoading] = useState(false);

  // Dispatch Simulation State
  const [dispatchParams, setDispatchParams] = useState({
    categoryCode: 'HEM',
    zoneCode: 'Z1',
    priority: 'Critical'
  });

  // Mock handler states for interactive dispatch testing
  const [mockPrimary, setMockPrimary] = useState({
    name: 'Dr. Sharma (Primary)',
    status: 'available',
    currentWorkload: 2,
    maxCapacity: 5
  });

  const [mockBackup, setMockBackup] = useState({
    name: 'Dr. Patel (Backup)',
    status: 'available',
    currentWorkload: 1,
    maxCapacity: 5
  });

  const [dispatchResult, setDispatchResult] = useState(null);
  const [dispatchLoading, setDispatchLoading] = useState(false);

  // Run Classification Test
  async function runClassificationTest() {
    setClassLoading(true);
    try {
      const res = await api.simulateClassification(classInput);
      if (res.success) {
        setClassResult(res.result);
      }
    } catch (err) {
      alert('Classification test failed: ' + err.message);
    } finally {
      setClassLoading(false);
    }
  }

  // Run Dispatch Test
  async function runDispatchTest() {
    setDispatchLoading(true);
    try {
      const mockH1 = {
        _id: 'mock_h1',
        name: mockPrimary.name,
        status: mockPrimary.status,
        currentWorkload: parseInt(mockPrimary.currentWorkload, 10),
        maxCapacity: parseInt(mockPrimary.maxCapacity, 10),
        specializations: [dispatchParams.categoryCode],
        assignedZones: [dispatchParams.zoneCode]
      };

      const mockH2 = {
        _id: 'mock_h2',
        name: mockBackup.name,
        status: mockBackup.status,
        currentWorkload: parseInt(mockBackup.currentWorkload, 10),
        maxCapacity: parseInt(mockBackup.maxCapacity, 10),
        specializations: [dispatchParams.categoryCode],
        assignedZones: [dispatchParams.zoneCode]
      };

      const mockRules = [
        {
          _id: 'mock_rule_1',
          ruleName: `SIM-${dispatchParams.categoryCode}-${dispatchParams.zoneCode}`,
          category: dispatchParams.categoryCode,
          zone: dispatchParams.zoneCode,
          priority: 'ALL',
          primaryHandlerId: 'mock_h1',
          backupHandlerId: 'mock_h2',
          escalationDestination: 'CHIEF_SUPERVISING_PATHOLOGIST_ON_CALL',
          isActive: true
        }
      ];

      const res = await api.simulateDispatch({
        categoryCode: dispatchParams.categoryCode,
        zoneCode: dispatchParams.zoneCode,
        priority: dispatchParams.priority,
        mockHandlers: [mockH1, mockH2],
        mockRules
      });

      if (res.success) {
        setDispatchResult(res.decision);
      }
    } catch (err) {
      alert('Dispatch simulation failed: ' + err.message);
    } finally {
      setDispatchLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
            Academic Demonstration Lab
          </span>
          <span className="text-xs bg-teal-50 text-teal-700 font-semibold px-2 py-0.5 rounded border border-teal-200">
            Deterministic Decision Engines
          </span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-0.5 flex items-center gap-2.5">
          <Sliders className="w-6 h-6 text-teal-600" />
          Classification & Routing-Table Dispatch Simulator
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Interactive laboratory demonstrating deterministic five-category classification, handler capacity limits, backup fallback, and priority escalation rules.
        </p>
      </div>

      {/* SECTION 1: FIVE-CATEGORY CLASSIFICATION ENGINE LAB */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-teal-600" />
              1. Five-Category Deterministic Classification Simulator
            </h2>
            <p className="text-xs text-slate-500">
              Evaluates Rule 1 (Identifier Code) &rarr; Rule 2 (Test Code) &rarr; Rule 3 (Keyword Density) &rarr; Rule 4 (Conflict Precedence: HIS &gt; MIC &gt; HEM &gt; BIO &gt; IMM).
            </p>
          </div>

          <button
            onClick={runClassificationTest}
            disabled={classLoading}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Play className="w-3.5 h-3.5" />
            {classLoading ? 'Classifying...' : 'Classify Report'}
          </button>
        </div>

        {/* Preset Conflict Scenarios */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex-shrink-0">
            Conflict Presets:
          </span>
          <button
            type="button"
            onClick={() => setClassInput({
              identifierCategory: '',
              testCode: 'CBC',
              description: 'Routine blood panel showing anemia and thrombocytopenia.'
            })}
            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-700 font-medium"
          >
            Standard Hematology
          </button>
          <button
            type="button"
            onClick={() => setClassInput({
              identifierCategory: '',
              testCode: '',
              description: 'Elevated glucose and creatinine in urine, but surgical biopsy reveals invasive carcinoma.'
            })}
            className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-medium"
          >
            Conflict: Glucose (BIO) vs Carcinoma (HIS)
          </button>
          <button
            type="button"
            onClick={() => setClassInput({
              identifierCategory: '',
              testCode: '',
              description: 'Platelet count low with severe Gram-negative bacterial blood culture septic shock.'
            })}
            className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 rounded-lg font-medium"
          >
            Conflict: Platelet (HEM) vs Sepsis Culture (MIC)
          </button>
        </div>

        {/* Input Fields */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Structured Identifier Category (Optional Override)
            </label>
            <select
              value={classInput.identifierCategory}
              onChange={e => setClassInput({ ...classInput, identifierCategory: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-xl outline-none bg-white font-mono"
            >
              <option value="">(None - evaluate from clinical data)</option>
              <option value="HEM">HEM - Hematology</option>
              <option value="BIO">BIO - Biochemistry</option>
              <option value="HIS">HIS - Histopathology</option>
              <option value="MIC">MIC - Microbiology</option>
              <option value="IMM">IMM - Immunology</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Standard Lab Test Code (Rule 2)
            </label>
            <input
              type="text"
              value={classInput.testCode}
              onChange={e => setClassInput({ ...classInput, testCode: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-xl outline-none font-mono"
              placeholder="e.g. CBC, LFT, BX_EXCISION"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Clinical Keywords & Observations (Rule 3 & 4)
            </label>
            <input
              type="text"
              value={classInput.description}
              onChange={e => setClassInput({ ...classInput, description: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-xl outline-none"
              placeholder="e.g. acute leukemia, glucose, biopsy..."
            />
          </div>
        </div>

        {/* Classification Result Card */}
        {classResult && (
          <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-teal-950 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600" />
                Detected Category: {classResult.category.name} ({classResult.categoryCode})
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 bg-teal-200/80 text-teal-900 rounded font-semibold">
                {classResult.precedenceRule}
              </span>
            </div>
            <p className="text-teal-900 leading-relaxed font-medium">
              {classResult.reason}
            </p>
          </div>
        )}
      </div>

      {/* SECTION 2: ROUTING TABLE & DISPATCH ENGINE SIMULATOR */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-teal-600" />
              2. Routing Table & Dispatch Decision Simulator
            </h2>
            <p className="text-xs text-slate-500">
              Test exceptional scenarios: Handler unavailable, capacity full (5/5), backup fallback, and Critical priority override.
            </p>
          </div>

          <button
            onClick={runDispatchTest}
            disabled={dispatchLoading}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
          >
            <Play className="w-3.5 h-3.5 text-teal-400" />
            {dispatchLoading ? 'Simulating...' : 'Execute Dispatch Algorithm'}
          </button>
        </div>

        {/* Test Matrix Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Target Category</label>
            <select
              value={dispatchParams.categoryCode}
              onChange={e => setDispatchParams({ ...dispatchParams, categoryCode: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-xl outline-none bg-white font-bold"
            >
              <option value="HEM">HEM - Hematology</option>
              <option value="BIO">BIO - Biochemistry</option>
              <option value="HIS">HIS - Histopathology</option>
              <option value="MIC">MIC - Microbiology</option>
              <option value="IMM">IMM - Immunology</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Routing Zone</label>
            <select
              value={dispatchParams.zoneCode}
              onChange={e => setDispatchParams({ ...dispatchParams, zoneCode: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-xl outline-none bg-white font-mono"
            >
              <option value="Z1">Z1 - ICU & Critical Care</option>
              <option value="Z2">Z2 - Inpatient Wards</option>
              <option value="Z3">Z3 - Outpatient Clinic</option>
              <option value="Z4">Z4 - Surgical Suites</option>
              <option value="Z5">Z5 - Satellite Clinic</option>
              <option value="Z9">Z9 - (Unknown Zone Exception Test)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Report Priority</label>
            <select
              value={dispatchParams.priority}
              onChange={e => setDispatchParams({ ...dispatchParams, priority: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-xl outline-none bg-white font-bold"
            >
              <option value="Critical">Critical (Triggers Immediate Escalation on Full)</option>
              <option value="Urgent">Urgent</option>
              <option value="Routine">Routine</option>
            </select>
          </div>
        </div>

        {/* Mock Handlers State Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Primary Handler Config */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3 text-xs">
            <div className="font-bold text-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-blue-500" />
                Primary Handler State
              </span>
              <span className="font-mono text-[11px] text-slate-400">Target 1</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-500 text-[11px] mb-1">Availability</label>
                <select
                  value={mockPrimary.status}
                  onChange={e => setMockPrimary({ ...mockPrimary, status: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="available">Available</option>
                  <option value="busy">Busy (Ineligible)</option>
                  <option value="offline">Offline (Ineligible)</option>
                  <option value="on_leave">On Leave (Ineligible)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] mb-1">Current Workload</label>
                <select
                  value={mockPrimary.currentWorkload}
                  onChange={e => setMockPrimary({ ...mockPrimary, currentWorkload: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white font-mono"
                >
                  <option value="1">1 / 5 (Under capacity)</option>
                  <option value="3">3 / 5 (Normal load)</option>
                  <option value="5">5 / 5 (CAPACITY FULL)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Backup Handler Config */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3 text-xs">
            <div className="font-bold text-slate-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-emerald-500" />
                Backup Handler State
              </span>
              <span className="font-mono text-[11px] text-slate-400">Target 2 (Fallback)</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-500 text-[11px] mb-1">Availability</label>
                <select
                  value={mockBackup.status}
                  onChange={e => setMockBackup({ ...mockBackup, status: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                >
                  <option value="available">Available</option>
                  <option value="busy">Busy (Ineligible)</option>
                  <option value="offline">Offline (Ineligible)</option>
                  <option value="on_leave">On Leave (Ineligible)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 text-[11px] mb-1">Current Workload</label>
                <select
                  value={mockBackup.currentWorkload}
                  onChange={e => setMockBackup({ ...mockBackup, currentWorkload: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white font-mono"
                >
                  <option value="1">1 / 5 (Under capacity)</option>
                  <option value="3">3 / 5 (Normal load)</option>
                  <option value="5">5 / 5 (CAPACITY FULL)</option>
                </select>
              </div>
            </div>
          </div>

        </div>

        {/* Dispatch Algorithm Result Card */}
        {dispatchResult && (
          <div className="p-5 rounded-2xl border text-xs space-y-3 bg-navy-900 text-white shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                {dispatchResult.status === 'ASSIGNED' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ) : dispatchResult.status === 'ESCALATED' ? (
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                ) : (
                  <Clock className="w-5 h-5 text-amber-400" />
                )}
                <span className="text-sm font-bold tracking-tight">
                  Dispatch Decision: {dispatchResult.status}
                </span>
              </div>

              <div className="font-mono text-xs text-teal-400">
                {dispatchResult.assignedHandler
                  ? `Assigned: Dr. ${dispatchResult.assignedHandler.name} (${dispatchResult.assignedHandlerType})`
                  : `Destination: ${dispatchResult.fallbackDestination}`}
              </div>
            </div>

            <p className="text-slate-200 text-xs leading-relaxed">
              {dispatchResult.decisionReason}
            </p>

            {/* Transition Trace History */}
            {dispatchResult.dispatchHistory && (
              <div className="space-y-1 pt-2 border-t border-slate-800">
                <span className="text-[10px] font-mono uppercase text-slate-400">Execution Step Log:</span>
                {dispatchResult.dispatchHistory.map((step, idx) => (
                  <div key={idx} className="text-[11px] font-mono text-slate-300 flex items-center gap-2">
                    <span className="text-teal-400">&bull; [{step.action}]:</span>
                    <span>{step.detail}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}

