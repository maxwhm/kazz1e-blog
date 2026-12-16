import type { Post } from '../content/posts';

export interface TagGroup {
  tag: string;
  posts: Post[];
}

export function groupPostsByTag(all: readonly Post[]): TagGroup[] {
  const groups = new Map<string, Post[]>();

  for (const post of all) {
    for (const tag of post.tags ?? []) {
      const bucket = groups.get(tag);
      if (bucket) {
        bucket.push(post);
      } else {
        groups.set(tag, [post]);
      }
    }
  }

  return [...groups.entries()].map(([tag, taggedPosts]) => ({
    tag,
    posts: [...taggedPosts].sort((a, b) => b.date.localeCompare(a.date)),
  }));
}
