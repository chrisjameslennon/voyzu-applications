import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import { AuditEventList } from '../../client/AuditEventList';

export async function AuditEventsPage() {
  // The composition registry contains only enabled (non-omitted) applications.
  const applications = JSON.parse(await readFile(path.join(resolveProjectRoot(), '.generated', 'applications.json'), 'utf8')) as { name: string }[];
  const applicationNames = applications.map(app => app.name).sort((a, b) => a.localeCompare(b));
  return <AuditEventList applicationNames={applicationNames}/>;
}
