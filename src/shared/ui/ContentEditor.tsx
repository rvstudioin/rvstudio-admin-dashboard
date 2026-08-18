import { useState } from 'react'

type ContentMode = 'text' | 'html'

type ContentEditorProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  rows?: number
  required?: boolean
}

const formatActions = [
  { label: 'Bold', open: '<strong>', close: '</strong>' },
  { label: 'Italic', open: '<em>', close: '</em>' },
  { label: 'Bulleted list', open: '<ul>\n<li>', close: '</li>\n</ul>' },
  { label: 'Numbered list', open: '<ol>\n<li>', close: '</li>\n</ol>' },
]

/** Provides accessible plain-text and controlled-HTML authoring without executing user markup. */
export function ContentEditor({ id, label, value, onChange, rows = 6, required = false }: ContentEditorProps) {
  const [mode, setMode] = useState<ContentMode>(value.includes('<') ? 'html' : 'text')
  const [selection, setSelection] = useState({ start: value.length, end: value.length })
  const [linkUrl, setLinkUrl] = useState('')

  const updateSelection = (event: React.SyntheticEvent<HTMLTextAreaElement>) => {
    const target = event.currentTarget
    setSelection({ start: target.selectionStart, end: target.selectionEnd })
  }

  const applyMarkup = (open: string, close: string) => {
    const next = `${value.slice(0, selection.start)}${open}${value.slice(selection.start, selection.end)}${close}${value.slice(selection.end)}`
    onChange(next)
    setSelection({ start: selection.start + open.length, end: selection.end + open.length })
  }

  const switchMode = (nextMode: ContentMode) => {
    if (nextMode === mode) return
    onChange(nextMode === 'text' ? stripHtml(value) : value ? `<p>${escapeHtml(value)}</p>` : '')
    setMode(nextMode)
  }

  return <div className="content-editor">
    <div className="content-editor-heading"><label className="field-label" htmlFor={id}>{label}</label><select className="input compact-input" aria-label={`${label} mode`} value={mode} onChange={(event) => switchMode(event.target.value as ContentMode)}><option value="text">Plain text</option><option value="html">HTML editor</option></select></div>
    {mode === 'html' ? <div className="content-toolbar" aria-label={`${label} formatting tools`}><div className="content-toolbar-group">{formatActions.map((action) => <button className="button button-quiet" type="button" key={action.label} onClick={() => applyMarkup(action.open, action.close)}>{action.label}</button>)}</div><label className="content-toolbar-field"><span className="sr-only">Font</span><select className="input" aria-label="Font" defaultValue="" onChange={(event) => event.target.value && applyMarkup(`<span style="font-family:${event.target.value}">`, '</span>')}><option value="">Font</option><option value="Georgia, serif">Georgia</option><option value="Arial, sans-serif">Arial</option><option value="Verdana, sans-serif">Verdana</option></select></label><label className="content-toolbar-field"><span className="sr-only">Alignment</span><select className="input" aria-label="Alignment" defaultValue="" onChange={(event) => event.target.value && applyMarkup(`<div style="text-align:${event.target.value}">`, '</div>')}><option value="">Align</option><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label><label className="content-toolbar-field"><span className="sr-only">Link URL</span><input className="input" aria-label="Link URL" type="url" placeholder="https://..." value={linkUrl} onChange={(event) => setLinkUrl(event.target.value)} onBlur={() => { if (linkUrl) { applyMarkup(`<a href="${escapeAttribute(linkUrl)}">`, '</a>'); setLinkUrl('') } }} /></label></div> : null}
    <textarea id={id} className="input textarea content-editor-input" value={value} onChange={(event) => onChange(event.target.value)} onSelect={updateSelection} onClick={updateSelection} onKeyUp={updateSelection} rows={rows} required={required} aria-describedby={`${id}-help`} />
    <small id={`${id}-help`} className="content-editor-help">{mode === 'html' ? 'Formatting is stored as HTML and sanitized before preview.' : 'Plain text is stored without formatting.'}</small>
  </div>
}

function stripHtml(value: string): string {
  return value.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function escapeAttribute(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}