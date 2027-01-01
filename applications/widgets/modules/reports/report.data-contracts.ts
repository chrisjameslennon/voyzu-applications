import Type from 'typebox';
import { widgetSchema } from '../widgets/widget.data-contracts';

export const reportRowSchema = Type.Omit(widgetSchema, ['id']);
export type WidgetReportRowDto = Type.Static<typeof reportRowSchema>;
