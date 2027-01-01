import { ok, errorResponse } from '@voyzu/toolkit/http';
import { getAllWidgetsReport } from '../lib/widget-report.service';

export async function handleAllWidgetsReport() {
  try { return ok(await getAllWidgetsReport()); }
  catch (error) { return errorResponse(error); }
}
