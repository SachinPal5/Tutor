const supabase = require('../lib/supabase');
const logger = require('../lib/logger');

async function logAudit({ userId, action, tableName, recordId, oldValues, newValues }) {
  const { error } = await supabase.from('audit_log').insert({
    user_id: userId,
    action,
    table_name: tableName,
    record_id: recordId,
    old_values: oldValues || null,
    new_values: newValues || null,
  });

  if (error) {
    logger.error({ message: 'Audit log failed', error: error.message, action, tableName });
  }
}

module.exports = { logAudit };
