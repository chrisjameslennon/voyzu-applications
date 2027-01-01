"use client";

import { Breadcrumbs, Button } from "@voyzu/components";
import layout from "@voyzu/layout/css-modules/report.layout.module.css";
import typography from "@voyzu/style/typography.module.css";

import type { WidgetReportRowDto } from "../report.data-contracts";
import { allWidgetsReportCss } from "./all-widgets-report.css";

export function AllWidgetsReport({
  rows,
  generatedAt,
  printable = false,
}: {
  rows: WidgetReportRowDto[];
  generatedAt: string;
  printable?: boolean;
}) {
  const printablePath = "/widgets/reports/all/printable";
  const pdfPath = "/api/app/widgets/reports/all/pdf";

  const reportDocument = (
    <div className="widgetReportDocument">
      <style>{allWidgetsReportCss}</style>
      <header className="widgetReportHeader">
        <h1>All Widgets</h1>
        <p>Generated {generatedAt}</p>
      </header>
      <table className="widgetReportTable">
        <thead>
          <tr>
            <th>Code</th>
            <th>Name</th>
            <th>Description</th>
            <th>Colour</th>
            <th>Price</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.code} className={row.status === "INACTIVE" ? "widgetReportInactive" : undefined}>
              <td>{row.code}</td>
              <td>{row.name}</td>
              <td>{row.description}</td>
              <td>{row.colour}</td>
              <td>{row.price}</td>
              <td>{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (printable) {
    return reportDocument;
  }

  return (
    <div className={layout.reportView}>
      <header className={layout.reportHeader}>
        <div className={layout.slotBreadcrumb}><Breadcrumbs items={[{ label: 'Widgets', href: '/widgets' }, { label: 'Reports' }]} /></div>
        <div className={layout.slotTitle}>
          <h1 className={`${typography.pageTitle} ${layout.pageTitleResponsive}`}>All Widgets</h1>
        </div>
        <div className={layout.slotToolbarRight}>
          <Button variant="secondary" icon="open_in_new" title="Printable Page" onClick={() => window.open(printablePath, "_blank", "noopener,noreferrer")} />
          <Button variant="secondary" icon="picture_as_pdf" title="View PDF" onClick={() => window.open(pdfPath, "_blank", "noopener,noreferrer")} />
          <Button variant="secondary" icon="download" title="Download PDF" onClick={() => { window.location.href = pdfPath + '/download'; }} />
        </div>
      </header>

      <div className={layout.slotDocument}>
        <div className={layout.document} style={{ maxWidth: "297mm" }}>
          {reportDocument}
        </div>
      </div>
    </div>
  );
}
