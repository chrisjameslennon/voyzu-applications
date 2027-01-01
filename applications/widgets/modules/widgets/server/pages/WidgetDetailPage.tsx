import 'server-only';
import { notFound } from 'next/navigation';
import type { PageProps } from '@voyzu/runtime/contracts/page-routing';
import { WidgetDetail } from '../../client/WidgetDetail';
import { getWidget } from '../lib/widget.service';

export async function WidgetDetailPage({ context }: PageProps) {
  const code = context.pathParams.code;
  if (typeof code !== 'string') notFound();
  const widget = await getWidget(code);
  if (!widget) notFound();
  return <WidgetDetail key={widget.code} widget={widget} />;
}
