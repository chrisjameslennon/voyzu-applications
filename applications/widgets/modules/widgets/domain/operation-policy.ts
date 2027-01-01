import type { WidgetStatus } from "../../../data-models/.generated/widgets/widgets";

export interface OperationBlocker { code: string; message: string }

export interface WidgetOperationState {
  code: string;
  status: WidgetStatus;
  price?: number | null;
}

function requirePositivePrice(current: WidgetOperationState): OperationBlocker[] {
  return typeof current.price === "number" && Number.isFinite(current.price) && current.price > 0
    ? []
    : [{ code: "PRICE_REQUIRED", message: `Widget ${current.code} must have a positive price to be active` }];
}

export function Activate(current: WidgetOperationState): OperationBlocker[] {
  return current.status === "ACTIVE" ? [] : requirePositivePrice(current);
}

export function Deactivate(_current: WidgetOperationState): OperationBlocker[] {
  return [];
}

export function Delete(current: WidgetOperationState): OperationBlocker[] {
  return current.status === "INACTIVE"
    ? []
    : [{ code: "WIDGET_ACTIVE", message: `Widget ${current.code} must be inactive before deletion` }];
}

/** Validate the resulting record when creating or editing a widget. */
export function Save(current: WidgetOperationState): OperationBlocker[] {
  if (current.status === "ACTIVE") return requirePositivePrice(current);
  return typeof current.price === "number" && Number.isFinite(current.price)
    ? []
    : [{ code: "PRICE_REQUIRED", message: `Widget ${current.code} must have a price` }];
}
