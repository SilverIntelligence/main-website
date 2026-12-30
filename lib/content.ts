import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { parse } from 'yaml';
import { z } from 'zod';
import { checkReadings } from './reading';

export interface MdxMetadata {
  title: string;
  description?: string;
  date?: string;
  author?: string;
  tags?: string[];
  slug: string;
}

export interface MdxContent {
  metadata: MdxMetadata;
  content: string;
  slug: string;
}

const contentDirectory = path.join(process.cwd(), 'content');

type Collection = 'docs' | 'research' | 'blog';
const researchMetadata = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  date: z
    .string()
    .date()
    .or(z.string().datetime({ offset: true })),
  tags: z.array(z.string()).optional(),
  author: z.string().optional(),
});

export function parseArticle(type: Collection, slug: string, raw: string): MdxContent {
  try {
    const { data, content } = matter(
      raw,
      type === 'research' ? { engines: { yaml: (text: string) => parse(text.trim()) } } : {}
    );
    const fields = type === 'research' ? researchMetadata.parse(data) : data;
    return {
      slug,
      content,
      metadata: {
        slug,
        title: fields.title || slug,
        description: fields.description,
        date: fields.date ? new Date(fields.date).toISOString() : undefined,
        author: fields.author,
        tags: fields.tags || [],
      },
    };
  } catch (error) {
    const reason =
      error instanceof z.ZodError
        ? error.issues.map((i) => i.path.join('.') + ' ' + i.message).join(', ')
        : String(error);
    throw new Error('content/' + type + '/' + slug + '.mdx — ' + reason);
  }
}

function load(type: Collection, slug: string) {
  return parseArticle(
    type,
    slug,
    fs.readFileSync(path.join(contentDirectory, type, slug + '.mdx'), 'utf8')
  );
}
export async function getAllMdxFiles(type: Collection): Promise<MdxContent[]> {
  return (await getAllSlugs(type))
    .map((slug) => load(type, slug))
    .sort((a, b) => (b.metadata.date ?? '').localeCompare(a.metadata.date ?? ''));
}
export async function getMdxBySlug(type: Collection, slug: string): Promise<MdxContent | null> {
  if (!fs.existsSync(path.join(contentDirectory, type, slug + '.mdx'))) return null;
  return load(type, slug);
}
export async function getAllSlugs(type: Collection): Promise<string[]> {
  const directory = path.join(contentDirectory, type);
  const slugs = fs.existsSync(directory)
    ? fs
        .readdirSync(directory)
        .filter((file) => file.endsWith('.mdx'))
        .map((file) => file.slice(0, -4))
    : [];
  if (type === 'research') checkReadings(slugs);
  return slugs;
}
