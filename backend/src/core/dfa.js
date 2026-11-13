/**
 * DETERMINISTIC FINITE AUTOMATON (DFA) ENGINE
 * Formal Definition for Pathology Lab Report Identifiers:
 * M = (Q, Σ, δ, q0, F)
 * 
 * Formal Specification:
 * Language L(M) = { "PLR-" + CAT + "-Z" + ZONE + "-" + SERIAL + "-" + PRIORITY }
 * where:
 *   CAT in { "HEM", "BIO", "HIS", "MIC", "IMM" }
 *   ZONE in { '1', '2', '3', '4', '5' }
 *   SERIAL in [0-9]{4}
 *   PRIORITY in { 'C', 'U', 'R' }
 */

// Formal Alphabet Σ
const ALPHABET = [
  'P', 'L', 'R', 'H', 'E', 'M', 'B', 'I', 'O', 'S', 'C', 'U',
  'Z', '1', '2', '3', '4', '5', '0', '6', '7', '8', '9', '-'
];

// Formal States Q
const STATES = {
  q0: 'Initial State: Awaiting start of identifier (expecting "P")',
  q1: 'Seen "P"',
  q2: 'Seen "PL"',
  q3: 'Seen "PLR"',
  q4: 'Seen "PLR-", awaiting category start ("H", "B", "M", "I")',
  
  // Category branching: Deterministic prefix routing
  q_H: 'Seen "PLR-H" (candidate for HEM or HIS)',
  q_HE: 'Seen "PLR-HE"',
  q_HEM: 'Seen "PLR-HEM" (Hematology accepted)',
  
  q_HI: 'Seen "PLR-HI"',
  q_HIS: 'Seen "PLR-HIS" (Histopathology accepted)',
  
  q_B: 'Seen "PLR-B"',
  q_BI: 'Seen "PLR-BI"',
  q_BIO: 'Seen "PLR-BIO" (Biochemistry accepted)',
  
  q_M: 'Seen "PLR-M"',
  q_MI: 'Seen "PLR-MI"',
  q_MIC: 'Seen "PLR-MIC" (Microbiology accepted)',
  
  q_I: 'Seen "PLR-I"',
  q_IM: 'Seen "PLR-IM"',
  q_IMM: 'Seen "PLR-IMM" (Immunology accepted)',
  
  // Routing Zone delimiter and identification
  q_dash1: 'Seen category and delimiter "-", awaiting zone indicator "Z"',
  q_zone_Z: 'Seen "Z", awaiting zone digit (1, 2, 3, 4, 5)',
  q_zone_valid: 'Seen valid zone (Z1-Z5), awaiting delimiter "-"',
  
  // Serial number (exact 4 digits)
  q_dash2: 'Seen delimiter "-", awaiting 1st serial digit [0-9]',
  q_d1: 'Seen 1st serial digit, awaiting 2nd serial digit [0-9]',
  q_d2: 'Seen 2nd serial digit, awaiting 3rd serial digit [0-9]',
  q_d3: 'Seen 3rd serial digit, awaiting 4th serial digit [0-9]',
  q_d4: 'Seen 4th serial digit, awaiting delimiter "-"',
  
  // Priority indicator
  q_dash3: 'Seen delimiter "-", awaiting priority flag ("C", "U", "R")',
  q_accept: 'Accepting State: Identifier fully validated and compliant',
  q_trap: 'Trap / Dead State: Malformed identifier detected'
};

const INITIAL_STATE = 'q0';
const ACCEPTING_STATES = ['q_accept'];

// Transition function δ: Q x Σ -> Q
const TRANSITION_TABLE = {
  q0: { 'P': 'q1' },
  q1: { 'L': 'q2' },
  q2: { 'R': 'q3' },
  q3: { '-': 'q4' },
  q4: {
    'H': 'q_H',
    'B': 'q_B',
    'M': 'q_M',
    'I': 'q_I'
  },
  
  // Hematology vs Histopathology deterministic resolution
  q_H: {
    'E': 'q_HE',
    'I': 'q_HI'
  },
  q_HE: { 'M': 'q_HEM' },
  q_HEM: { '-': 'q_dash1' },
  
  q_HI: { 'S': 'q_HIS' },
  q_HIS: { '-': 'q_dash1' },
  
  // Biochemistry
  q_B: { 'I': 'q_BI' },
  q_BI: { 'O': 'q_BIO' },
  q_BIO: { '-': 'q_dash1' },
  
  // Microbiology
  q_M: { 'I': 'q_MI' },
  q_MI: { 'C': 'q_MIC' },
  q_MIC: { '-': 'q_dash1' },
  
  // Immunology
  q_I: { 'M': 'q_IM' },
  q_IM: { 'M': 'q_IMM' },
  q_IMM: { '-': 'q_dash1' },
  
  // Zone transitions
  q_dash1: { 'Z': 'q_zone_Z' },
  q_zone_Z: {
    '1': 'q_zone_valid',
    '2': 'q_zone_valid',
    '3': 'q_zone_valid',
    '4': 'q_zone_valid',
    '5': 'q_zone_valid'
  },
  q_zone_valid: { '-': 'q_dash2' },
  
  // 4-digit serial number transitions
  q_dash2: {
    '0': 'q_d1', '1': 'q_d1', '2': 'q_d1', '3': 'q_d1', '4': 'q_d1',
    '5': 'q_d1', '6': 'q_d1', '7': 'q_d1', '8': 'q_d1', '9': 'q_d1'
  },
  q_d1: {
    '0': 'q_d2', '1': 'q_d2', '2': 'q_d2', '3': 'q_d2', '4': 'q_d2',
    '5': 'q_d2', '6': 'q_d2', '7': 'q_d2', '8': 'q_d2', '9': 'q_d2'
  },
  q_d2: {
    '0': 'q_d3', '1': 'q_d3', '2': 'q_d3', '3': 'q_d3', '4': 'q_d3',
    '5': 'q_d3', '6': 'q_d3', '7': 'q_d3', '8': 'q_d3', '9': 'q_d3'
  },
  q_d3: {
    '0': 'q_d4', '1': 'q_d4', '2': 'q_d4', '3': 'q_d4', '4': 'q_d4',
    '5': 'q_d4', '6': 'q_d4', '7': 'q_d4', '8': 'q_d4', '9': 'q_d4'
  },
  q_d4: { '-': 'q_dash3' },
  
  // Priority flag transitions
  q_dash3: {
    'C': 'q_accept',
    'U': 'q_accept',
    'R': 'q_accept'
  },
  
  // Final accepting state has no outgoing valid transitions (end of identifier)
  q_accept: {},
  q_trap: {}
};

