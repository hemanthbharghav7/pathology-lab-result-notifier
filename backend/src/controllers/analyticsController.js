const { Report, Handler, Escalation, AuditLog, RoutingRule } = require('../config/db');

exports.getAnalytics = async (req, res, next) => {
  try {
    const { startDate, endDate, category, zone, status } = req.query;

    let reports = await Report.find({});
    const handlers = await Handler.find({});
    const escalations = await Escalation.find({});

    // Filter by query parameters if supplied
    if (category && category !== 'ALL') reports = reports.filter(r => r.category === category);
    if (zone && zone !== 'ALL') reports = reports.filter(r => r.routingZone === zone);
    if (status && status !== 'ALL') reports = reports.filter(r => r.status === status);
    if (startDate) reports = reports.filter(r => new Date(r.createdAt) >= new Date(startDate));
    if (endDate) reports = reports.filter(r => new Date(r.createdAt) <= new Date(endDate));

    const totalReports = reports.length;

    // Status breakdown
    const statusCounts = {
      Submitted: 0,
      Assigned: 0,
      Processing: 0,
      Resolved: 0,
      Escalated: 0,
      'Waiting Queue': 0,
      Rejected: 0
    };
    reports.forEach(r => {
      if (statusCounts[r.status] !== undefined) {
        statusCounts[r.status]++;
      } else {
        statusCounts[r.status] = 1;
      }
    });

    // Category distribution
    const categoryCounts = {
      Hematology: 0,
      Biochemistry: 0,
      Histopathology: 0,
      Microbiology: 0,
      Immunology: 0,
      Unclassified: 0
    };
    reports.forEach(r => {
      const catName = r.categoryName || r.category || 'Unclassified';
      if (categoryCounts[catName] !== undefined) {
        categoryCounts[catName]++;
      } else {
        categoryCounts[catName] = 1;
      }
    });

    // Zone distribution
    const zoneCounts = {
      'Z1 (ICU/Emergency)': 0,
      'Z2 (Inpatient)': 0,
      'Z3 (Outpatient)': 0,
      'Z4 (Surgical)': 0,
      'Z5 (Satellite)': 0
    };
    reports.forEach(r => {
      const z = r.routingZone;
      if (z === 'Z1') zoneCounts['Z1 (ICU/Emergency)']++;
      else if (z === 'Z2') zoneCounts['Z2 (Inpatient)']++;
      else if (z === 'Z3') zoneCounts['Z3 (Outpatient)']++;
      else if (z === 'Z4') zoneCounts['Z4 (Surgical)']++;
      else if (z === 'Z5') zoneCounts['Z5 (Satellite)']++;
    });

    // Priority breakdown
    const priorityCounts = {
      Critical: 0,
      Urgent: 0,
      Routine: 0
    };
    reports.forEach(r => {
      if (priorityCounts[r.priority] !== undefined) {
        priorityCounts[r.priority]++;
      }
    });

    // Handler performance and workload metrics
    const handlerMetrics = handlers.map(h => {
      const handlerReports = reports.filter(r => String(r.assignedHandlerId) === String(h._id));
      const active = handlerReports.filter(r => ['Assigned', 'Processing'].includes(r.status)).length;
      const resolved = handlerReports.filter(r => r.status === 'Resolved').length;
      return {
        id: h._id,
        name: h.name,
        specialization: (h.specializations || []).join(', '),
        status: h.status,
        maxCapacity: h.maxCapacity,
        activeWorkload: active,
        resolvedCount: resolved,
        totalHandled: handlerReports.length,
        utilization: h.maxCapacity > 0 ? Math.round((active / h.maxCapacity) * 100) : 0
      };
    });

    // Timeline Trends (last 7 days grouped)
    const trendMap = {};
    reports.forEach(r => {
      const dateKey = (r.createdAt || '').slice(0, 10);
      if (dateKey) {
        if (!trendMap[dateKey]) {
          trendMap[dateKey] = { date: dateKey, total: 0, resolved: 0, critical: 0 };
        }
        trendMap[dateKey].total++;
        if (r.status === 'Resolved') trendMap[dateKey].resolved++;
        if (r.priority === 'Critical') trendMap[dateKey].critical++;
      }
    });

    const trendData = Object.values(trendMap).sort((a, b) => a.date.localeCompare(b.date));

    // Audit activity count
    const recentAuditLogs = await AuditLog.find({});
    recentAuditLogs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    res.json({
      success: true,
      summary: {
        totalReports,
        activeReports: (statusCounts.Assigned || 0) + (statusCounts.Processing || 0),
        resolvedReports: statusCounts.Resolved || 0,
        escalatedReports: statusCounts.Escalated || 0,
        waitingQueueReports: statusCounts['Waiting Queue'] || 0,
        totalHandlers: handlers.length,
        availableHandlers: handlers.filter(h => h.status === 'available').length,
        resolutionRate: totalReports > 0 ? Math.round(((statusCounts.Resolved || 0) / totalReports) * 100) : 0
      },
      statusCounts,
      categoryCounts,
      zoneCounts,
      priorityCounts,
      handlerMetrics,
      trendData,
      recentAuditLogs: recentAuditLogs.slice(0, 15)
    });
  } catch (err) {
    next(err);
  }
};

