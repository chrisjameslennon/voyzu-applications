import 'server-only';
import type { PageProps } from '@voyzu/runtime/contracts/page-routing';
import { AllWidgetsReport } from '../../client/AllWidgetsReport';
import { getAllWidgetsReport } from '../lib/widget-report.service';

export async function AllWidgetsReportPage({ context }: PageProps) {
  const rows = await getAllWidgetsReport();
  const generatedAt = new Date().toLocaleString('en-NZ');
  return <AllWidgetsReport rows={rows} generatedAt={generatedAt} printable={context.routeDefinition.unframed === true} />;
}
