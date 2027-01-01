import type { WidgetReportRowDto } from '../../report.data-contracts';
import { listWidgets } from '../../../widgets/server/lib/widget.service';
export async function getAllWidgetsReport(): Promise<WidgetReportRowDto[]> {
  return (await listWidgets()).map(({ id, ...row }) => row);
}
