import { getDb } from '@voyzu/toolkit/db';
import { auditTriggerReport, type TriggerStatus } from '../db/triggers';
import { Breadcrumbs } from '@voyzu/components';
import layout from '@voyzu/layout/css-modules/list.layout.module.css';
import listStyles from '@voyzu/layout/css-modules/list.module.css';
import detail from '@voyzu/layout/css-modules/detail.module.css';
import typography from '@voyzu/style/typography.module.css';
import styles from '../../client/trigger-coverage.module.css';

const statusIcons: Record<TriggerStatus, string> = {
  Active: 'check_circle',
  'Not present': 'cancel',
  Outdated: 'warning',
  Excluded: 'remove_circle',
};

export async function TriggerCoveragePage() {
  const rows = await auditTriggerReport(getDb());

  return (
    <main className={`${layout.listView} vz-grid-12`}>
      <div className={layout.slotBreadcrumb}><Breadcrumbs items={[{ label: 'Settings' }, { label: 'Audit' }, { label: 'Trigger Coverage' }]} /></div>
      <div className={layout.slotTitle}>
        <div className={listStyles.titleIcon}>
          <span className={`material-symbols-outlined ${listStyles.titleIconSymbol}`} aria-hidden="true">fact_check</span>
        </div>
        <h1 className={`${typography.pageTitle} ${layout.pageTitleResponsive}`}>Trigger Coverage</h1>
        <div className={layout.slotTitleByline}>
          <p className={typography.headingByline}>Audit trigger status for ordinary tables in the public schema.</p>
        </div>
      </div>
      <div className={layout.slotBody}>
        <section className={`${detail.card} ${styles.coverageCard}`} aria-labelledby="coverage-heading">
          <div className={detail.cardHeader}>
            <h2 id="coverage-heading" className={`${typography.sectionHeading} ${detail.cardHeaderTitle}`}>Database tables</h2>
          </div>
          <div className={detail.tableWrap}>
            <table className={`${detail.table} ${styles.coverageTable}`}>
              <thead>
                <tr><th scope="col">Table</th><th scope="col">Status</th></tr>
              </thead>
              <tbody>
                {rows.map(row => (
                  <tr key={row.table}>
                    <td className={detail.strongCell}>{row.table}</td>
                    <td>
                      <span className={styles.status} data-status={row.status}>
                        <span className="material-symbols-outlined" aria-hidden="true">{statusIcons[row.status]}</span>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={2} className={detail.emptyCell}>No database tables found.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className={styles.repairHelp}>
            <p className={typography.bodyText}>Attach missing triggers and repair outdated definitions using:</p>
            <code className={styles.command}>voyzu run-script @voyzu/audit ensure-audit-triggers</code>
            <p className={typography.fieldHelp}>To exclude additional tables, edit applications/audit/config.ts, then run the command above.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