/**
 * Executes a deterministic step-by-step simulation of the DFA on the input string.
 * @param {string} input - Identifier string to validate
 * @returns {object} Simulation report including steps, accepted boolean, and diagnosis
 */
function simulateDFA(input) {
  if (typeof input !== 'string') {
    return {
      accepted: false,
      input: String(input || ''),
      finalState: 'q_trap',
      isAcceptingState: false,
      steps: [],
      errorReason: 'Input must be a valid non-empty string',
      errorIndex: 0
    };
  }

  const str = input.trim();
  let currentState = INITIAL_STATE;
  const steps = [];
  let errorReason = null;
  let errorIndex = -1;

  for (let i = 0; i < str.length; i++) {
    const symbol = str[i];
    const transitionsFromCurrent = TRANSITION_TABLE[currentState] || {};
    const nextState = transitionsFromCurrent[symbol] || 'q_trap';

    steps.push({
      step: i + 1,
      fromState: currentState,
      fromStateDesc: STATES[currentState],
      symbol: symbol,
      toState: nextState,
      toStateDesc: STATES[nextState] || 'Trap State',
      isValidTransition: nextState !== 'q_trap'
    });

    if (nextState === 'q_trap') {
      errorIndex = i;
      const expectedSymbols = Object.keys(transitionsFromCurrent);
      errorReason = `Invalid symbol '${symbol}' at position ${i + 1}. Expected: ${
        expectedSymbols.length > 0 ? expectedSymbols.map(s => `'${s}'`).join(', ') : 'end of input'
      }. Reached dead/trap state from '${currentState}'.`;
      currentState = 'q_trap';
      break;
    }

    currentState = nextState;
  }

  const isAccepting = ACCEPTING_STATES.includes(currentState);

  if (!isAccepting && !errorReason) {
    const transitionsFromCurrent = TRANSITION_TABLE[currentState] || {};
    const expectedSymbols = Object.keys(transitionsFromCurrent);
    errorIndex = str.length;
    errorReason = `Incomplete identifier. Finished at non-accepting state '${currentState}'. Expected additional input: ${
      expectedSymbols.map(s => `'${s}'`).join(', ')
    }.`;
  }

  // Extract structured metadata if accepted
  let metadata = null;
  if (isAccepting) {
    const parts = str.split('-');
    const categoryMap = {
      'HEM': { code: 'HEM', name: 'Hematology', dept: 'Department of Hematology' },
      'BIO': { code: 'BIO', name: 'Biochemistry', dept: 'Department of Clinical Biochemistry' },
      'HIS': { code: 'HIS', name: 'Histopathology', dept: 'Department of Surgical Pathology & Histology' },
      'MIC': { code: 'MIC', name: 'Microbiology', dept: 'Department of Medical Microbiology' },
      'IMM': { code: 'IMM', name: 'Immunology', dept: 'Department of Immunology & Serology' }
    };
    const zoneMap = {
      'Z1': { code: 'Z1', name: 'Emergency & Critical Care ICU', tier: 'Urgent/Critical Primary' },
      'Z2': { code: 'Z2', name: 'Inpatient Medical Wards', tier: 'General Inpatient' },
      'Z3': { code: 'Z3', name: 'Outpatient Diagnostic Center', tier: 'Routine Ambulatory' },
      'Z4': { code: 'Z4', name: 'Surgical & Oncology Suites', tier: 'Specialized Clinical' },
      'Z5': { code: 'Z5', name: 'Regional & Satellite Clinics', tier: 'Remote Facility' }
    };
    const priorityMap = {
      'C': { code: 'C', level: 'Critical', weight: 3, alert: true, maxSlaHours: 1 },
      'U': { code: 'U', level: 'Urgent', weight: 2, alert: false, maxSlaHours: 4 },
      'R': { code: 'R', level: 'Routine', weight: 1, alert: false, maxSlaHours: 24 }
    };

    metadata = {
      category: categoryMap[parts[1]],
      zone: zoneMap[parts[2]],
      serialNumber: parts[3],
      priority: priorityMap[parts[4]]
    };
  }

  return {
    accepted: isAccepting,
    input: str,
    finalState: currentState,
    isAcceptingState: isAccepting,
    steps,
    totalSteps: steps.length,
    errorReason,
    errorIndex,
    metadata
  };
}

module.exports = {
  ALPHABET,
  STATES,
  INITIAL_STATE,
  ACCEPTING_STATES,
  TRANSITION_TABLE,
  simulateDFA
};

