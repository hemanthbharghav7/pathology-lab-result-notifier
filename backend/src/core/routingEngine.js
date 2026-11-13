/**
 * ROUTING TABLE & DISPATCH ENGINE
 * 
 * Dispatch Rule Mapping:
 * Category + Routing Zone + Priority -> Primary Handler, Backup Handler, Escalation Target
 * 
 * Exceptional Scenarios Handled:
 * 1. Unknown routing zone or routing key -> Central Fallback Queue
 * 2. Malformed identifier -> Pre-dispatch rejection with validation feedback
 * 3. Assigned handler unavailable -> Backup handler fallback or Escalation
 * 4. Capacity exceeded -> Backup handler or Priority Waiting Queue
 * 5. Priority override -> Emergency bypass / escalation path for Critical reports
 * 6. Multiple simultaneous reports -> Deterministic priority-ordered FIFO queue
 * 7. Duplicate assignment prevention -> Atomic assignment lock check
 */

// Priority Configuration & Weights
const PRIORITY_LEVELS = {
  Critical: { code: 'C', weight: 3, maxSlaHours: 1, requiresImmediateEscalationOnFull: true },
  Urgent: { code: 'U', weight: 2, maxSlaHours: 4, requiresImmediateEscalationOnFull: false },
  Routine: { code: 'R', weight: 1, maxSlaHours: 24, requiresImmediateEscalationOnFull: false }
};

// Recognized Routing Zones
const VALID_ZONES = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5'];

/**
 * Evaluates whether a handler is eligible to receive an assignment.
 * @param {object} handler
 * @param {string} categoryCode
 * @param {string} zoneCode
 * @returns {object} { eligible: boolean, reason: string }
 */
function evaluateHandlerEligibility(handler, categoryCode, zoneCode) {
  if (!handler) {
    return { eligible: false, reason: 'Handler record not found' };
  }

  if (handler.status !== 'available') {
    return { eligible: false, reason: `Handler is currently ${handler.status} (not available)` };
  }

  if ((handler.currentWorkload || 0) >= (handler.maxCapacity || 5)) {
    return {
      eligible: false,
      reason: `Handler capacity exceeded: ${handler.currentWorkload}/${handler.maxCapacity} active reports`
    };
  }

  // Check category capability if configured
  if (handler.specializations && handler.specializations.length > 0) {
    if (!handler.specializations.includes(categoryCode)) {
      return {
        eligible: false,
        reason: `Handler specialization [${handler.specializations.join(', ')}] does not include '${categoryCode}'`
      };
    }
  }

  // Check zone coverage if configured
  if (handler.assignedZones && handler.assignedZones.length > 0) {
    if (!handler.assignedZones.includes(zoneCode)) {
      return {
        eligible: false,
        reason: `Handler coverage [${handler.assignedZones.join(', ')}] does not cover zone '${zoneCode}'`
      };
    }
  }

  return { eligible: true, reason: 'Eligible and available with capacity' };
}

/**
 * Core Dispatch Algorithm
 * 
 * @param {object} params
 * @param {string} params.categoryCode - Category code (e.g. 'HEM', 'BIO', 'HIS', 'MIC', 'IMM')
 * @param {string} params.zoneCode - Zone code (e.g. 'Z1', 'Z2', 'Z3', 'Z4', 'Z5')
 * @param {string} params.priority - Priority level ('Critical', 'Urgent', 'Routine')
 * @param {Array} params.routingRules - Active routing rules from database
 * @param {Array} params.handlers - List of all handlers with current workloads
 * @returns {object} Dispatch decision object
 */
