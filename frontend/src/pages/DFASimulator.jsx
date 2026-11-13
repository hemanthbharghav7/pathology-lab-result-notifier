import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import {
  Cpu,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  Check
} from 'lucide-react';

const PRESET_EXAMPLES = [
  { label: 'Valid Hematology Critical', value: 'PLR-HEM-Z1-1001-C', desc: 'Valid 17-character sequence' },
  { label: 'Valid Biochemistry Urgent', value: 'PLR-BIO-Z2-2045-U', desc: 'Valid Biochemistry in Zone 2' },
  { label: 'Valid Histopathology Routine', value: 'PLR-HIS-Z3-0492-R', desc: 'Valid Histology in Zone 3' },
  { label: 'Invalid Category Code', value: 'PLR-XYZ-Z1-1001-C', desc: 'Fails at state q4 on "X"' },
  { label: 'Invalid Routing Zone', value: 'PLR-BIO-Z9-2045-U', desc: 'Zone "9" not in Z1-Z5' },
  { label: 'Malformed Serial Digit', value: 'PLR-HIS-Z4-99A9-R', desc: 'Letter "A" where digit required' },
  { label: 'Premature End / Truncated', value: 'PLR-MIC-Z1-88', desc: 'String ended in non-accepting state' }
];

export default function DFASimulator() {
  const [inputStr, setInputStr] = useState('PLR-HEM-Z1-1001-C');
  const [simData, setSimData] = useState(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const playTimerRef = useRef(null);

  async function executeSimulation(str) {
    try {
      const res = await api.simulateDFA(str);
      if (res.success) {
        setSimData(res);
        setCurrentStepIndex(res.result.steps.length);
        setIsPlaying(false);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    }
  }

  useEffect(() => {
    executeSimulation(inputStr);
  }, [inputStr]);

  // Automatic playback handler
  useEffect(() => {
    if (isPlaying) {
      playTimerRef.current = setInterval(() => {
        setCurrentStepIndex(prev => {
          if (!simData?.result?.steps || prev >= simData.result.steps.length) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 700);
    } else {
      clearInterval(playTimerRef.current);
    }
    return () => clearInterval(playTimerRef.current);
  }, [isPlaying, simData]);

  function handleReset() {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  }

  function handleStepForward() {
    if (simData && currentStepIndex < simData.result.steps.length) {
      setCurrentStepIndex(prev => prev + 1);
    }
  }

  const steps = simData?.result?.steps || [];
  const currentStep = currentStepIndex > 0 ? steps[currentStepIndex - 1] : null;
  const currentStateName = currentStep ? currentStep.toState : (simData?.formalDefinition?.q0 || 'q0');
  const isFinished = currentStepIndex === steps.length;
  const isAccepted = isFinished && simData?.result?.accepted;
  const isRejected = isFinished && !simData?.result?.accepted;

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Formal Automata Theory
            </span>
            <span className="text-xs bg-slate-100 text-slate-700 font-mono font-bold px-2.5 py-0.5 rounded-full border border-slate-200">
              M = (Q, &Sigma;, &delta;, q0, F)
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1 flex items-center gap-2.5">
            <Cpu className="w-6 h-6 text-teal-600" />
            Deterministic Finite Automaton (DFA) Interactive Simulator
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Symbol-by-symbol tape simulation verifying structured pathology report identifiers against formal regular grammar.
          </p>
        </div>
      </div>

      {/* Input & Preset Test Vectors */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Input Identifier Tape:
          </label>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex-shrink-0">
              Presets:
            </span>
            {PRESET_EXAMPLES.map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setInputStr(ex.value)}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium border transition-colors flex-shrink-0 ${
                  inputStr === ex.value
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                    : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {ex.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            value={inputStr}
            onChange={e => setInputStr(e.target.value)}
            className="flex-1 px-4 py-2.5 font-mono text-base tracking-wider border-2 border-slate-200 focus:border-teal-500 rounded-xl outline-none"
            placeholder="Enter identifier, e.g. PLR-HEM-Z1-1001-C"
          />
        </div>
      </div>

      {/* Tape Visualizer & Stepper Controls */}
      <div className="bg-navy-900 text-white rounded-2xl p-6 shadow-xl border border-slate-800 space-y-6">
        
        {/* Playback Controls */}
        <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="px-4 py-2 bg-teal-500 hover:bg-teal-400 text-navy-900 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isPlaying ? 'Pause Playback' : 'Play Simulation'}
            </button>

            <button
              onClick={handleStepForward}
              disabled={currentStepIndex >= steps.length}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-40"
            >
              <SkipForward className="w-4 h-4" />
              Next Step
            </button>

            <button
              onClick={handleReset}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs transition-colors"
              title="Reset to q0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="text-xs text-slate-400 font-mono">
            Scanned Symbol: <strong className="text-white">{currentStepIndex}</strong> of <strong className="text-white">{steps.length}</strong>
          </div>
        </div>

        {/* The Automata Tape: Visual Token Stream */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-wider text-teal-400 flex items-center justify-between">
            <span>DFA Input Tape & Scanner Head</span>
            <span>State: <code className="text-white font-bold">{currentStateName}</code></span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-3 px-2 bg-navy-800/80 rounded-xl border border-slate-700/60">
            {inputStr.split('').map((char, idx) => {
              const isCurrent = idx === currentStepIndex - 1;
              const isPast = idx < currentStepIndex - 1;
              return (
                <div
                  key={idx}
                  className={`flex flex-col items-center flex-shrink-0 w-10 h-14 rounded-lg border text-center font-mono transition-all ${
                    isCurrent
                      ? 'bg-teal-500 text-navy-900 border-teal-300 font-extrabold scale-110 shadow-lg ring-2 ring-teal-400'
                      : isPast
                      ? 'bg-navy-900/90 text-teal-300 border-teal-800/60 font-semibold'
                      : 'bg-navy-900 text-slate-500 border-slate-700'
                  }`}
                >
                  <span className="text-[10px] text-slate-400 border-b border-slate-700/50 w-full py-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-lg my-auto">{char}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current State & Transition Inspection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-navy-800/90 rounded-xl p-4 border border-slate-700/60 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Current Machine State</span>
            <div className="text-xl font-mono font-bold text-teal-300">
              {currentStateName}
            </div>
            <p className="text-xs text-slate-300">
              {simData?.formalDefinition?.stateDescriptions?.[currentStateName] || 'Initial or dead state'}
            </p>
          </div>

          <div className="bg-navy-800/90 rounded-xl p-4 border border-slate-700/60 space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Latest Transition Performed</span>
            <div className="text-xl font-mono font-bold text-white">
              {currentStep ? (
                <>
                  &delta;({currentStep.fromState}, '{currentStep.symbol}') &rarr; {currentStep.toState}
                </>
              ) : (
                <span className="text-slate-500">&delta;(q0, &lambda;) awaiting input</span>
              )}
            </div>
            <p className="text-xs text-slate-300 truncate">
              {currentStep ? currentStep.toStateDesc : 'Machine initialized at start state q0.'}
            </p>
          </div>
        </div>

        {/* Verdict Banner on Finish */}
        {isFinished && (
          <div className={`p-4 rounded-xl border flex items-center justify-between text-xs font-semibold ${
            isAccepted
              ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
              : 'bg-rose-950/80 border-rose-500 text-rose-200'
          }`}>
            <div className="flex items-center gap-2.5">
              {isAccepted ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <AlertCircle className="w-5 h-5 text-rose-400" />}
              <div>
                <div className="font-bold text-sm">
                  {isAccepted ? 'IDENTIFIER ACCEPTED BY DFA' : 'IDENTIFIER REJECTED BY DFA'}
                </div>
                <div className="text-xs opacity-90 mt-0.5">
                  {isAccepted
                    ? 'Input string terminated in formal accepting state q_accept. Grammar validated.'
                    : simData?.result?.errorReason}
                </div>
              </div>
            </div>

            <div className="text-right font-mono">
              Final State: <strong className="text-white">{simData?.result?.finalState}</strong>
            </div>
          </div>
        )}

      </div>

      {/* Formal Definition 5-Tuple & Step-by-Step Transition Log Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Formal Automata 5-Tuple (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-2 border-b border-slate-100">
            <BookOpen className="w-4 h-4 text-teal-600" />
            Formal Automata Definition: M
          </h3>

          <div className="space-y-3 text-xs text-slate-700">
            <div>
              <span className="font-mono font-bold text-teal-700 block mb-0.5">1. State Set Q ({simData?.formalDefinition?.Q?.length} States):</span>
              <p className="font-mono text-[11px] text-slate-500 bg-slate-50 p-2 rounded border border-slate-200/80 max-h-24 overflow-y-auto">
                {simData?.formalDefinition?.Q?.join(', ')}
              </p>
            </div>

            <div>
              <span className="font-mono font-bold text-teal-700 block mb-0.5">2. Alphabet &Sigma; ({simData?.formalDefinition?.alphabet?.length} Symbols):</span>
              <p className="font-mono text-[11px] text-slate-500 bg-slate-50 p-2 rounded border border-slate-200/80">
                {simData?.formalDefinition?.alphabet?.join(' ')}
              </p>
            </div>

            <div>
              <span className="font-mono font-bold text-teal-700 block mb-0.5">3. Start State q0:</span>
              <p className="font-mono text-xs font-bold text-slate-800 bg-slate-50 p-1.5 rounded border border-slate-200/80">
                q0 (Initial machine state)
              </p>
            </div>

            <div>
              <span className="font-mono font-bold text-teal-700 block mb-0.5">4. Accepting States F:</span>
              <p className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 p-1.5 rounded border border-emerald-200">
                F = {'{'} q_accept {'}'}
              </p>
            </div>

            <div>
              <span className="font-mono font-bold text-teal-700 block mb-0.5">5. Transition Function &delta;:</span>
              <p className="text-[11px] text-slate-600">
                Deterministic mapping &delta;: Q &times; &Sigma; &rarr; Q where invalid inputs transition directly to dead trap state <code className="font-mono font-bold text-rose-600">q_trap</code>.
              </p>
            </div>
          </div>
        </div>

        {/* Step-by-Step Transition Log Table (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-teal-600" />
              Full Step-by-Step Transition Sequence ({steps.length} Steps)
            </h3>
            <span className="text-xs text-slate-400 font-mono">Execution Trace</span>
          </div>

          <div className="overflow-x-auto max-h-96">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-2.5 px-3">Step #</th>
                  <th className="py-2.5 px-3">Current State</th>
                  <th className="py-2.5 px-3">Input Symbol</th>
                  <th className="py-2.5 px-3">Next State</th>
                  <th className="py-2.5 px-3">Transition Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {steps.map((st, i) => (
                  <tr
                    key={i}
                    className={`transition-colors ${
                      i === currentStepIndex - 1 ? 'bg-teal-50 font-bold' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono text-slate-400">#{st.step}</td>
                    <td className="py-2 px-3 font-mono font-semibold text-slate-700">{st.fromState}</td>
                    <td className="py-2 px-3 font-mono font-extrabold text-teal-700">'{st.symbol}'</td>
                    <td className="py-2 px-3 font-mono font-bold text-slate-900">
                      <span className={`px-1.5 py-0.5 rounded ${st.toState === 'q_accept' ? 'bg-emerald-100 text-emerald-800' : st.toState === 'q_trap' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100'}`}>
                        {st.toState}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-600 text-[11px] truncate max-w-xs">{st.toStateDesc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
}

