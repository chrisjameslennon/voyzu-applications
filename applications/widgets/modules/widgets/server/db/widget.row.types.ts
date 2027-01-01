import type { IWidgets as ReadWidget, WidgetStatus } from '../../../../data-models/.generated/widgets/widgets.read';
import type { IWidgets as CreateWidget } from '../../../../data-models/.generated/widgets/widgets.create';
import type { IWidgets as UpdateWidget } from '../../../../data-models/.generated/widgets/widgets.update';

// A persisted row always has its identity and non-null required columns.
export type WidgetRow = ReadWidget & Required<Pick<ReadWidget, 'id' | 'code' | 'name' | 'status'>>;
export type InsertWidgetRow = Omit<CreateWidget, 'id'>;
export type UpdateWidgetRow = UpdateWidget;
export type PatchWidgetRow = Partial<UpdateWidgetRow> & { status?: WidgetStatus };
