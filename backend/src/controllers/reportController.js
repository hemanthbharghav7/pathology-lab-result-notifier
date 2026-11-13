const { verifyIdentifier } = require('../core/regexValidator');
const { classifyReport, CATEGORIES } = require('../core/classifier');
const { dispatchReport, sortReportPriorityQueue } = require('../core/routingEngine');
const { Report, Handler, RoutingRule, Assignment, StatusHistory, Escalation, User } = require('../config/db');
const { logAudit } = require('../middleware/auditLogger');

// Valid Report Lifecycle States
const VALID_LIFECYCLE_STATES = [
  'Submitted',
  'Validating',
  'Validated',
  'Classified',
  'Pending Assignment',
  'Assigned',
  'Processing',
  'Resolved',
  'Escalated',
  'Rejected',
  'Waiting Queue'
];

// Helper to generate a unique professional hospital Report ID
function generateReportTrackingId() {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `REP-${year}-${randomNum}`;
}

/**
 * Report Submission Controller
 * Implements the 14-step academic submission and dispatch workflow
 */
exports.submitReport = async (req, res, next) => {
  try {
    const {
      reporterName,
      reporterEmail,
      reporterPhone,
      structuredIdentifier,
      labTestCode,
      routingZone,
      priority,
      clinicalDescription,
      patientAge,
      patientGender
    } = req.body;

    // Step 2: Validate mandatory fields
    if (!reporterName || !structuredIdentifier) {
      return res.status(400).json({
        success: false,
        error: 'Mandatory fields missing: reporterName and structuredIdentifier are required.'
      });
    }

    // Steps 3, 4, 5, 6: Execute DFA simulation, Regex validation, and Agreement verification
    const validationVerdict = verifyIdentifier(structuredIdentifier);

    // Step 7: Reject invalid submissions with meaningful diagnosis
    if (!validationVerdict.isValid) {
      // Record rejected submission attempt
      const trackingId = generateReportTrackingId();
      await StatusHistory.create({
        reportId: trackingId,
        fromStatus: 'Validating',
        toStatus: 'Rejected',
        timestamp: new Date().toISOString(),
        changedBy: req.user ? req.user.name : reporterName,
        reason: validationVerdict.dfa.errorReason || validationVerdict.regex.errorReason || 'Grammar validation rejected'
      });

      return res.status(422).json({
        success: false,
        error: 'Structured identifier validation failed',
        trackingId,
        validation: validationVerdict,
        rejectionReason: validationVerdict.dfa.errorReason || 'Identifier rejected by Automata Grammar'
      });
    }

    // Step 8: Five-Category Classification Engine
    const classificationResult = classifyReport({
      identifierCategory: validationVerdict.metadata?.category?.code,
      testCode: labTestCode,
      description: clinicalDescription
    });

    // Step 9: Determine Priority (Derived from validated identifier flag or explicit input)
    const detectedPriority = validationVerdict.metadata?.priority?.level || priority || 'Routine';

    // Step 10 & 11: Perform Routing-Table Lookup & Handler Assignment
    const detectedZone = validationVerdict.metadata?.zone?.code || routingZone || 'Z1';

    // Load active routing rules and all handlers
    const routingRules = await RoutingRule.find({ isActive: true });
    const allHandlers = await Handler.find({});

    const dispatchDecision = dispatchReport({
      categoryCode: classificationResult.categoryCode,
      zoneCode: detectedZone,
      priority: detectedPriority,
      routingRules,
      handlers: allHandlers
    });

    const trackingId = generateReportTrackingId();
    const initialStatus = dispatchDecision.status === 'ASSIGNED' ? 'Assigned' :
                          dispatchDecision.status === 'ESCALATED' ? 'Escalated' :
                          dispatchDecision.status === 'WAITING_QUEUE' ? 'Waiting Queue' : 'Submitted';

    // Step 12: Store Report Record in Database
    const reportData = {
      trackingId,
      reporterName: reporterName.trim(),
      reporterEmail: (reporterEmail || (req.user ? req.user.email : '')).trim(),
      reporterPhone: reporterPhone || '',
      patientAge: patientAge || null,
      patientGender: patientGender || 'Unspecified',
      structuredIdentifier: structuredIdentifier.trim(),
      labTestCode: labTestCode || '',
      category: classificationResult.categoryCode,
      categoryName: classificationResult.category.name,
      routingZone: detectedZone,
      priority: detectedPriority,
      clinicalDescription: clinicalDescription || '',
      status: initialStatus,
      assignedHandlerId: dispatchDecision.assignedHandler ? dispatchDecision.assignedHandler._id : null,
      assignedHandlerName: dispatchDecision.assignedHandler ? dispatchDecision.assignedHandler.name : null,
      assignmentType: dispatchDecision.assignedHandlerType || null,
      fallbackDestination: dispatchDecision.fallbackDestination || null,
      isEscalated: dispatchDecision.isEscalated || false,
      escalationReason: dispatchDecision.escalationReason || null,
      decisionReason: dispatchDecision.decisionReason,
      validationVerdict: {
        isValid: true,
        agreement: validationVerdict.agreement,
        totalSteps: validationVerdict.dfa.totalSteps,
        finalState: validationVerdict.dfa.finalState
      },
      classificationVerdict: {
        categoryCode: classificationResult.categoryCode,
        precedenceRule: classificationResult.precedenceRule,
        reason: classificationResult.reason
      },
      submittedByUserId: req.user ? req.user.id : null,
      createdAt: new Date().toISOString()
    };

    const savedReport = await Report.create(reportData);

    // If assigned to a handler, atomically increment handler's currentWorkload
    if (dispatchDecision.assignedHandler) {
      await Handler.findByIdAndUpdate(dispatchDecision.assignedHandler._id, {
        $inc: { currentWorkload: 1 }
      });

      // Record Assignment record
      await Assignment.create({
        reportId: savedReport._id,
        trackingId: savedReport.trackingId,
        handlerId: dispatchDecision.assignedHandler._id,
        handlerName: dispatchDecision.assignedHandler.name,
        assignmentType: dispatchDecision.assignedHandlerType,
        ruleId: dispatchDecision.ruleUsed ? dispatchDecision.ruleUsed._id : null,
        status: 'Active',
        assignedAt: new Date().toISOString()
      });
    }

    // If escalated, record Escalation record
    if (dispatchDecision.isEscalated) {
      await Escalation.create({
        reportId: savedReport._id,
        trackingId: savedReport.trackingId,
        category: classificationResult.categoryCode,
        priority: detectedPriority,
        routingZone: detectedZone,
        reason: dispatchDecision.escalationReason,
        destination: dispatchDecision.fallbackDestination,
        status: 'OPEN',
        createdAt: new Date().toISOString()
      });
    }

    // Step 13: Record Lifecycle Status History
    await StatusHistory.create({
      reportId: savedReport._id,
      trackingId: savedReport.trackingId,
      fromStatus: 'Submitted',
      toStatus: initialStatus,
      timestamp: new Date().toISOString(),
      changedBy: req.user ? req.user.name : reporterName,
      reason: dispatchDecision.decisionReason
    });

    // Step 14: Audit Logging
    await logAudit({
      action: 'REPORT_SUBMITTED_AND_DISPATCHED',
      actorId: req.user ? req.user.id : 'PUBLIC_REPORTER',
      actorName: reporterName,
      actorRole: req.user ? req.user.role : 'reporter',
      targetEntity: 'REPORT',
      targetId: savedReport._id,
      details: {
        trackingId,
        category: classificationResult.categoryCode,
        status: initialStatus,
        handler: dispatchDecision.assignedHandler?.name
      }
    });

    res.status(201).json({
      success: true,
      message: 'Report submitted and dispatched successfully',
      report: savedReport,
      validation: validationVerdict,
      classification: classificationResult,
      dispatch: dispatchDecision
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Reports with filtering, search and pagination
 */
exports.getAllReports = async (req, res, next) => {
  try {
    const { status, category, zone, priority, search, handlerId } = req.query;
    const query = {};

    if (status && status !== 'ALL') query.status = status;
    if (category && category !== 'ALL') query.category = category;
    if (zone && zone !== 'ALL') query.routingZone = zone;
    if (priority && priority !== 'ALL') query.priority = priority;
    if (handlerId) query.assignedHandlerId = handlerId;

    let reports = await Report.find(query);

    // Reporter role isolation: reporters can only see reports submitted by them or matching their email
    if (req.user && req.user.role === 'reporter') {
      reports = reports.filter(r => 
        (r.submittedByUserId && String(r.submittedByUserId) === String(req.user.id)) ||
        (r.reporterEmail && r.reporterEmail.toLowerCase() === req.user.email.toLowerCase())
      );
    }

    // Text search filter
    if (search) {
      const q = search.toLowerCase().trim();
      reports = reports.filter(r => 
        (r.trackingId && r.trackingId.toLowerCase().includes(q)) ||
        (r.reporterName && r.reporterName.toLowerCase().includes(q)) ||
        (r.structuredIdentifier && r.structuredIdentifier.toLowerCase().includes(q)) ||
        (r.clinicalDescription && r.clinicalDescription.toLowerCase().includes(q))
      );
    }

    // Sort by latest first
    reports.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({
      success: true,
      count: reports.length,
      reports
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get Report by ID or Tracking ID with full processing timeline history
 */
exports.getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;
    let report = await Report.findById(id);

    if (!report) {
      // Try finding by tracking ID
      report = await Report.findOne({ trackingId: id });
    }

    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    // Fetch full status transition timeline history
    const timeline = await StatusHistory.find({ trackingId: report.trackingId });
    timeline.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    // Fetch assigned handler details
    let handler = null;
    if (report.assignedHandlerId) {
      handler = await Handler.findById(report.assignedHandlerId);
    }

    res.json({
      success: true,
      report,
      timeline,
      handler
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Update Report Status (Lifecycle transition)
 */
exports.updateReportStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { newStatus, reason } = req.body;

    if (!newStatus || !VALID_LIFECYCLE_STATES.includes(newStatus)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status '${newStatus}'. Allowed states: ${VALID_LIFECYCLE_STATES.join(', ')}`
      });
    }

    let report = await Report.findById(id);
    if (!report) report = await Report.findOne({ trackingId: id });

    if (!report) {
      return res.status(404).json({ success: false, error: 'Report not found' });
    }

    const previousStatus = report.status;

    // Check if status actually changed
    if (previousStatus === newStatus) {
      return res.json({ success: true, message: 'Status already set to ' + newStatus, report });
    }

    // Workload adjustment when report is Resolved or Escalated away
    if (report.assignedHandlerId && (newStatus === 'Resolved' || newStatus === 'Escalated')) {
      const handler = await Handler.findById(report.assignedHandlerId);
      if (handler && handler.currentWorkload > 0) {
        await Handler.findByIdAndUpdate(report.assignedHandlerId, {
          $inc: { currentWorkload: -1 }
        });
      }
    }

    // Update Report
    const updatedReport = await Report.findByIdAndUpdate(report._id, {
      $set: {
        status: newStatus,
        resolvedAt: newStatus === 'Resolved' ? new Date().toISOString() : report.resolvedAt
      }
    });

    // Record Status History record
    await StatusHistory.create({
      reportId: report._id,
      trackingId: report.trackingId,
      fromStatus: previousStatus,
      toStatus: newStatus,
      timestamp: new Date().toISOString(),
      changedBy: req.user ? req.user.name : 'Authorized User',
      reason: reason || `Status updated from ${previousStatus} to ${newStatus}`
    });

    // Log Audit
    await logAudit({
      action: 'REPORT_STATUS_UPDATED',
      actorId: req.user ? req.user.id : 'SYSTEM',
      actorName: req.user ? req.user.name : 'System',
      actorRole: req.user ? req.user.role : 'user',
      targetEntity: 'REPORT',
      targetId: report._id,
      details: { previousStatus, newStatus, reason }
    });

    res.json({
      success: true,
      message: `Report status updated to ${newStatus}`,
      report: { ...updatedReport, status: newStatus }
    });
  } catch (err) {
    next(err);
  }
};

