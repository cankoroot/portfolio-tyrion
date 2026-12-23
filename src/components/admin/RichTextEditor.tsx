'use client';

import * as React from 'react';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Markdown } from '@tiptap/markdown';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Code2,
  FileCode2,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
  X,
} from 'lucide-react';
import { cn, isSafeInternalPath, safeExternalUrl, safeMediaPath } from '@/lib/utils';

export interface RichTextEditorProps {
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  minHeightClass?: string;
}

function validateSafeLinkHref(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return null;
  }
  if (isSafeInternalPath(trimmed)) {
    return trimmed;
  }
  if (/^mailto:/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'mailto:' && parsed.pathname.includes('@')) {
        return parsed.toString();
      }
    } catch {
      return null;
    }
    return null;
  }
  return safeExternalUrl(trimmed);
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'İçerik yazın...',
  ariaLabel = 'Rich text editor',
  minHeightClass = 'min-h-[260px]',
}: RichTextEditorProps) {
  const [mode, setMode] = React.useState<'visual' | 'markdown'>('visual');
  const [inlinePrompt, setInlinePrompt] = React.useState<'link' | 'image' | null>(null);
  const [urlDraft, setUrlDraft] = React.useState('');
  const [urlError, setUrlError] = React.useState<string | null>(null);
  const lastExternalValueRef = React.useRef(value);

  const editor = useEditor({
    immediatelyRender: false,
    content: value,
    contentType: 'markdown',
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: false,
      }),
      Markdown,
      Link.configure({
        openOnClick: false,
        autolink: false,
        isAllowedUri: (url) => Boolean(validateSafeLinkHref(url)),
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      Image.configure({
        allowBase64: false,
        HTMLAttributes: {
          loading: 'lazy',
          referrerPolicy: 'no-referrer',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    editorProps: {
      attributes: {
        'aria-label': ariaLabel,
        class: cn(
          'prose prose-invert max-w-none px-4 py-3 text-sm leading-relaxed text-[#f0ede6]/90 focus:outline-none',
          'prose-headings:font-display prose-headings:text-[#f0ede6] prose-a:text-[#ff4d00] prose-code:text-[#ff4d00]',
          'prose-pre:rounded-[2px] prose-pre:border prose-pre:border-[#f0ede6]/14 prose-pre:bg-[#0a0b0c]',
          minHeightClass
        ),
      },
    },
    onUpdate({ editor: current }) {
      const md = current.getMarkdown();
      lastExternalValueRef.current = md;
      onChange(md);
    },
  });

  // Sync when parent swaps record (e.g. clicking Edit on a different row or TR/EN tab switch)
  React.useEffect(() => {
    if (!editor) return;
    if (value === lastExternalValueRef.current) return;
    lastExternalValueRef.current = value;
    editor.commands.setContent(value, { contentType: 'markdown', emitUpdate: false });
  }, [value, editor]);

  const switchMode = (next: 'visual' | 'markdown') => {
    if (next === mode) return;
    setInlinePrompt(null);
    setUrlError(null);
    if (next === 'visual' && editor) {
      editor.commands.setContent(value, { contentType: 'markdown', emitUpdate: false });
      lastExternalValueRef.current = value;
    }
    setMode(next);
  };

  const applyInlinePrompt = () => {
    if (!editor || !inlinePrompt) return;
    if (inlinePrompt === 'link') {
      const safeHref = validateSafeLinkHref(urlDraft);
      if (!safeHref) {
        setUrlError('Yalnızca https://, http://, mailto: veya güvenli iç /yol kabul edilir.');
        return;
      }
      editor.chain().focus().extendMarkRange('link').setLink({ href: safeHref }).run();
    } else {
      const safeSrc = safeMediaPath(urlDraft);
      if (!safeSrc) {
        setUrlError('Yalnızca /projects/* veya https:// raster görseller (.svg yasak) kabul edilir.');
        return;
      }
      editor.chain().focus().setImage({ src: safeSrc }).run();
    }
    setInlinePrompt(null);
    setUrlDraft('');
    setUrlError(null);
  };

  const toolbarBtn =
    'inline-flex h-7 w-7 items-center justify-center rounded-[1px] border border-transparent text-[#8a8984] transition-colors hover:border-[#f0ede6]/20 hover:bg-[#181a1f] hover:text-[#f0ede6] disabled:opacity-35';

  return (
    <div className="overflow-hidden rounded-[2px] border border-[#f0ede6]/16 bg-[#0e1013]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0ede6]/12 bg-[#121316] px-2.5 py-2">
        <div className="flex flex-wrap items-center gap-0.5" role="toolbar" aria-label="Biçimlendirme">
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleBold().run()}
            aria-label="Kalın"
            className={cn(toolbarBtn, editor?.isActive('bold') && 'border-[#ff4d00]/50 text-[#ff4d00]')}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            aria-label="İtalik"
            className={cn(toolbarBtn, editor?.isActive('italic') && 'border-[#ff4d00]/50 text-[#ff4d00]')}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            aria-label="Başlık H2"
            className={cn(
              toolbarBtn,
              editor?.isActive('heading', { level: 2 }) && 'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <Heading2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            aria-label="Başlık H3"
            className={cn(
              toolbarBtn,
              editor?.isActive('heading', { level: 3 }) && 'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <Heading3 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            aria-label="Madde liste"
            className={cn(
              toolbarBtn,
              editor?.isActive('bulletList') && 'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <List className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            aria-label="Numaralı liste"
            className={cn(
              toolbarBtn,
              editor?.isActive('orderedList') && 'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            aria-label="Alıntı"
            className={cn(
              toolbarBtn,
              editor?.isActive('blockquote') && 'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <Quote className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
            aria-label="Kod bloğu"
            className={cn(
              toolbarBtn,
              editor?.isActive('codeBlock') && 'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <Code2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => {
              setInlinePrompt((prev) => (prev === 'link' ? null : 'link'));
              setUrlDraft('');
              setUrlError(null);
            }}
            aria-label="Bağlantı ekle"
            className={cn(
              toolbarBtn,
              (editor?.isActive('link') || inlinePrompt === 'link') &&
                'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <Link2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor}
            onClick={() => {
              setInlinePrompt((prev) => (prev === 'image' ? null : 'image'));
              setUrlDraft('');
              setUrlError(null);
            }}
            aria-label="Görsel ekle"
            className={cn(
              toolbarBtn,
              inlinePrompt === 'image' && 'border-[#ff4d00]/50 text-[#ff4d00]'
            )}
          >
            <ImageIcon className="h-3.5 w-3.5" />
          </button>
          <span className="mx-1 h-4 w-px bg-[#f0ede6]/12" aria-hidden="true" />
          <button
            type="button"
            disabled={mode !== 'visual' || !editor?.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
            aria-label="Geri al"
            className={toolbarBtn}
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={mode !== 'visual' || !editor?.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
            aria-label="İleri al"
            className={toolbarBtn}
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="inline-flex rounded-[2px] border border-[#f0ede6]/16 bg-[#0a0b0c] p-0.5 font-mono text-[10px] uppercase">
          <button
            type="button"
            onClick={() => switchMode('visual')}
            className={cn(
              'rounded-[1px] px-2.5 py-1 transition-colors',
              mode === 'visual'
                ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                : 'text-[#8a8984] hover:text-[#f0ede6]'
            )}
          >
            Görsel
          </button>
          <button
            type="button"
            onClick={() => switchMode('markdown')}
            className={cn(
              'inline-flex items-center gap-1 rounded-[1px] px-2.5 py-1 transition-colors',
              mode === 'markdown'
                ? 'bg-[#ff4d00] font-semibold text-[#0a0b0c]'
                : 'text-[#8a8984] hover:text-[#f0ede6]'
            )}
          >
            <FileCode2 className="h-3 w-3" />
            <span>Markdown</span>
          </button>
        </div>
      </div>

      {inlinePrompt ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#f0ede6]/12 bg-[#0a0b0c] px-3 py-2">
          <input
            type="text"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyInlinePrompt();
              } else if (e.key === 'Escape') {
                setInlinePrompt(null);
              }
            }}
            placeholder={
              inlinePrompt === 'link'
                ? 'https://... veya /tr/projeler'
                : '/projects/ornek.png veya https://...'
            }
            aria-label={inlinePrompt === 'link' ? 'Bağlantı URL' : 'Görsel URL'}
            className="h-7 flex-1 rounded-[2px] border border-[#f0ede6]/18 bg-[#121316] px-2.5 font-mono text-xs text-[#f0ede6] placeholder:text-[#8a8984] focus:border-[#ff4d00] focus:outline-none"
          />
          <button
            type="button"
            onClick={applyInlinePrompt}
            className="h-7 rounded-[2px] bg-[#ff4d00] px-3 font-mono text-[10px] font-semibold text-[#0a0b0c] uppercase"
          >
            Ekle
          </button>
          <button
            type="button"
            onClick={() => {
              setInlinePrompt(null);
              setUrlError(null);
            }}
            aria-label="İptal"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#f0ede6]/16 text-[#8a8984] hover:text-[#f0ede6]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
          {urlError ? (
            <p className="w-full font-mono text-[10px] text-[#ff4d00]">{urlError}</p>
          ) : null}
        </div>
      ) : null}

      {mode === 'visual' ? (
        <EditorContent editor={editor} />
      ) : (
        <textarea
          value={value}
          onChange={(event) => {
            lastExternalValueRef.current = event.target.value;
            onChange(event.target.value);
          }}
          placeholder={placeholder}
          aria-label={`${ariaLabel} (Markdown)`}
          spellCheck={false}
          className={cn(
            'w-full resize-y bg-[#0a0b0c] px-4 py-3 font-mono text-xs leading-relaxed text-[#f0ede6] placeholder:text-[#8a8984]/70 focus:outline-none',
            minHeightClass
          )}
        />
      )}
    </div>
  );
}
