import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Send,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  User,
  Phone,
  Mail,
  FlaskConical,
  MapPin,
  Clock,
  Layers
} from 'lucide-react';

const SAMPLE_TEMPLATES = [
  { label: 'Hematology (ICU Critical)', id: 'PLR-HEM-Z1-1001-C', testCode: 'CBC', zone: 'Z1', priority: 'Critical', desc: 'Acute leukemia suspected. Extreme thrombocytopenia (platelet count 12,000/uL).' },
  { label: 'Biochemistry (Urgent Renal)', id: 'PLR-BIO-Z1-2045-U', testCode: 'KFT_RFT', zone: 'Z1', priority: 'Urgent', desc: 'Acute renal decompensation. Serum creatinine 4.8 mg/dL, elevated BUN.' },
  { label: 'Histopathology (Routine Biopsy)', id: 'PLR-HIS-Z4-0492-R', testCode: 'BX_EXCISION', zone: 'Z4', priority: 'Routine', desc: 'Colonic polyp excision biopsy. Histological assessment for dysplasia.' },
  { label: 'Microbiology (Critical Sepsis)', id: 'PLR-MIC-Z1-8821-C', testCode: 'CULT_BLD', zone: 'Z1', priority: 'Critical', desc: 'ICU Septic shock. Blood culture positive for Gram-negative bacteremia.' },
  { label: 'Immunology (Urgent Lupus)', id: 'PLR-IMM-Z3-5510-U', testCode: 'ANA_TITER', zone: 'Z3', priority: 'Urgent', desc: 'Suspected systemic lupus erythematosus. ANA IFA titer 1:640 homogeneous.' }
];

