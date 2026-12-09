import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react'

// Alap szövegszerkesztés a GYT-dokumentációban (2026.12.09., Marci kérésére):
// "alap szövegszerkesztési tudás: félkövér, felsorolás folytatása. A
// gyorsgombbal betett szöveget ne új sorba tegye, hanem oda, ahol épp a
// kurzor van." Egyeztetés után Word-szerű (WYSIWYG) szerkesztő: kis eszközsor
// (B, • lista, 1. lista), Cmd/Ctrl+B, felsorolásban az Enter új pontot kezd,
// üres ponton az Enter kilép a listából (ez a böngésző saját viselkedése
// `contentEditable`-ben). Ha egy sor „- ”, „* ” vagy „• ” jellel kezdődik,
// automatikusan felsorolássá alakul, „1. ” jellel számozott listává.
//
// Az érték HTML-szöveg, de csak egy szűk, ártalmatlan elemkészlet maradhat
// benne (ld. `sanitizeRichText`) — beillesztéskor is csak a sima szöveg kerül
// be, a formázás nem.

const ALLOWED = new Set(['B', 'STRONG', 'UL', 'OL', 'LI', 'BR', 'DIV', 'P'])

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** a régi, sima szöveges értékeket (sortörésekkel) is kezeli: ha nincs
 * benne HTML-elem, a sortörésekből `<br>` lesz. */
export function sanitizeRichText(value: string): string {
  if (!value) return ''
  if (!/<[a-z][\s\S]*>/i.test(value)) return escapeHtml(value).replace(/\n/g, '<br>')
  const doc = new DOMParser().parseFromString(`<div>${value}</div>`, 'text/html')
  const root = doc.body.firstElementChild as HTMLElement
  function clean(node: Node) {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement
        clean(el)
        if (ALLOWED.has(el.tagName)) {
          for (const attr of Array.from(el.attributes)) el.removeAttribute(attr.name)
        } else {
          el.replaceWith(...Array.from(el.childNodes))
        }
      } else if (child.nodeType !== Node.TEXT_NODE) {
        child.remove()
      }
    }
  }
  clean(root)
  return root.innerHTML
}

/** a formázás nélküli szöveg — üresség-ellenőrzéshez. */
export function richTextPlain(value: string): string {
  if (!value) return ''
  if (!/<[a-z][\s\S]*>/i.test(value)) return value
  return new DOMParser().parseFromString(value, 'text/html').body.textContent ?? ''
}

export function isRichTextEmpty(value: string): boolean {
  return !richTextPlain(value).trim()
}

