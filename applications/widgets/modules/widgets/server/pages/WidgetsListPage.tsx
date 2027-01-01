import 'server-only';
import { WidgetsList } from '../../client/WidgetsList';
import { listWidgets } from '../lib/widget.service';
export async function WidgetsListPage() {
  return <WidgetsList widgets={await listWidgets()} />;
}