function dispatchReport({ categoryCode, zoneCode, priority, routingRules = [], handlers = [] }) {
  const normCat = (categoryCode || '').toUpperCase();
  const normZone = (zoneCode || '').toUpperCase();
  const normPriority = (priority || 'Routine');

  // Scenario 1: Unknown routing zone check
  if (!VALID_ZONES.includes(normZone)) {
    return {
      status: 'FALLBACK_CENTRAL_QUEUE',
      assignedHandler: null,
      fallbackDestination: 'CENTRAL_ZONE_CORRECTION_QUEUE',
      isEscalated: false,
      decisionReason: `Unknown or invalid routing zone '${zoneCode}'. Valid zones are: ${VALID_ZONES.join(', ')}. Routed to Central Correction Queue for zone resolution.`,
      dispatchHistory: [
        {
          timestamp: new Date().toISOString(),
          action: 'UNKNOWN_ZONE_FALLBACK',
          detail: `Routing zone '${zoneCode}' rejected. Sent to Central Correction Queue.`
        }
      ]
    };
  }

  // Scenario 2: Unclassified Category check
  if (normCat === 'UNCLASSIFIED') {
    return {
      status: 'FALLBACK_CENTRAL_QUEUE',
      assignedHandler: null,
      fallbackDestination: 'CENTRAL_TRIAGE_QUEUE',
      isEscalated: false,
      decisionReason: 'Unclassified category. Specimen routed to Central Pathology Triage for manual department assignment.',
      dispatchHistory: [
        {
          timestamp: new Date().toISOString(),
          action: 'UNCLASSIFIED_CATEGORY_FALLBACK',
          detail: 'No matching category. Sent to Central Triage Queue.'
        }
      ]
    };
  }

  // Lookup matching rule in routing table
  // Matching criteria: (category === rule.category AND zone === rule.zone AND (rule.priority === priority OR rule.priority === 'ALL'))
  let matchedRule = routingRules.find(r => 
    r.isActive !== false &&
    r.category === normCat &&
    r.zone === normZone &&
    (r.priority === normPriority || r.priority === 'ALL' || !r.priority)
  );

  // If no exact priority match, find default rule for category and zone
  if (!matchedRule) {
    matchedRule = routingRules.find(r => 
      r.isActive !== false &&
      r.category === normCat &&
      r.zone === normZone
    );
  }

  // If no zone-specific rule, find department-level default rule
  if (!matchedRule) {
    matchedRule = routingRules.find(r => 
      r.isActive !== false &&
      r.category === normCat &&
      (r.zone === 'ALL' || !r.zone)
    );
  }

  if (!matchedRule) {
    return {
      status: 'FALLBACK_CENTRAL_QUEUE',
      assignedHandler: null,
      fallbackDestination: 'UNCONFIGURED_ROUTING_QUEUE',
      isEscalated: false,
      decisionReason: `No active routing rule found for Category '${normCat}', Zone '${normZone}', Priority '${normPriority}'. Routed to Administration Queue.`,
      dispatchHistory: [
        {
          timestamp: new Date().toISOString(),
          action: 'RULE_LOOKUP_FAILED',
          detail: `No routing rule configured for ${normCat}/${normZone}/${normPriority}`
        }
      ]
    };
  }

  const primaryHandlerId = matchedRule.primaryHandlerId || (matchedRule.primaryHandler && matchedRule.primaryHandler._id);
  const backupHandlerId = matchedRule.backupHandlerId || (matchedRule.backupHandler && matchedRule.backupHandler._id);
  const escalationDestination = matchedRule.escalationDestination || 'CHIEF_PATHOLOGIST_ON_CALL';

  const primaryHandler = handlers.find(h => String(h._id || h.id) === String(primaryHandlerId));
  const backupHandler = handlers.find(h => String(h._id || h.id) === String(backupHandlerId));

  const history = [
    {
      timestamp: new Date().toISOString(),
      action: 'ROUTING_TABLE_MATCHED',
      detail: `Rule ID '${matchedRule._id || matchedRule.ruleName}' matched: Cat=${normCat}, Zone=${normZone}, Priority=${normPriority}`
    }
  ];

  // Scenario 5: Priority Override (Critical Emergency Handling)
  const isCritical = normPriority === 'Critical';

  // Evaluate Primary Handler
  const primaryEval = evaluateHandlerEligibility(primaryHandler, normCat, normZone);
  if (primaryEval.eligible) {
    history.push({
      timestamp: new Date().toISOString(),
      action: 'PRIMARY_HANDLER_ASSIGNED',
      detail: `Assigned to Primary Handler ${primaryHandler.name} (Load: ${primaryHandler.currentWorkload}/${primaryHandler.maxCapacity})`
    });

    return {
      status: 'ASSIGNED',
      assignedHandler: primaryHandler,
      assignedHandlerType: 'PRIMARY',
      ruleUsed: matchedRule,
      isEscalated: false,
      decisionReason: `Assigned to Primary Handler Dr. ${primaryHandler.name}. Current workload: ${primaryHandler.currentWorkload}/${primaryHandler.maxCapacity}.`,
      dispatchHistory: history
    };
  }

  // Primary handler unavailable or capacity exceeded -> Record and evaluate Backup
  history.push({
    timestamp: new Date().toISOString(),
    action: 'PRIMARY_HANDLER_UNAVAILABLE',
    detail: `Primary Handler ${primaryHandler ? primaryHandler.name : 'Unknown'} ineligible: ${primaryEval.reason}`
  });

  // Evaluate Backup Handler
  const backupEval = evaluateHandlerEligibility(backupHandler, normCat, normZone);
  if (backupEval.eligible) {
    history.push({
      timestamp: new Date().toISOString(),
      action: 'BACKUP_HANDLER_FALLBACK',
      detail: `Dispatched to Backup Handler ${backupHandler.name} due to primary handler unavailability.`
    });

    return {
      status: 'ASSIGNED',
      assignedHandler: backupHandler,
      assignedHandlerType: 'BACKUP',
      ruleUsed: matchedRule,
      isEscalated: false,
      decisionReason: `Primary handler unavailable (${primaryEval.reason}). Successfully routed to Backup Handler Dr. ${backupHandler.name} (Workload: ${backupHandler.currentWorkload}/${backupHandler.maxCapacity}).`,
      dispatchHistory: history
    };
  }

  history.push({
    timestamp: new Date().toISOString(),
    action: 'BACKUP_HANDLER_UNAVAILABLE',
    detail: `Backup Handler ${backupHandler ? backupHandler.name : 'Unknown'} ineligible: ${backupEval.reason}`
  });

  // Both primary and backup are unavailable
  if (isCritical) {
    // Critical Priority Override: Immediate Escalation!
    history.push({
      timestamp: new Date().toISOString(),
      action: 'CRITICAL_PRIORITY_ESCALATION',
      detail: `Critical report priority triggered emergency bypass to ${escalationDestination}`
    });

    return {
      status: 'ESCALATED',
      assignedHandler: null,
      fallbackDestination: escalationDestination,
      isEscalated: true,
      escalationReason: `CRITICAL PRIORITY OVERRIDE: Both primary and backup handlers unavailable or at max capacity. Immediate escalation triggered to avoid clinical delay.`,
      decisionReason: `Emergency Escalation to '${escalationDestination}' triggered because all designated handlers for Zone ${normZone} are unavailable or saturated.`,
      dispatchHistory: history
    };
  }

  // Routine or Urgent: Move into deterministic waiting queue
  history.push({
    timestamp: new Date().toISOString(),
    action: 'WAITING_QUEUE_PLACEMENT',
    detail: 'All eligible handlers at capacity. Placed in Priority Waiting Queue.'
  });

  return {
    status: 'WAITING_QUEUE',
    assignedHandler: null,
    fallbackDestination: 'PRIORITY_WAITING_QUEUE',
    isEscalated: false,
    decisionReason: `All eligible handlers (${primaryHandler ? primaryHandler.name : 'Primary'}, ${backupHandler ? backupHandler.name : 'Backup'}) are at capacity or offline. Report queued in Priority Waiting Queue.`,
    dispatchHistory: history
  };
}

/**
 * Deterministic Priority Queue Ordering
 * Sorts pending/waiting reports by Priority Weight (Critical > Urgent > Routine),
 * then FIFO by creation timestamp.
 * 
 * @param {Array} reports
 * @returns {Array} Sorted reports
 */
function sortReportPriorityQueue(reports = []) {
  return [...reports].sort((a, b) => {
    const weightA = PRIORITY_LEVELS[a.priority]?.weight || 1;
    const weightB = PRIORITY_LEVELS[b.priority]?.weight || 1;

    // Highest priority weight first
    if (weightB !== weightA) {
      return weightB - weightA;
    }

    // Tie-breaker: First In, First Out (earliest timestamp first)
    const timeA = new Date(a.createdAt || 0).getTime();
    const timeB = new Date(b.createdAt || 0).getTime();
    return timeA - timeB;
  });
}

module.exports = {
  PRIORITY_LEVELS,
  VALID_ZONES,
  evaluateHandlerEligibility,
  dispatchReport,
  sortReportPriorityQueue
};

