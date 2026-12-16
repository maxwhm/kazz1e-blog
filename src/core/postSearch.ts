import type { Post } from '../content/posts';

export function filterPosts(all: readonly Post[], query: string): Post[] {
  const sorted = [...all].sort((a, b) => b.date.localeCompare(a.date));
  const needle = query.trim().toLowerCase();

  if (!needle) {
    return sorted;
  }

  return sorted.filter((post) =>
    [post.title, post.summary, post.body].some((field) => field.toLowerCase().includes(needle)),
  );
}
