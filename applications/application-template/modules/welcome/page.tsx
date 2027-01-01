import { CodeViewer } from '@voyzu/components/code-viewer';
import typography from '@voyzu/style/typography.module.css';
import styles from './welcome.module.css';

export default function WelcomePage() {
  return <main className={styles.page}>
    <header className={styles.intro}>
      <h1 className={typography.pageTitle}>Application Template</h1>
      <p className={typography.bodyText}>Your new application has been created and installed.</p>
    </header>
    <section className={styles.panel}>
      <h2 className={typography.subsectionHeading}>Make your first change</h2>
      <p className={typography.bodyText}>Open <code>applications/application-template/modules/welcome/page.tsx</code> in your code editor and add a paragraph below the welcome page heading:</p>
      <CodeViewer code={'<p className={typography.bodyText}>\n  Hello from my first Voyzu application!\n</p>'} language="tsx" theme="github-dark" />
      <p className={typography.bodyText}>Save the file and return to your browser. Your change will appear automatically.</p>
      <p className={typography.bodyText}>If you change application contracts, such as page routing or navigation, run <code>voyzu compose</code> from the project root.</p>
    </section>
    <p className={typography.bodyText}>For a full guide, see <a className={typography.link} href="/guides/getting-started/create-an-application">Create an application</a>.</p>
  </main>;
}
