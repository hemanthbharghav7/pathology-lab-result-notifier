/**
 * EQUIVALENT REGULAR EXPRESSION VALIDATOR & DFA AGREEMENT ENGINE
 * 
 * Equivalent Regular Expression:
 * ^PLR-(HEM|BIO|HIS|MIC|IMM)-Z[1-5]-[0-9]{4}-[CUR]$
 * 
 * Language Equivalence:
 * L(Regex) = L(DFA)
 * 
 * Every report submission runs both engines and formally verifies agreement.
 */

const { simulateDFA } = require('./dfa');

// Exact equivalent regular expression for the formal grammar
const IDENTIFIER_REGEX = /^PLR-(HEM|BIO|HIS|MIC|IMM)-Z[1-5]-[0-9]{4}-[CUR]$/;

// Detailed regex pattern breakdown for educational and verification display
const REGEX_COMPONENTS = [
  { part: '^PLR-', description: 'Mandatory prefix "PLR-" identifying Pathology Lab Report' },
  { part: '(HEM|BIO|HIS|MIC|IMM)', description: 'Exact 5 medical categories: Hematology, Biochemistry, Histopathology, Microbiology, Immunology' },
  { part: '-Z[1-5]', description: 'Routing Zone indicator delimiter and valid zone number 1 through 5' },
  { part: '-[0-9]{4}', description: 'Four-digit numeric report sequence/serial number' },
  { part: '-[CUR]$', description: 'Priority classification flag: C (Critical), U (Urgent), R (Routine) at string end' }
];

/**
 * Validates an identifier string against the equivalent Regular Expression.
 * @param {string} input - Identifier string to test
 * @returns {object} Validation result
 */
function validateRegex(input) {
  if (typeof input !== 'string') {
    return {
      valid: false,
      input: String(input || ''),
      regexPattern: IDENTIFIER_REGEX.source,
      matches: null,
      errorReason: 'Input must be a valid string'
    };
  }

  const str = input.trim();
  const match = str.match(IDENTIFIER_REGEX);

  return {
    valid: !!match,
    input: str,
    regexPattern: IDENTIFIER_REGEX.source,
    matches: match ? {
      full: match[0],
      categoryCode: match[1],
      zoneCode: str.split('-')[2],
      serialNumber: str.split('-')[3],
      priorityCode: str.split('-')[4]
    } : null,
    errorReason: match ? null : 'Failed to match equivalent regular expression pattern ^PLR-(HEM|BIO|HIS|MIC|IMM)-Z[1-5]-[0-9]{4}-[CUR]$'
  };
}

/**
 * Runs both DFA simulation and Regex validation in parallel, verifies agreement,
 * and produces a comprehensive academic validation verdict.
 * @param {string} input - Identifier string to check
 * @returns {object} Agreement and validation report
 */
function verifyIdentifier(input) {
  const dfaResult = simulateDFA(input);
  const regexResult = validateRegex(input);

  const agreement = dfaResult.accepted === regexResult.valid;
  const engineIntegrity = agreement ? 'VERIFIED_AGREEMENT' : 'CRITICAL_ENGINE_DISAGREEMENT';

  return {
    input,
    isValid: dfaResult.accepted && regexResult.valid,
    agreement,
    engineIntegrity,
    dfa: {
      accepted: dfaResult.accepted,
      finalState: dfaResult.finalState,
      totalSteps: dfaResult.totalSteps,
      errorReason: dfaResult.errorReason,
      errorIndex: dfaResult.errorIndex,
      steps: dfaResult.steps
    },
    regex: {
      valid: regexResult.valid,
      pattern: regexResult.regexPattern,
      matches: regexResult.matches,
      errorReason: regexResult.errorReason
    },
    metadata: dfaResult.metadata,
    components: REGEX_COMPONENTS,
    timestamp: new Date().toISOString()
  };
}

module.exports = {
  IDENTIFIER_REGEX,
  REGEX_COMPONENTS,
  validateRegex,
  verifyIdentifier
};

