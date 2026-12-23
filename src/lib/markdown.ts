import 'server-only';
import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import {
  createHighlighter,
  createJavaScriptRegexEngine,
  type BuiltinLanguage,
  type Highlighter,
} from 'shiki';
import { unified } from 'unified';
import { isSafeInternalPath, safeExternalUrl, slugifyHeading } from '@/lib/utils';
import type { TocItem } from '@/types/content';

const BUNDLED_LANGS: BuiltinLanguage[] = [
  'typescript',
  'tsx',
  'javascript',
  'sql',
  'bash',
  'dart',
  'json',
  'yaml',
  'css',
  'html',
  'glsl',
  'diff',
];

const LANG_ALIASES: Record<string, string> = {
  ts: 'typescript',
  js: 'javascript',
  sh: 'bash',
  shell: 'bash',
  yml: 'yaml',
  postgres: 'sql',
  postgresql: 'sql',
  text: 'plaintext',
  txt: 'plaintext',
};

const SUPPORTED_LANG_SET = new Set<string>([...BUNDLED_LANGS, 'plaintext']);

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighterSingleton(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ['github-dark-default'],
      langs: BUNDLED_LANGS,
      engine: createJavaScriptRegexEngine(),
    }).catch((error: unknown) => {
      highlighterPromise = null;
      throw error;
    });
  }
  return highlighterPromise;
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function extractPlainText(node: HastNode): string {
  if (node.type === 'text' && typeof node.value === 'string') {
    return node.value;
  }
  if (!Array.isArray(node.children)) {
    return '';
  }
  return node.children.map(extractPlainText).join('');
}

function normalizeCodeLanguage(node: HastNode): void {
  if (node.tagName !== 'pre' || !Array.isArray(node.children)) {
    return;
  }

  const codeNode = node.children.find(
    (child) => child.type === 'element' && child.tagName === 'code'
  );
  if (!codeNode) {
    return;
  }

  const props = (codeNode.properties ??= {});
  const classes = Array.isArray(props.className)
    ? props.className.filter((item): item is string => typeof item === 'string')
    : [];

  let detected = 'plaintext';
  const nextClasses: string[] = [];

  for (const cls of classes) {
    if (cls.startsWith('language-')) {
      const rawLang = cls.slice('language-'.length).toLowerCase().trim();
      const mapped = LANG_ALIASES[rawLang] ?? rawLang;
      detected = SUPPORTED_LANG_SET.has(mapped) ? mapped : 'plaintext';
    } else {
      nextClasses.push(cls);
    }
  }

  nextClasses.push(`language-${detected}`);
  props.className = nextClasses;

  const preProps = (node.properties ??= {});
  preProps['data-language'] = detected;
}

function walkTree(node: HastNode, visitor: (current: HastNode) => void): void {
  visitor(node);
  if (!Array.isArray(node.children)) {
    return;
  }
  for (const child of node.children) {
    walkTree(child, visitor);
  }
}

function rehypeExtractTocAndNormalizeCode(toc: TocItem[]) {
  const seenIds = new Map<string, number>();

  return () => (tree: HastNode) => {
    walkTree(tree, (node) => {
      if (node.type !== 'element') {
        return;
      }

      if (node.tagName === 'pre') {
        normalizeCodeLanguage(node);
        return;
      }

      if (node.tagName === 'a') {
        const props = (node.properties ??= {});
        const rawHref = typeof props.href === 'string' ? props.href.trim() : '';

        delete props.target;
        delete props.rel;

        if (!rawHref || /[\u0000-\u001f\u007f]/.test(rawHref)) {
          delete props.href;
          return;
        }

        if (rawHref.startsWith('#')) {
          props.href = rawHref;
          return;
        }

        if (isSafeInternalPath(rawHref)) {
          props.href = rawHref;
          return;
        }

        if (/^mailto:/i.test(rawHref)) {
          try {
            const mailUrl = new URL(rawHref);
            if (mailUrl.protocol === 'mailto:' && mailUrl.pathname.includes('@')) {
              props.href = mailUrl.toString();
              return;
            }
          } catch {
            // Fall through and strip invalid mailto link.
          }
          delete props.href;
          return;
        }

        const safeUrl = safeExternalUrl(rawHref);
        if (safeUrl) {
          props.href = safeUrl;
          props.target = '_blank';
          props.rel = 'noopener noreferrer';
          return;
        }

        delete props.href;
        return;
      }

      if (node.tagName === 'img') {
        const props = (node.properties ??= {});
        const rawSrc = typeof props.src === 'string' ? props.src.trim() : '';
        const validSrc = isSafeInternalPath(rawSrc)
          ? rawSrc
          : safeExternalUrl(rawSrc);

        if (!validSrc) {
          delete props.src;
          return;
        }

        props.src = validSrc;
        props.loading = 'lazy';
        props.referrerPolicy = 'no-referrer';
        return;
      }

      if (node.tagName === 'h2' || node.tagName === 'h3') {
        const text = extractPlainText(node).trim();
        if (!text) {
          return;
        }
        // Prefix generated heading IDs to prevent DOM clobbering and landmark collisions.
        const slug = slugifyHeading(text) || 'section';
        const baseId = `heading-${slug}`;
        const count = seenIds.get(baseId) ?? 0;
        seenIds.set(baseId, count + 1);
        const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

        node.properties = {
          ...(node.properties ?? {}),
          id,
        };

        toc.push({
          id,
          text,
          level: node.tagName === 'h2' ? 2 : 3,
        });
      }
    });
  };
}

