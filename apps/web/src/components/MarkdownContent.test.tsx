import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MarkdownContent } from './MarkdownContent.js';

const initializeMock = vi.fn();
const renderMock = vi.fn();

vi.mock('mermaid', () => ({
  default: {
    initialize: initializeMock,
    render: renderMock,
  },
}));

describe('MarkdownContent', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    initializeMock.mockReset();
    renderMock.mockReset();
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    delete (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT;
  });

  it('renders mermaid fenced blocks as SVG diagrams instead of raw code', async () => {
    renderMock.mockResolvedValue({ svg: '<svg data-testid="flowchart"><g /></svg>' });

    const markdown = ['```mermaid', 'flowchart LR', '  A[Start] --> B[End]', '```'].join('\n');

    await act(async () => {
      root.render(<MarkdownContent markdown={markdown} />);
    });

    await vi.waitFor(() => {
      expect(container.querySelector('.mermaid-diagram svg')).not.toBeNull();
    });

    expect(container.querySelector('pre')).toBeNull();
    expect(container.querySelector('code')).toBeNull();
    expect(initializeMock).toHaveBeenCalledWith(
      expect.objectContaining({
        startOnLoad: false,
        securityLevel: 'strict',
      }),
    );
    expect(renderMock).toHaveBeenCalledWith(
      expect.stringMatching(/^mermaid-/),
      'flowchart LR\n  A[Start] --> B[End]',
    );
  });

  it('shows a fallback message when mermaid rendering fails', async () => {
    renderMock.mockRejectedValue(new Error('Parse error'));

    const markdown = ['```mermaid', 'not valid', '```'].join('\n');

    await act(async () => {
      root.render(<MarkdownContent markdown={markdown} />);
    });

    await vi.waitFor(() => {
      expect(container.querySelector('.mermaid-diagram .hint')?.textContent).toBe(
        'Unable to render diagram.',
      );
    });
  });

  it('preserves pre and code tags for non-mermaid fenced blocks', async () => {
    const markdown = ['```json', '{"ok": true}', '```'].join('\n');

    await act(async () => {
      root.render(<MarkdownContent markdown={markdown} />);
    });

    const code = container.querySelector('pre > code.language-json');
    expect(code?.textContent).toBe('{"ok": true}\n');
    expect(container.querySelector('.mermaid-diagram')).toBeNull();
  });
});
