import { describe, expect, it } from 'vitest';
import { posts, type Post } from '../content/posts';
import { groupPostsByTag } from '../core/tags';

describe('groupPostsByTag', () => {
  it('groups the welcome post under 公告', () => {
    const groups = groupPostsByTag(posts);

    expect(groups).toHaveLength(1);
    expect(groups[0].tag).toBe('公告');
    expect(groups[0].posts.map((post) => post.slug)).toEqual(['welcome']);
  });

  it('keeps first-seen tag order and sorts each group by date descending', () => {
    const sample: Post[] = [
      {
        slug: 'a',
        title: 'A',
        summary: 'a',
        date: '2026-01-01',
        readingMinutes: 1,
        body: 'a',
        tags: ['C', 'A'],
      },
      {
        slug: 'b',
        title: 'B',
        summary: 'b',
        date: '2026-03-01',
        readingMinutes: 1,
        body: 'b',
        tags: ['A'],
      },
      {
        slug: 'c',
        title: 'C',
        summary: 'c',
        date: '2026-02-01',
        readingMinutes: 1,
        body: 'c',
        tags: ['A', 'B'],
      },
      {
        slug: 'no-tags',
        title: 'No tags',
        summary: 'd',
        date: '2026-12-01',
        readingMinutes: 1,
        body: 'd',
      },
    ];

    const groups = groupPostsByTag(sample);

    expect(groups.map((group) => group.tag)).toEqual(['C', 'A', 'B']);
    expect(groups[0].posts.map((post) => post.slug)).toEqual(['a']);
    expect(groups[1].posts.map((post) => post.slug)).toEqual(['b', 'c', 'a']);
    expect(groups[2].posts.map((post) => post.slug)).toEqual(['c']);
  });

  it('returns an empty array when no posts have tags', () => {
    expect(groupPostsByTag([])).toEqual([]);
    expect(
      groupPostsByTag([
        {
          slug: 'x',
          title: 'X',
          summary: 'x',
          date: '2026-01-01',
          readingMinutes: 1,
          body: 'x',
        },
      ]),
    ).toEqual([]);
  });
});