const DISALLOWED_GLOBAL_ATTRS = new Set([
  'id',
  'name',
  'action',
  'encType',
  'method',
  'prompt',
  'htmlFor',
  'useMap',
]);

const sanitizedGlobalAttributes = (defaultSchema.attributes?.['*'] ?? []).filter(
  (attr) => !(typeof attr === 'string' && DISALLOWED_GLOBAL_ATTRS.has(attr))
);

const sanitizeSchema: NonNullable<Parameters<typeof rehypeSanitize>[0]> = {
  ...defaultSchema,
  strip: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'noscript'],
  protocols: {
    cite: ['http', 'https'],
    href: ['http', 'https', 'mailto'],
    longDesc: ['http', 'https'],
    src: ['http', 'https'],
  },
  attributes: {
    ...defaultSchema.attributes,
    '*': sanitizedGlobalAttributes,
    code: [['className', /^language-[a-z0-9_-]+$/i] as [string, RegExp]],
    a: ['href', 'title'],
    img: ['src', 'alt', 'title', 'width', 'height'],
  },
};

const CODE_DIRECTIVE_PATTERN =
  /(?:\/\/|--|#|\/\*)[ \t]*\[!code[ \t]+(highlight|\+\+|--)\][ \t]*(?:\*\/)?[ \t]*$/i;

function applyLineDirective(node: HastNode): 'highlight' | 'add' | 'remove' | null {
  if (!Array.isArray(node.children)) {
    return null;
  }

  for (let i = node.children.length - 1; i >= 0; i -= 1) {
    const child = node.children[i];
    if (child.type === 'text' && typeof child.value === 'string') {
      const match = CODE_DIRECTIVE_PATTERN.exec(child.value);
      if (match) {
        child.value = child.value
          .replace(CODE_DIRECTIVE_PATTERN, '')
          .trimEnd();
        const token = match[1].toLowerCase();
        return token === '++' ? 'add' : token === '--' ? 'remove' : 'highlight';
      }
      if (child.value.trim().length > 0) {
        return null;
      }
    } else if (Array.isArray(child.children)) {
      const nested = applyLineDirective(child);
      if (nested) {
        return nested;
      }
    }
  }
  return null;
}

export async function renderMarkdown(
  markdown: string
): Promise<{ html: string; toc: TocItem[] }> {
  if (typeof markdown !== 'string' || !markdown) {
    return { html: '', toc: [] };
  }

  const toc: TocItem[] = [];
  const highlighter = await getHighlighterSingleton();

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: false })
    .use(rehypeSanitize, sanitizeSchema)
    .use(rehypeExtractTocAndNormalizeCode(toc))
    .use(rehypeShikiFromHighlighter, highlighter, {
      theme: 'github-dark-default',
      fallbackLanguage: 'plaintext',
      transformers: [
        {
          line(node, line) {
            node.properties['data-line'] = String(line);
            const directive = applyLineDirective(node as unknown as HastNode);
            if (directive === 'highlight') {
              node.properties['data-highlight'] = 'true';
            } else if (directive === 'add' || directive === 'remove') {
              node.properties['data-diff'] = directive;
            } else if (this.options.lang === 'diff') {
              const raw = extractPlainText(node as unknown as HastNode);
              if (raw.startsWith('+') && !raw.startsWith('+++')) {
                node.properties['data-diff'] = 'add';
              } else if (raw.startsWith('-') && !raw.startsWith('---')) {
                node.properties['data-diff'] = 'remove';
              }
            }
          },
          pre(node) {
            const lang = this.options.lang;
            node.properties['data-language'] = SUPPORTED_LANG_SET.has(lang)
              ? lang
              : 'plaintext';
            node.properties['data-line-numbers'] = 'true';

            const codeEl = node.children.find(
              (child): child is Extract<typeof child, { type: 'element' }> =>
                child.type === 'element' && child.tagName === 'code'
            );
            const hasDiff = Boolean(
              codeEl?.children.some(
                (child) =>
                  child.type === 'element' &&
                  typeof child.properties?.['data-diff'] === 'string'
              )
            );
            if (hasDiff) {
              node.properties['data-has-diff'] = 'true';
            }
          },
        },
      ],
    })
    .use(rehypeStringify);

  const file = await processor.process(markdown);

  return {
    html: String(file),
    toc,
  };
}
