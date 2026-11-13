const { Handler, Report, User } = require('../config/db');
const { logAudit } = require('../middleware/auditLogger');

exports.getHandlers = async (req, res, next) => {
  try {
    const handlers = await Handler.find({});
    // Compute live workload from actual active reports to ensure absolute sync
    const activeReports = await Report.find({ status: { $in: ['Assigned', 'Processing'] } });

    const enrichedHandlers = handlers.map(h => {
      const assignedCount = activeReports.filter(r => String(r.assignedHandlerId) === String(h._id)).length;
      return {
        ...h,
        currentWorkload: assignedCount,
        utilizationRate: h.maxCapacity > 0 ? Math.round((assignedCount / h.maxCapacity) * 100) : 0
      };
    });

    res.json({
      success: true,
      count: enrichedHandlers.length,
      handlers: enrichedHandlers
    });
  } catch (err) {
    next(err);
  }
};

exports.getHandlerById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const handler = await Handler.findById(id);
    if (!handler) {
      return res.status(404).json({ success: false, error: 'Handler not found' });
    }

    const assignedReports = await Report.find({ assignedHandlerId: id });

    res.json({
      success: true,
      handler,
      assignedReports
    });
  } catch (err) {
    next(err);
  }
};

exports.updateAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['available', 'busy', 'offline', 'on_leave'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status '${status}'. Must be one of: ${validStatuses.join(', ')}`
      });
    }

    const updated = await Handler.findByIdAndUpdate(id, { $set: { status } });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Handler not found' });
    }

    await logAudit({
      action: 'HANDLER_AVAILABILITY_CHANGED',
      actorId: req.user ? req.user.id : 'SYSTEM',
      actorName: req.user ? req.user.name : 'System',
      actorRole: req.user ? req.user.role : 'handler',
      targetEntity: 'HANDLER',
      targetId: id,
      details: { newStatus: status }
    });

    res.json({
      success: true,
      message: `Handler availability updated to '${status}'`,
      handler: { ...updated, status }
    });
  } catch (err) {
    next(err);
  }
};

exports.updateCapacity = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { maxCapacity } = req.body;

    const capacityNum = parseInt(maxCapacity, 10);
    if (isNaN(capacityNum) || capacityNum < 1 || capacityNum > 50) {
      return res.status(400).json({
        success: false,
        error: 'maxCapacity must be a positive integer between 1 and 50'
      });
    }

    const updated = await Handler.findByIdAndUpdate(id, { $set: { maxCapacity: capacityNum } });
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Handler not found' });
    }

    await logAudit({
      action: 'HANDLER_CAPACITY_CHANGED',
      actorId: req.user ? req.user.id : 'SYSTEM',
      actorName: req.user ? req.user.name : 'System',
      actorRole: req.user ? req.user.role : 'admin',
      targetEntity: 'HANDLER',
      targetId: id,
      details: { newMaxCapacity: capacityNum }
    });

    res.json({
      success: true,
      message: `Handler max capacity updated to ${capacityNum}`,
      handler: { ...updated, maxCapacity: capacityNum }
    });
  } catch (err) {
    next(err);
  }
};

exports.getHandlerDashboardStats = async (req, res, next) => {
  try {
    const handlerId = req.params.id || (req.user && req.user.handlerId);
    if (!handlerId) {
      return res.status(400).json({ success: false, error: 'Handler ID is required' });
    }

    const handler = await Handler.findById(handlerId);
    if (!handler) {
      return res.status(404).json({ success: false, error: 'Handler not found' });
    }

    const allHandlerReports = await Report.find({ assignedHandlerId: handlerId });

    const activeReports = allHandlerReports.filter(r => ['Assigned', 'Processing'].includes(r.status));
    const resolvedReports = allHandlerReports.filter(r => r.status === 'Resolved');
    const escalatedReports = allHandlerReports.filter(r => r.status === 'Escalated');

    // Category distribution
    const categoryCounts = {};
    allHandlerReports.forEach(r => {
      categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
    });

    // Priority distribution
    const priorityCounts = { Critical: 0, Urgent: 0, Routine: 0 };
    allHandlerReports.forEach(r => {
      if (priorityCounts[r.priority] !== undefined) {
        priorityCounts[r.priority]++;
      }
    });

    res.json({
      success: true,
      handler,
      stats: {
        totalAssigned: allHandlerReports.length,
        activeWorkload: activeReports.length,
        maxCapacity: handler.maxCapacity,
        utilizationRate: handler.maxCapacity > 0 ? Math.round((activeReports.length / handler.maxCapacity) * 100) : 0,
        resolvedCount: resolvedReports.length,
        escalatedCount: escalatedReports.length,
        categoryCounts,
        priorityCounts
      },
      activeReports
    });
  } catch (err) {
    next(err);
  }
};