export default function SubmitReport({ onNavigateToTrack }) {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    reporterName: user?.name || 'Dr. Alex Mercer',
    reporterEmail: user?.email || 'patient@pathlab.com',
    reporterPhone: '+91 98450 99887',
    patientAge: '45',
    patientGender: 'Male',
    structuredIdentifier: 'PLR-HEM-Z1-1001-C',
    labTestCode: 'CBC',
    routingZone: 'Z1',
    priority: 'Critical',
    clinicalDescription: 'Acute leukemia suspected. Extreme thrombocytopenia (platelet count 12,000/uL).'
  });

  const [validation, setValidation] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Live validation on identifier change
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (!formData.structuredIdentifier.trim()) {
        setValidation(null);
        return;
      }
      setIsValidating(true);
      try {
        const res = await api.simulateVerification(formData.structuredIdentifier.trim());
        if (active && res.success) {
          setValidation(res.report);
          // If metadata is extracted, sync priority and zone if matching
          if (res.report.metadata) {
            setFormData(prev => ({
              ...prev,
              routingZone: res.report.metadata.zone?.code || prev.routingZone,
              priority: res.report.metadata.priority?.level || prev.priority
            }));
          }
        }
      } catch (err) {
        if (active) setValidation(null);
      } finally {
        if (active) setIsValidating(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [formData.structuredIdentifier]);

  function handleTemplateSelect(tmpl) {
    setFormData(prev => ({
      ...prev,
      structuredIdentifier: tmpl.id,
      labTestCode: tmpl.testCode,
      routingZone: tmpl.zone,
      priority: tmpl.priority,
      clinicalDescription: tmpl.desc
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await api.submitReport(formData);
      if (res.success) {
        setSubmissionResult(res);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit report. Please review identifier grammar.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Requisition Ingestion Portal
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <FlaskConical className="w-6 h-6 text-teal-600" />
            Pathology Specimen Submission & Automata Verification
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time Deterministic Finite Automaton (DFA) syntax parsing, five-category classification, and intelligent dispatch.
          </p>
        </div>

        {/* Template Quick Fills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 flex-shrink-0">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 flex-shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Presets:
          </span>
          {SAMPLE_TEMPLATES.map((tmpl, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleTemplateSelect(tmpl)}
              className="text-xs px-2.5 py-1.5 bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-teal-800 border border-slate-200 hover:border-teal-300 rounded-xl font-bold transition-all shadow-2xs flex-shrink-0"
            >
              {tmpl.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-sm flex items-start gap-3 shadow-sm">
          <AlertCircle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Requisition Intake Rejected</div>
            <div className="mt-0.5 text-xs text-rose-700">{errorMsg}</div>
          </div>
        </div>
      )}

      {/* Main Grid: Form Left, Automata Scope Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Form Container (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Section A: Patient & Reporter Info */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                <User className="w-4 h-4 text-teal-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  1. Clinical Reporter & Patient Identity
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Physician / Reporter Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.reporterName}
                    onChange={e => setFormData({ ...formData, reporterName: e.target.value })}
                    className="health-input font-medium"
                    placeholder="Dr. Rajesh Sharma"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Contact Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.reporterEmail}
                    onChange={e => setFormData({ ...formData, reporterEmail: e.target.value })}
                    className="health-input font-medium"
                    placeholder="reporter@pathlab.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Patient Age
                  </label>
                  <input
                    type="number"
                    value={formData.patientAge}
                    onChange={e => setFormData({ ...formData, patientAge: e.target.value })}
                    className="health-input font-medium"
                    placeholder="45"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Patient Gender
                  </label>
                  <select
                    value={formData.patientGender}
                    onChange={e => setFormData({ ...formData, patientGender: e.target.value })}
                    className="health-input font-medium bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section B: Structured Identifier & Automata Input */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-teal-600" />
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    2. Structured Report Identifier (DFA Verified) *
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-teal-700 font-bold bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                  PLR-[CAT]-Z[ZONE]-[0000]-[P]
                </span>
              </div>

              <div>
                <input
                  type="text"
                  required
                  value={formData.structuredIdentifier}
                  onChange={e => setFormData({ ...formData, structuredIdentifier: e.target.value })}
                  className={`w-full px-4 py-3 text-base font-mono font-bold tracking-wider border-2 rounded-xl focus:outline-none transition-all shadow-inner ${
                    validation?.isValid
                      ? 'border-emerald-500 bg-emerald-50/20 text-slate-900 focus:ring-4 focus:ring-emerald-500/20'
                      : validation?.isValid === false
                      ? 'border-rose-500 bg-rose-50/20 text-rose-900 focus:ring-4 focus:ring-rose-500/20'
                      : 'border-slate-300 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20'
                  }`}
                  placeholder="PLR-HEM-Z1-1001-C"
                />
                
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    Dept (<code className="font-mono text-teal-700">HEM|BIO|HIS|MIC|IMM</code>), Zone (<code className="font-mono text-teal-700">Z1-Z5</code>), Priority (<code className="font-mono text-teal-700">C|U|R</code>)
                  </span>
                  <span className="font-mono font-bold text-slate-400">
                    {formData.structuredIdentifier.length}/17 chars
                  </span>
                </div>
              </div>

              {/* Lab Test Code and Zone Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Clinical Test Code
                  </label>
                  <select
                    value={formData.labTestCode}
                    onChange={e => setFormData({ ...formData, labTestCode: e.target.value })}
                    className="health-input font-mono font-bold text-xs"
                  >
                    <option value="CBC">CBC (Hematology)</option>
                    <option value="HGB">HGB (Hemoglobin)</option>
                    <option value="PLT">PLT (Platelets)</option>
                    <option value="PT_INR">PT_INR (Coagulation)</option>
                    <option value="GLU_FAST">GLU_FAST (Glucose Fasting)</option>
                    <option value="HBA1C">HBA1C (HbA1c)</option>
                    <option value="LFT">LFT (Liver Function)</option>
                    <option value="KFT_RFT">KFT_RFT (Kidney Function)</option>
                    <option value="BX_EXCISION">BX_EXCISION (Tissue Biopsy)</option>
                    <option value="TISSUE_HISTO">TISSUE_HISTO (Histology)</option>
                    <option value="CULT_BLD">CULT_BLD (Blood Culture)</option>
                    <option value="ANTIBIO_SENS">ANTIBIO_SENS (Sensitivity)</option>
                    <option value="ANA_TITER">ANA_TITER (Autoantibodies)</option>
                    <option value="HIV_AG_AB">HIV_AG_AB (Viral Serology)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Routing Zone
                  </label>
                  <select
                    value={formData.routingZone}
                    onChange={e => setFormData({ ...formData, routingZone: e.target.value })}
                    className="health-input font-bold text-xs"
                  >
                    <option value="Z1">Z1 - ICU & Critical Care</option>
                    <option value="Z2">Z2 - Inpatient Wards</option>
                    <option value="Z3">Z3 - Outpatient Clinic</option>
                    <option value="Z4">Z4 - Surgical Suites</option>
                    <option value="Z5">Z5 - Satellite Clinic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Urgency Tier
                  </label>
                  <select
                    value={formData.priority}
                    onChange={e => setFormData({ ...formData, priority: e.target.value })}
                    className="health-input font-bold text-xs"
                  >
                    <option value="Critical">Critical (Immediate SLA)</option>
                    <option value="Urgent">Urgent (4hr SLA)</option>
                    <option value="Routine">Routine (24hr SLA)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section C: Clinical Description */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-bold text-slate-700">
                Clinical Observations, Panic Findings & Specimen Notes
              </label>
              <textarea
                rows={3}
                value={formData.clinicalDescription}
                onChange={e => setFormData({ ...formData, clinicalDescription: e.target.value })}
                className="health-input font-medium"
                placeholder="Enter detailed clinical impressions..."
              />
            </div>

            {/* Action Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || (validation && !validation.isValid)}
                className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center gap-2.5 transition-all shadow-md ${
                  validation?.isValid
                    ? 'bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 text-white shadow-teal-900/20 hover:shadow-lg'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300'
                }`}
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Verifying Automata & Dispatching Specimen...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Submit & Dispatch Specimen Requisition
                  </>
                )}
              </button>
            </div>

          </form>
        </div>

        {/* Live Academic Automata Scope Panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                Live Automata Verification Scope
              </h2>
              {isValidating ? (
                <span className="text-[11px] text-teal-600 animate-pulse font-bold">Scanning tape...</span>
              ) : validation?.agreement ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  DFA & Regex Agreed
                </span>
              ) : validation ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-800 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-300">
                  <AlertCircle className="w-3 h-3 text-rose-600" />
                  Grammar Invalid
                </span>
              ) : null}
            </div>

            {/* Validation Breakdown Status */}
            {validation ? (
              <div className="space-y-3">
                
                {/* Method 1: DFA */}
                <div className={`p-3.5 rounded-xl border text-xs ${
                  validation.dfa.accepted ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'
                }`}>
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${validation.dfa.accepted ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`}></span>
                      DFA State Machine Output
                    </span>
                    <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-800">
                      Final: {validation.dfa.finalState}
                    </span>
                  </div>
                  <div className="mt-1.5 text-slate-700 leading-snug">
                    {validation.dfa.accepted
                      ? `Accepted in ${validation.dfa.totalSteps} deterministic state transitions.`
                      : validation.dfa.errorReason}
                  </div>
                </div>

                {/* Method 2: Regex */}
                <div className={`p-3.5 rounded-xl border text-xs ${
                  validation.regex.valid ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'
                }`}>
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${validation.regex.valid ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                      Equivalent Regular Expression
                    </span>
                    <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-800">
                      {validation.regex.valid ? 'MATCH' : 'NO_MATCH'}
                    </span>
                  </div>
                  <div className="mt-1.5 font-mono text-[10px] text-slate-500 truncate bg-white/80 p-1.5 rounded border border-slate-200">
                    {validation.regex.pattern}
                  </div>
                </div>

                {/* Extracted Metadata Grid */}
                {validation.metadata && (
                  <div className="bg-slate-50/90 rounded-xl p-3.5 border border-slate-200 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Grammatical Token Resolution
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Category</span>
                        <span className="font-bold text-teal-800 text-xs">{validation.metadata.category?.name}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Routing Zone</span>
                        <span className="font-bold text-slate-800 text-xs">{validation.metadata.zone?.code} ({validation.metadata.zone?.tier.split(' ')[0]})</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Serial Sequence</span>
                        <span className="font-mono font-bold text-slate-800 text-xs">#{validation.metadata.serialNumber}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                        <span className="text-slate-400 block text-[10px] uppercase font-bold">Priority Tier</span>
                        <span className={`font-bold text-xs ${
                          validation.metadata.priority?.level === 'Critical' ? 'text-rose-600' :
                          validation.metadata.priority?.level === 'Urgent' ? 'text-amber-600' : 'text-slate-700'
                        }`}>
                          {validation.metadata.priority?.level} (SLA: {validation.metadata.priority?.maxSlaHours}h)
                        </span>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs space-y-2">
                <Cpu className="w-8 h-8 text-slate-300 mx-auto" />
                <p>Type an identifier above to observe live DFA transitions and regex equivalence.</p>
              </div>
            )}
          </div>

          {/* Submission Success Card */}
          {submissionResult && (
            <div className="bg-gradient-to-br from-navy-900 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 space-y-4 animate-in fade-in zoom-in-95">
              <div className="flex items-center gap-2 text-teal-300 font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-teal-400" />
                Specimen Requisition Dispatched
              </div>

              <div>
                <div className="text-[11px] text-slate-400 font-medium">Unique Tracking Identifier:</div>
                <div className="text-2xl font-mono font-extrabold text-white tracking-wider mt-0.5">
                  {submissionResult.report.trackingId}
                </div>
              </div>

              <div className="bg-navy-950/80 rounded-xl p-3.5 text-xs space-y-2 border border-slate-800">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Current Status:</span>
                  <StatusBadge status={submissionResult.report.status} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Assigned Pathologist:</span>
                  <span className="font-bold text-white">
                    {submissionResult.report.assignedHandlerName ? `Dr. ${submissionResult.report.assignedHandlerName}` : 'Central Triage'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Category / Dept:</span>
                  <span className="font-bold text-teal-300">{submissionResult.report.categoryName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Assigned Priority:</span>
                  <PriorityBadge priority={submissionResult.report.priority} />
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/50">
                {submissionResult.report.decisionReason}
              </p>

              <button
                type="button"
                onClick={() => onNavigateToTrack && onNavigateToTrack(submissionResult.report.trackingId)}
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-cyan-400 hover:from-teal-400 hover:to-cyan-300 text-navy-950 font-extrabold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-md"
              >
                Track Lifecycle Stage Progression
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
