import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

export interface BlogPost {
  readonly slug: string;
  readonly title: string;
  readonly date: string;
  readonly updated?: string;
  readonly excerpt: string;
  readonly author: string;
  readonly tags: readonly string[];
  readonly content: string;
}

export interface BlogPostMeta {
  readonly slug: string;
  readonly title: string;
  readonly date: string;
  readonly updated?: string;
  readonly excerpt: string;
  readonly author: string;
  readonly tags: readonly string[];
}

const BLOG_DIR = path.join(process.cwd(), 'src', 'data', 'blog');

function parsePost(slug: string, raw: string): BlogPost {
  const { data, content } = matter(raw);
  const html = (marked.parse(content, { async: false }) as string)
    .replace(/<table>/g, '<div class="article-table-scroll" role="region" aria-label="Reference table" tabindex="0"><table>')
    .replace(/<\/table>/g, '</table></div>')
    // Keep article numbers such as 115(b)(ii) on one line: a word joiner stops a break between brackets.
    .replace(/\)\(/g, ')\u2060(');

  return {
    slug,
    title: data.title ?? slug,
    date: data.date ?? '',
    updated: data.updated,
    excerpt: data.excerpt ?? '',
    author: data.author ?? 'Thakkadi',
    tags: data.tags ?? [],
    content: html,
  };
}

export function getAllPosts(): readonly BlogPostMeta[] {
  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));

  return files
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), 'utf-8');
      const { data } = matter(raw);
      return {
        slug,
        title: data.title ?? slug,
        date: data.date ?? '',
        updated: data.updated,
        excerpt: data.excerpt ?? '',
        author: data.author ?? 'Thakkadi',
        tags: data.tags ?? [],
      };
    })
    .sort((a, b) => (a.date > b.date ? -1 : 1));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  const filePath = path.join(BLOG_DIR, `${slug}.md`);
  if (!fs.existsSync(filePath)) return undefined;

  const raw = fs.readFileSync(filePath, 'utf-8');
  return parsePost(slug, raw);
}

export function getAllSlugs(): string[] {
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''));
}
