import { afterEach, describe, expect, it, vi } from 'vitest';
import { marked } from 'marked';
import { extractOutline } from '../core/markdown';

function render(markdown: string): string {
  const raw = marked.parse(markdown, { async: false });
  return typeof raw === 'string' ? raw : '';
}

describe('extractOutline', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('assigns ids and collects outline items from h2/h3/h4', () => {
    const raw = render('## 一级标题\n\n正文\n\n### 二级标题');
    const { html, outline } = extractOutline(raw);

    expect(outline).toHaveLength(2);
    expect(outline[0]).toEqual({ id: 'heading-1', text: '一级标题', level: 2 });
    expect(outline[1]).toEqual({ id: 'heading-2', text: '二级标题', level: 3 });
    expect(html).toContain('id="heading-1"');
    expect(html).toContain('id="heading-2"');
    expect(html).toContain('一级标题');
    expect(html).toContain('二级标题');
  });

  it('returns an empty outline when there are no headings', () => {
    const raw = render('只有普通正文内容。');
    const { html, outline } = extractOutline(raw);

    expect(outline).toEqual([]);
    expect(html).toContain('只有普通正文内容。');
  });

  it('extracts h4 headings with level 4', () => {
    const raw = render('#### 四级标题');
    const { outline } = extractOutline(raw);

    expect(outline).toEqual([{ id: 'heading-1', text: '四级标题', level: 4 }]);
  });

  it('falls back to raw html when DOMParser is unavailable', () => {
    vi.stubGlobal('DOMParser', undefined);

    expect(extractOutline('<h2>标题</h2>')).toEqual({
      html: '<h2>标题</h2>',
      outline: [],
    });
  });
});
