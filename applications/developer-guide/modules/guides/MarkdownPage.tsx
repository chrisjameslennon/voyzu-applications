import { Fragment, type ReactNode } from 'react';
import { marked } from 'marked';
import { notFound } from 'next/navigation';
import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import { CodeViewer } from '@voyzu/components/code-viewer';
import { TabGroup } from '@voyzu/components';
import markdownStyles from '@voyzu/style/markdown.module.css';
import typography from '@voyzu/style/typography.module.css';
import styles from './docs.module.css';

import { documentGroup } from '@libraries/docs/index';
import { readDocument } from '@libraries/docs/read';
import { documentSections } from '@libraries/docs/sections';

// Only trusted, source-controlled Markdown is rendered here, including inline HTML.
function renderMarkdown(source: string): ReactNode[] {
  const tokens = marked.lexer(source);
  const parts: ReactNode[] = [];
  let prose = '';
  const flush = () => {
    if (prose) {
      const markdown = prose.replace(/(!\[[^\]\r\n]*\]\()\.\/public-assets\//g, '$1/@voyzu/developer-guide/');
      parts.push(<div key={parts.length} dangerouslySetInnerHTML={{ __html: marked.parse(markdown, { async: false, gfm: true }) }} />);
    }
    prose = '';
  };
  for (const token of tokens) {
    if (token.type === 'code') {
      flush();
      parts.push(<CodeViewer key={parts.length} code={token.text} language={token.lang || 'text'} />);
    } else prose += token.raw;
  }
  flush();
  return parts;
}

export async function MarkdownPage({ name }: { name: string }) {
  const source = await readDocument(resolveProjectRoot(), name);
  if (source === null) notFound();
  const parts = documentSections(source).map((section, index) => section.type === 'markdown'
    ? <Fragment key={index}>{renderMarkdown(section.source)}</Fragment>
    : <TabGroup key={index} variant="compact" tabs={section.tabs.map((tab, tabIndex) => ({
      key: String(tabIndex), label: tab.label, content: <>{renderMarkdown(tab.source)}</>,
    }))} />);
  const navigationGroup = documentGroup(name);
  return <article data-doc={name} className={`${styles.page} ${markdownStyles.markdown}`}>
    {navigationGroup && <p className={`${typography.fieldLabel} ${styles.navigationGroup}`}>{navigationGroup}</p>}
    {parts}
  </article>;
}
