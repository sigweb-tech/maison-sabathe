'use client'

import { useEffect, useState } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'

// Convertit du texte brut (paragraphes séparés par \n\n) en HTML si nécessaire
function toHtml(value: string): string {
  if (!value) return ''
  if (value.trimStart().startsWith('<')) return value
  return value
    .split(/\n\n+/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => `<p>${t}</p>`)
    .join('')
}

type Props = {
  name: string
  defaultValue?: string
  minRows?: number
  full?: boolean // active titres H2/H3 + listes
}

export function RichTextEditor({ name, defaultValue, minRows = 6, full = false }: Props) {
  const [htmlValue, setHtmlValue] = useState(() => toHtml(defaultValue ?? ''))

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: full ? { levels: [2, 3] } : false,
        blockquote: false,
        codeBlock: false,
        code: false,
        horizontalRule: false,
        bulletList: full ? {} : false,
        orderedList: full ? {} : false,
        listItem: full ? {} : false,
        strike: false,
      }),
      Underline,
    ],
    content: toHtml(defaultValue ?? ''),
    onUpdate({ editor }) {
      setHtmlValue(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: 'rich-editor-content',
        style: `min-height: ${minRows * 1.625}rem`,
      },
    },
    immediatelyRender: false,
  })

  useEffect(() => {
    if (editor) {
      setHtmlValue(editor.getHTML())
    }
  }, [editor])

  const btn = (active: boolean) =>
    `w-7 h-7 flex items-center justify-center rounded text-sm font-inter transition-colors ${
      active
        ? 'bg-beige-dore text-charbon'
        : 'text-gris-chaud hover:bg-beige-clair hover:text-charbon'
    }`

  return (
    <div className="border border-beige-clair rounded-btn overflow-hidden focus-within:ring-2 focus-within:ring-beige-dore focus-within:border-transparent">
      {/* Barre d'outils */}
      <div className="flex items-center gap-0.5 px-2 py-1.5 border-b border-beige-clair bg-blanc-casse flex-wrap">
        <button type="button" onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleBold().run() }} className={btn(editor?.isActive('bold') ?? false)} title="Gras">
          <strong>G</strong>
        </button>
        <button type="button" onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleItalic().run() }} className={btn(editor?.isActive('italic') ?? false)} title="Italique">
          <em>I</em>
        </button>
        <button type="button" onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleUnderline().run() }} className={btn(editor?.isActive('underline') ?? false)} title="Souligné">
          <span className="underline">S</span>
        </button>

        {full && (
          <>
            <span className="w-px h-4 bg-beige-clair mx-1" />
            <button type="button" onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleHeading({ level: 2 }).run() }} className={btn(editor?.isActive('heading', { level: 2 }) ?? false)} title="Titre H2">
              <span className="text-xs font-bold">H2</span>
            </button>
            <button type="button" onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleHeading({ level: 3 }).run() }} className={btn(editor?.isActive('heading', { level: 3 }) ?? false)} title="Titre H3">
              <span className="text-xs font-bold">H3</span>
            </button>
            <span className="w-px h-4 bg-beige-clair mx-1" />
            <button type="button" onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleBulletList().run() }} className={btn(editor?.isActive('bulletList') ?? false)} title="Liste à puces">
              <span className="text-xs">•—</span>
            </button>
            <button type="button" onMouseDown={(e) => { e.preventDefault(); editor?.chain().focus().toggleOrderedList().run() }} className={btn(editor?.isActive('orderedList') ?? false)} title="Liste numérotée">
              <span className="text-xs">1—</span>
            </button>
          </>
        )}
      </div>

      {/* Zone de texte */}
      <EditorContent
        editor={editor}
        className="px-3 py-2.5 text-sm font-inter text-charbon bg-white"
      />

      {/* Input caché pour la soumission du formulaire */}
      <input
        type="hidden"
        name={name}
        value={htmlValue}
        onChange={() => {}}
      />
    </div>
  )
}
