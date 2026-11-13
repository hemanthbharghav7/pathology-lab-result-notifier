const { RoutingRule, Handler, Report, Assignment, StatusHistory, Escalation } = require('../config/db');
const { dispatchReport, sortReportPriorityQueue } = require('../core/routingEngine');
const { logAudit } = require('../middleware/auditLogger');

exports.getRoutingRules = async (req, res, next) => {
  try {
    const rules = await RoutingRule.find({});
    const handlers = await Handler.find({});

    const enrichedRules = rules.map(rule => {
      const primary = handlers.find(h => String(h._id) === String(rule.primaryHandlerId));
      const backup = handlers.find(h => String(h._id) === String(rule.backupHandlerId));
      return {
        ...rule,
        primaryHandlerName: primary ? primary.name : 'Unassigned',
        primaryHandlerStatus: primary ? primary.status : 'offline',
        backupHandlerName: backup ? backup.name : 'Unassigned',
        backupHandlerStatus: backup ? backup.status : 'offline'
      };
    });

    res.json({
      success: true,
      count: enrichedRules.length,
      rules: enrichedRules
    });
  } catch (err) {
    next(err);
  }
};

exports.createRoutingRule = async (req, res, next) => {
  try {
    const {
      ruleName,
      category,
      zone,
      priority = 'ALL',
      primaryHandlerId,
      backupHandlerId,
      escalationDestination = 'CHIEF_PATHOLOGIST_ON_CALL',
      description
    } = req.body;

    if (!ruleName || !category || !zone || !primaryHandlerId) {
      return res.status(400).json({
        success: false,
        error: 'ruleName, category, zone, and primaryHandlerId are required'
      });
    }

    const newRule = await RoutingRule.create({
      ruleName: ruleName.trim(),
      category: category.toUpperCase(),
      zone: zone.toUpperCase(),
      priority,
      primaryHandlerId,
      backupHandlerId: backupHandlerId || null,
      escalationDestination,
      description: description || '',
      isActive: true
    });

    await logAudit({
      action: 'ROUTING_RULE_CREATED',
      actorId: req.user ? req.user.id : 'ADMIN',
      actorName: req.user ? req.user.name : 'Admin',
      actorRole: 'admin',
      targetEntity: 'ROUTING_RULE',
      targetId: newRule._id,
      details: { ruleName, category, zone, priority }
    });

    res.status(201).json({
      success: true,
      message: 'Routing rule created successfully',
      rule: newRule
    });
  } catch (err) {
    next(err);
  }
};

exports.updateRoutingRule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = await RoutingRule.findByIdAndUpdate(id, { $set: updates });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Routing rule not found' });
    }

    await logAudit({
      action: 'ROUTING_RULE_UPDATED',
      actorId: req.user ? req.user.id : 'ADMIN',
      actorName: req.user ? req.user.name : 'Admin',
      actorRole: 'admin',
      targetEntity: 'ROUTING_RULE',
      targetId: id,
      details: updates
    });

    res.json({
      success: true,
      message: 'Routing rule updated successfully',
      rule: { ...updated, ...updates }
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteRoutingRule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await RoutingRule.deleteOne({ _id: id });
    if (!deleted.deletedCount) {
      return res.status(404).json({ success: false, error: 'Routing rule not found' });
    }

    res.json({
      success: true,
      message: 'Routing rule deleted successfully'
    });
  } catch (err) {
    next(err);
  }
};

exports.getWaitingQueue = async (req, res, next) => {
  try {
    const waitingReports = await Report.find({ status: 'Waiting Queue' });
    const sortedQueue = sortReportPriorityQueue(waitingReports);

    res.json({
      success: true,
      count: sortedQueue.length,
      queue: sortedQueue
    });
  } catch (err) {
    next(err);
  }
};

exports.getEscalations = async (req, res, next) => {
  try {
    const escalations = await Escalation.find({});
    escalations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json({
      success: true,
      count: escalations.length,
      escalations
    });
  } catch (err) {
    next(err);
  }
};

exports.reassignWaitingQueue = async (req, res, next) => {
  try {
    const waitingReports = await Report.find({ status: 'Waiting Queue' });
    const sortedQueue = sortReportPriorityQueue(waitingReports);

    const routingRules = await RoutingRule.find({ isActive: true });
    const handlers = await Handler.find({});

    const reassigned = [];
    const remaining = [];

    for (const report of sortedQueue) {
      const decision = dispatchReport({
        categoryCode: report.category,
        zoneCode: report.routingZone,
        priority: report.priority,
        routingRules,
        handlers
      });

      if (decision.status === 'ASSIGNED' && decision.assignedHandler) {
        await Report.findByIdAndUpdate(report._id, {
          $set: {
            status: 'Assigned',
            assignedHandlerId: decision.assignedHandler._id,
            assignedHandlerName: decision.assignedHandler.name,
            assignmentType: decision.assignedHandlerType,
            decisionReason: decision.decisionReason
          }
        });

        // Increment handler workload
        await Handler.findByIdAndUpdate(decision.assignedHandler._id, {
          $inc: { currentWorkload: 1 }
        });
        // Update handler in-memory copy for subsequent items in this loop
        const hIdx = handlers.findIndex(h => String(h._id) === String(decision.assignedHandler._id));
        if (hIdx !== -1) {
          handlers[hIdx].currentWorkload = (handlers[hIdx].currentWorkload || 0) + 1;
        }

        await StatusHistory.create({
          reportId: report._id,
          trackingId: report.trackingId,
          fromStatus: 'Waiting Queue',
          toStatus: 'Assigned',
          timestamp: new Date().toISOString(),
          changedBy: 'Automated Dispatch Scheduler',
          reason: `Capacity freed. Dispatched to Dr. ${decision.assignedHandler.name}`
        });

        reassigned.push({
          trackingId: report.trackingId,
          assignedTo: decision.assignedHandler.name
        });
      } else {
        remaining.push(report.trackingId);
      }
    }

    res.json({
      success: true,
      message: `Processed waiting queue: ${reassigned.length} assigned, ${remaining.length} still queued`,
      reassigned,
      remainingCount: remaining.length
    });
  } catch (err) {
    next(err);
  }
};

