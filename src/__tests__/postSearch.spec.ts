import { describe, expect, it } from 'vitest';
import type { Post } from '../content/posts';
import { filterPosts } from '../core/postSearch';

const sample: Post[] = [
  {
    slug: 'old',
    title: 'Old Post',
    summary: 'Summary one',
    date: '2026-01-02',
    readingMinutes: 2,
    body: 'Body about Vue Router',
  },
  {
    slug: 'new',
    title: 'New Post',
    summary: 'Alpha summary',
    date: '2026-12-10',
    readingMinutes: 3,
    body: 'Another body',
    tags: ['公告'],
  },
  {
    slug: 'mid',
    title: 'Middle Post',
    summary: 'Beta',
    date: '2026-06-15',
    readingMinutes: 1,
    body: 'Deep Learning notes',
  },
];

describe('filterPosts', () => {
  it('returns all posts sorted by date descending for an empty or blank query', () => {
    expect(filterPosts(sample, '').map((post) => post.slug)).toEqual(['new', 'mid', 'old']);
    expect(filterPosts(sample, '   ').map((post) => post.slug)).toEqual(['new', 'mid', 'old']);
  });

  it('matches title, summary and body case-insensitively', () => {
    expect(filterPosts(sample, 'new post').map((post) => post.slug)).toEqual(['new']);
    expect(filterPosts(sample, 'ALPHA').map((post) => post.slug)).toEqual(['new']);
    expect(filterPosts(sample, '  vue router ').map((post) => post.slug)).toEqual(['old']);
    expect(filterPosts(sample, 'deep').map((post) => post.slug)).toEqual(['mid']);
  });

  it('returns an empty array when nothing matches', () => {
    expect(filterPosts(sample, 'nonexistent')).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const input = [...sample];
    filterPosts(input, '');
    expect(input.map((post) => post.slug)).toEqual(['old', 'new', 'mid']);
  });
});
