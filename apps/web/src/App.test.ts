import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getContentPage, getManateeFieldGuide } from './lib/content.js';
import { ManateeGuidePage } from './pages/ManateeGuidePage.js';

describe('@mmap/web', () => {
  it('loads home content from markdown', () => {
    const page = getContentPage('home');
    expect(page.title).toBe('Marine Mammal Assessment Platform');
    expect(page.body).toContain('Belize manatee assessment');
  });

  it('loads and renders the manatee field guide from docs/protocols', () => {
    const page = getManateeFieldGuide();
    expect(page.title).toBe('Manatee v1 Field Guide');
    expect(page.description).toContain('Belize manatee assessment workflow');
    expect(page.body).toContain('## Overview');

    const html = renderToStaticMarkup(createElement(ManateeGuidePage));
    expect(html).toContain('<h1>Manatee v1 Field Guide</h1>');
    expect(html).toContain('<h2>Overview</h2>');
  });
});
