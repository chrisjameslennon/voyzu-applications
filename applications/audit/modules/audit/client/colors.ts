import type { BadgeColor } from '@voyzu/components';
export function getAuditActionColor(action: string): BadgeColor { return action==='INSERT'?'success':action==='DELETE'?'danger':'info'; }
