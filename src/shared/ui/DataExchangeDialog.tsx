import { useRef, useState } from 'react'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { parseCsv } from '../data/dataExchange'

type DataExchangeDialogProps = {
  open: boolean
  title: string
  fieldSummary: string
  initialJson: string
  /** Converts parsed CSV rows into the section's JSON payload shape. */
  csvToJson: (rows: Array<Record<string, string>>) => unknown
  /** Throws with a row-numbered message when the payload is invalid; returns a review summary. */
  validate: (payload: unknown) => string
  onConfirm: (payload: unknown) => Promise<void>
  onClose: () => void
}

/** Reviews, edits, and confirms JSON or CSV payloads before a section import is applied. */
export function DataExchangeDialog({ open, title, fieldSummary, initialJson, csvToJson, validate, onConfirm, onClose }: DataExchangeDialogProps) {
  const [text, setText] = useState(initialJson)
  const [summary, setSummary] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileInput = useRef<HTMLInputElement>(null)
  const reset = (value: string) => { setText(value); setSummary(null); setError(null); setConfirmed(false) }
  const parse = (): unknown => JSON.parse(text)
  const review = () => {
    try { setSummary(validate(parse())); setError(null); setConfirmed(true) }
    catch (caught) { setSummary(null); setConfirmed(false); setError(caught instanceof Error ? caught.message : 'The payload could not be parsed.') }
  }
  const loadFile = async (file: File) => {
    try {
      const contents = await file.text()
      reset(file.name.toLowerCase().endsWith('.csv') ? JSON.stringify(csvToJson(parseCsv(contents)), null, 2) : JSON.stringify(JSON.parse(contents), null, 2))
    } catch { setError('The selected file could not be read as JSON or CSV.') }
  }
  const confirm = async () => {
    setBusy(true)
    try { await onConfirm(parse()); onClose() }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'The import could not be applied.') }
    finally { setBusy(false) }
  }
  return <Dialog open={open} title={title} className="dialog-wide" onClose={onClose}>
    <div className="form-stack">
      <p className="row-meta">{fieldSummary}</p>
      <div className="editor-actions">
        <Button variant="quiet" type="button" onClick={() => fileInput.current?.click()}>Load file (JSON or CSV)</Button>
        <input ref={fileInput} className="sr-only" type="file" accept=".json,.csv,application/json,text/csv" onChange={(event) => { const file = event.target.files?.[0]; if (file) void loadFile(file); event.target.value = '' }} />
      </div>
      <label className="field">
        <span className="field-label">Data (JSON)</span>
        <textarea className="input textarea" rows={14} spellCheck={false} value={text} onChange={(event) => reset(event.target.value)} />
      </label>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {summary ? <p className="form-success" role="status">{summary}</p> : null}
      <div className="editor-actions">
        <Button variant="quiet" type="button" onClick={onClose}>Cancel</Button>
        <Button variant="quiet" type="button" onClick={review}>Validate</Button>
        <Button type="button" disabled={!confirmed || busy} onClick={() => void confirm()}>Confirm import</Button>
      </div>
    </div>
  </Dialog>
}
