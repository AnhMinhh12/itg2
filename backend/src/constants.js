// Sensitive system tables that must NEVER be synced to local DB or exposed via API
export const DENIED_TABLES = new Set([
  'userinfo',
  'userinfopic',
  'sys_tokens',
  'sys_tokens_cusportal',
  'sys_mailprovider_setup',
  'sys_devicetokens',
  'sys_role',
  'sys_roledt',
  'sys_roleuser',
  'sys_role_actionrights',
  'sys_role_reportrights',
  'sys_userrights',
  'sys_actionrights',
  'sys_reportrights',
  'sys_lockdatauser',
  'sys_log_busapi',
  'sys_unreadnotify',
])

export function isDeniedTable(name) {
  const n = String(name || '').toLowerCase()
  if (DENIED_TABLES.has(n)) return true
  if (n.includes('password') || n.includes('token') || n.includes('secret')) return true
  return false
}

// Core 3SERP metadata tables synced in FULL (no row limit, except sys_languages_data filtered to vi-VN)
export const FULL_METADATA_TABLES = [
  'sys_application',
  'sys_command',
  'sys_listinfo',
  'sys_dmct',
  'sys_gridconfig',
  'sys_reports',
  'sys_reportparams',
  'sys_advance_search_params',
  'sys_options',
  'sys_optionsdvcs',
  'sys_dashboard_view',
  'sys_dashboard_widget',
  'sys_dashboard_group',
  'sys_status',
  'sys_dmmagd',
  'sys_dmtt',
  'sys_languages',
]
