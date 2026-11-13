const { AuditLog } = require('../config/db');

async function logAudit({ action, actorId, actorName, actorRole, targetEntity, targetId, details, ipAddress }) {
  try {
    await AuditLog.create({
      action,
      actorId: actorId ? String(actorId) : 'SYSTEM',
      actorName: actorName || 'System Process',
      actorRole: actorRole || 'system',
      targetEntity: targetEntity || 'GENERAL',
      targetId: targetId ? String(targetId) : null,
      details: typeof details === 'object' ? JSON.stringify(details) : String(details || ''),
      ipAddress: ipAddress || '127.0.0.1',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('[AUDIT LOG ERROR]', err.message);
  }
}

module.exports = { logAudit };

