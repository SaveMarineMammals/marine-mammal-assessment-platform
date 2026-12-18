import { isValidElement, type ComponentPropsWithoutRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MermaidDiagram } from './MermaidDiagram.js';

interface MarkdownContentProps {
  markdown: string;
}

function getCodeLanguage(className?: string): string | undefined {
  return /language-(\w+)/.exec(className ?? '')?.[1];
}

function MarkdownCode({ className, children, ...props }: ComponentPropsWithoutRef<'code'>) {
  if (getCodeLanguage(className) === 'mermaid') {
    return <MermaidDiagram chart={String(children).replace(/\n$/, '')} />;
  }

  return (
    <code className={className} {...props}>
      {children}
    </code>
  );
}

function MarkdownPre({ children }: ComponentPropsWithoutRef<'pre'>) {
  if (
    isValidElement<{ className?: string }>(children) &&
    getCodeLanguage(children.props.className) === 'mermaid'
  ) {
    return <>{children}</>;
  }

  return <pre>{children}</pre>;
}

export function MarkdownContent({ markdown }: MarkdownContentProps) {
  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: MarkdownPre,
          code: MarkdownCode,
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
