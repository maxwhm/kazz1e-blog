export interface OutlineItem {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export function extractOutline(rawHtml: string): { html: string; outline: OutlineItem[] } {
  if (typeof DOMParser === 'undefined') {
    return { html: rawHtml, outline: [] };
  }

  const doc = new DOMParser().parseFromString(rawHtml, 'text/html');
  const headings = doc.body.querySelectorAll('h2, h3, h4');
  const outline: OutlineItem[] = [];

  headings.forEach((el, index) => {
    const id = `heading-${index + 1}`;
    el.id = id;
    outline.push({
      id,
      text: el.textContent?.trim() ?? '',
      level: Number(el.tagName.slice(1)) as 2 | 3 | 4,
    });
  });

  return { html: doc.body.innerHTML, outline };
}
