import AuditLog from '../models/AuditLog.js';

/**
 * Creates an audit log entry
 */
export const createAuditLog = async ({
  action,
  entityType,
  entityId = null,
  performedBy,
  description,
  changes = null,
  req = null,
}) => {
  try {
    await AuditLog.create({
      action,
      entityType,
      entityId,
      performedBy,
      description,
      changes,
      ipAddress: req?.ip || req?.connection?.remoteAddress || '',
      userAgent: req?.headers?.['user-agent'] || '',
    });
  } catch (error) {
    console.error('Audit log error:', error.message);
  }
};

/**
 * Helper: Computes changes between old and new objects
 */
export const computeChanges = (oldObj, newObj, fields) => {
  const changes = {};
  for (const field of fields) {
    const oldVal = oldObj[field]?.toString?.() ?? oldObj[field] ?? '';
    const newVal = newObj[field]?.toString?.() ?? newObj[field] ?? '';
    if (oldVal !== newVal) {
      changes[field] = { old: oldVal, new: newVal };
    }
  }
  return Object.keys(changes).length > 0 ? changes : null;
};