/** csak-olvasható megjelenítés (rögzített, zárolt és nyomtatási nézet). */
export function RichTextView({ value, empty, className }: { value: string; empty?: React.ReactNode; className?: string }) {
  if (isRichTextEmpty(value)) return <p className={`mb-0 ${className ?? ''}`}>{empty ?? '—'}</p>
  return <div className={`rich-text ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: sanitizeRichText(value) }} />
}

export type RichTextEditorHandle = {
  /** a szöveget oda szúrja be, ahol a kurzor utoljára állt a mezőben —
   * ha még nem volt benne kurzor, a végére. */
  insertText: (text: string) => void
}

type Props = {
  value: string
  onChange: (html: string) => void
  ariaLabel: string
  placeholder?: string
  /** a szerkesztőfelület minimális magassága sorokban (mint a textarea `rows`-a). */
  rows?: number
  className?: string
  /** kis mezőknél (pl. a sablon mezői) az eszközsor csak akkor látszik,
   * amikor a mezőben van a kurzor — a címke sorának jobb szélén, hogy ne
   * zsúfolja tele az oldalt. */
  compact?: boolean
}

const RichTextEditor = forwardRef<RichTextEditorHandle, Props>(function RichTextEditor(
  { value, onChange, ariaLabel, placeholder, rows = 3, className, compact },
  ref
) {
  const elRef = useRef<HTMLDivElement>(null)
  const lastRange = useRef<Range | null>(null)
  const lastEmitted = useRef<string | null>(null)

  // kívülről érkező érték (pl. mentés utáni visszaállítás, sablonváltás) —
  // csak akkor írjuk felül a DOM-ot, ha nem a saját gépelésünk visszhangja,
  // különben a kurzor a mező elejére ugrana.
  useLayoutEffect(() => {
    const el = elRef.current
    if (!el) return
    if (value === lastEmitted.current) return
    const html = sanitizeRichText(value)
    if (el.innerHTML !== html) el.innerHTML = html
    lastEmitted.current = value
  }, [value])

  // a kurzor helyét minden kijelölés-változáskor eltesszük (nyilak, egér,
  // Shift+kijelölés), hogy a gyorsgomb pontosan oda szúrjon be.
  useLayoutEffect(() => {
    document.addEventListener('selectionchange', saveRange)
    return () => document.removeEventListener('selectionchange', saveRange)
  })

  function emit() {
    const el = elRef.current
    if (!el) return
    // a böngésző kiürített mezőben gyakran egy árva `<br>`-t hagy — ilyenkor
    // tényleg üresre állítjuk, hogy a helyőrző szöveg újra megjelenjen.
    if (!el.textContent?.trim() && !el.querySelector('li')) el.innerHTML = ''
    const html = el.innerHTML
    lastEmitted.current = html
    onChange(html)
  }

  function saveRange() {
    const el = elRef.current
    const sel = window.getSelection()
    if (!el || !sel || sel.rangeCount === 0) return
    const range = sel.getRangeAt(0)
    if (el.contains(range.commonAncestorContainer)) lastRange.current = range.cloneRange()
  }

  function restoreRange() {
    const el = elRef.current
    if (!el) return
    el.focus()
    const sel = window.getSelection()
    if (!sel) return
    sel.removeAllRanges()
    if (lastRange.current && el.contains(lastRange.current.commonAncestorContainer)) {
      sel.addRange(lastRange.current)
    } else {
      const range = document.createRange()
      range.selectNodeContents(el)
      range.collapse(false)
      sel.addRange(range)
    }
  }

  function exec(command: string) {
    restoreRange()
    document.execCommand(command)
    saveRange()
    emit()
  }

  useImperativeHandle(ref, () => ({
    insertText(text: string) {
      restoreRange()
      const sel = window.getSelection()
      // ha a kurzor közvetlenül egy szó után áll, egy szóközt teszünk elé,
      // hogy a beszúrt szöveg ne tapadjon hozzá.
      let prefix = ''
      if (sel && sel.rangeCount > 0) {
        const r = sel.getRangeAt(0)
        if (r.startContainer.nodeType === Node.TEXT_NODE && r.startOffset > 0) {
          const prev = (r.startContainer.textContent ?? '')[r.startOffset - 1]
          if (prev && !/\s/.test(prev)) prefix = ' '
        }
      }
      document.execCommand('insertText', false, prefix + text)
      saveRange()
      emit()
    },
  }))

  // „- ”, „* ”, „• ” a sor elején → felsorolás; „1. ” → számozott lista.
  function autoList() {
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return
    const node = sel.anchorNode
    if (!node || node.nodeType !== Node.TEXT_NODE) return
    const text = node.textContent ?? ''
    const before = text.slice(0, sel.anchorOffset).replace(/ /g, ' ')
    const marker = before === '- ' || before === '* ' || before === '• ' ? 'ul' : before === '1. ' ? 'ol' : null
    if (!marker) return
    // csak a sor (blokk) legelején, és ha még nem vagyunk listában
    let block: Node | null = node
    while (block && block !== elRef.current && block.parentNode !== elRef.current) {
      if ((block as HTMLElement).tagName === 'LI') return
      block = block.parentNode
    }
    if (node.previousSibling && node.previousSibling.nodeName !== 'BR') return
    const range = document.createRange()
    range.setStart(node, 0)
    range.setEnd(node, sel.anchorOffset)
    sel.removeAllRanges()
    sel.addRange(range)
    document.execCommand('delete')
    document.execCommand(marker === 'ul' ? 'insertUnorderedList' : 'insertOrderedList')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault()
      document.execCommand('bold')
      emit()
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLDivElement>) {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, text)
    emit()
  }

  const toolbarBtn = (label: React.ReactNode, title: string, command: string) => (
    <button
      type="button"
      className="rich-text-tool"
      title={title}
      aria-label={title}
      // a mousedown alapértelmezése elvenné a fókuszt a mezőtől, és elveszne
      // a kijelölés — így a formázás a kijelölt szövegre hat.
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => exec(command)}
    >
      {label}
    </button>
  )

  return (
    <div className={`rich-text-editor ${compact ? 'rich-text-editor--compact' : ''} ${className ?? ''}`}>
      <div className="rich-text-toolbar" role="toolbar" aria-label={`${ariaLabel} – formázás`}>
        {toolbarBtn(<b>B</b>, 'félkövér (Cmd/Ctrl+B)', 'bold')}
        {toolbarBtn('• lista', 'felsorolás', 'insertUnorderedList')}
        {toolbarBtn('1. lista', 'számozott lista', 'insertOrderedList')}
      </div>
      <div
        ref={elRef}
        className="form-control rich-text rich-text-input"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        data-placeholder={placeholder}
        style={{ minHeight: `${rows * 1.5 + 0.75}em` }}
        onInput={() => {
          autoList()
          saveRange()
          emit()
        }}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
      />
    </div>
  )
})

export default RichTextEditor
