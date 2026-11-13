const { simulateDFA, ALPHABET, STATES, INITIAL_STATE, ACCEPTING_STATES, TRANSITION_TABLE } = require('../core/dfa');
const { validateRegex, verifyIdentifier, IDENTIFIER_REGEX, REGEX_COMPONENTS } = require('../core/regexValidator');
const { classifyReport, CATEGORIES, CONFLICT_PRECEDENCE } = require('../core/classifier');
const { dispatchReport } = require('../core/routingEngine');
const { Handler, RoutingRule } = require('../config/db');

exports.simulateDfaEndpoint = async (req, res) => {
  const { identifier } = req.body;
  const result = simulateDFA(identifier || '');

  res.json({
    success: true,
    formalDefinition: {
      Q: Object.keys(STATES),
      alphabet: ALPHABET,
      q0: INITIAL_STATE,
      F: ACCEPTING_STATES,
      stateDescriptions: STATES
    },
    result
  });
};

exports.simulateRegexEndpoint = async (req, res) => {
  const { identifier } = req.body;
  const result = validateRegex(identifier || '');

  res.json({
    success: true,
    pattern: IDENTIFIER_REGEX.source,
    components: REGEX_COMPONENTS,
    result
  });
};

exports.simulateVerificationEndpoint = async (req, res) => {
  const { identifier } = req.body;
  const report = verifyIdentifier(identifier || '');

  res.json({
    success: true,
    report
  });
};

exports.simulateClassificationEndpoint = async (req, res) => {
  const { identifierCategory, testCode, description } = req.body;
  const result = classifyReport({ identifierCategory, testCode, description });

  res.json({
    success: true,
    categories: CATEGORIES,
    precedenceHierarchy: CONFLICT_PRECEDENCE,
    result
  });
};

exports.simulateDispatchEndpoint = async (req, res) => {
  try {
    const {
      categoryCode = 'HEM',
      zoneCode = 'Z1',
      priority = 'Routine',
      mockHandlers,
      mockRules
    } = req.body;

    const rules = mockRules || await RoutingRule.find({ isActive: true });
    const handlers = mockHandlers || await Handler.find({});

    const decision = dispatchReport({
      categoryCode,
      zoneCode,
      priority,
      routingRules: rules,
      handlers
    });

    res.json({
      success: true,
      input: { categoryCode, zoneCode, priority },
      decision
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

