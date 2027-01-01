import { type NextRequest } from "next/server";
import {
  errorResponse,
  created,
  noContent,
  notFoundError,
  ok,
  parseBody,
} from "@voyzu/toolkit/http";
import type { CodesRequestDto, FilterRequestDto } from "@voyzu/toolkit/params";

import type {
  WidgetBatchPatchRequestDto,
  WidgetBatchUpdateRequestDto,
  WidgetCreateRequestDto,
  WidgetPatchRequestDto,
  WidgetUpdateRequestDto,
} from "../../widget.data-contracts";
import {
  activateWidget,
  activateWidgets,
  batchCreateWidgets,
  batchDeleteWidgets,
  batchGetWidgets,
  batchPatchWidgets,
  batchUpdateWidgets,
  createWidget,
  deactivateWidget,
  deactivateWidgets,
  deleteWidget,
  filterWidgets,
  getWidget,
  listWidgets,
  patchWidget,
  searchWidgets,
  updateWidget,
} from "../lib/widget.service";

import type { HttpApiHandlerContext } from '@voyzu/runtime/contracts/http-api';
type RouteContext = HttpApiHandlerContext<Record<string, string>, { q?: string }>;

export async function handleList(_request: NextRequest) {
  try { return ok(await listWidgets()); } catch (error) { return errorResponse(error); }
}


export async function handleFilter(request: NextRequest) {
  try {
    const { filters, options } = await parseBody<FilterRequestDto>(request);
    return ok(await filterWidgets(filters ?? [], options));
  } catch (error) { return errorResponse(error); }
}

export async function handleSearch(_request: NextRequest, { queryParams }: RouteContext) {
  try {
    return ok(await searchWidgets(queryParams.q ?? ""));
  } catch (error) { return errorResponse(error); }
}

export async function handleGet(_request: NextRequest, { pathParams }: RouteContext) {
  try {
    const { code } = pathParams;
    const widget = await getWidget(code);
    return widget ? ok(widget) : notFoundError(`Widget ${code} was not found`);
  } catch (error) { return errorResponse(error); }
}

export async function handleCreate(request: NextRequest) {
  try {
    return created(await createWidget(await parseBody<WidgetCreateRequestDto>(request)));
  } catch (error) { return errorResponse(error); }
}

export async function handleUpdate(request: NextRequest, { pathParams }: RouteContext) {
  try {
    const { code } = pathParams;
    return ok(await updateWidget(code, await parseBody<WidgetUpdateRequestDto>(request)));
  } catch (error) { return errorResponse(error); }
}

export async function handlePatch(request: NextRequest, { pathParams }: RouteContext) {
  try {
    const { code } = pathParams;
    return ok(await patchWidget(code, await parseBody<WidgetPatchRequestDto>(request)));
  } catch (error) { return errorResponse(error); }
}

export async function handleDelete(_request: NextRequest, { pathParams }: RouteContext) {
  try {
    const { code } = pathParams;
    await deleteWidget(code);
    return noContent();
  } catch (error) { return errorResponse(error); }
}

export async function handleActivate(_request: NextRequest, { pathParams }: RouteContext) {
  try {
    const { code } = pathParams;
    return ok(await activateWidget(code));
  } catch (error) { return errorResponse(error); }
}

export async function handleDeactivate(_request: NextRequest, { pathParams }: RouteContext) {
  try {
    const { code } = pathParams;
    return ok(await deactivateWidget(code));
  } catch (error) { return errorResponse(error); }
}

export async function handleBatchCreate(request: NextRequest) {
  try {
    return created(await batchCreateWidgets(
      await parseBody<WidgetCreateRequestDto[]>(request),
    ));
  } catch (error) { return errorResponse(error); }
}

export async function handleBatchGet(request: NextRequest) {
  try {
    const { codes } = await parseBody<CodesRequestDto>(request);
    return ok(await batchGetWidgets(codes));
  } catch (error) { return errorResponse(error); }
}

export async function handleBatchUpdate(request: NextRequest) {
  try {
    return ok(await batchUpdateWidgets(
      await parseBody<WidgetBatchUpdateRequestDto[]>(request),
    ));
  } catch (error) { return errorResponse(error); }
}

export async function handleBatchPatch(request: NextRequest) {
  try {
    return ok(await batchPatchWidgets(
      await parseBody<WidgetBatchPatchRequestDto[]>(request),
    ));
  } catch (error) { return errorResponse(error); }
}

export async function handleBatchDelete(request: NextRequest) {
  try {
    const { codes } = await parseBody<CodesRequestDto>(request);
    await batchDeleteWidgets(codes);
    return noContent();
  } catch (error) { return errorResponse(error); }
}

export async function handleBatchActivate(request: NextRequest) {
  try {
    const { codes } = await parseBody<CodesRequestDto>(request);
    return ok(await activateWidgets(codes));
  } catch (error) { return errorResponse(error); }
}

export async function handleBatchDeactivate(request: NextRequest) {
  try {
    const { codes } = await parseBody<CodesRequestDto>(request);
    return ok(await deactivateWidgets(codes));
  } catch (error) { return errorResponse(error); }
}
