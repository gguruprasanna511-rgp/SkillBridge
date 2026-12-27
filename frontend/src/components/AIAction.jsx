import { useState } from 'react'
import { LoaderCircle, Sparkles } from 'lucide-react'
import { api, getApiErrorMessage } from '../services/api'
import { Button, Card } from './ui'
import { ErrorState } from './ApiState'

export default function AIAction({
  endpoint,
  title,
  description,
  requestPayload = {},
  renderResult,
  onSuccess,
  disabled = false,
  buttonLabel = 'Generate with AI',
  children,
}) {
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  async function generate() {
    setBusy(true)
    setError('')
    setConsent(false)
    try {
      const response = await api.post(endpoint, { ...requestPayload, consent: true })
      const analysis = response.data.data
      setResult(analysis)
      await onSuccess?.(analysis)
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setBusy(false)
    }
  }

  return <Card className="mt-5 border-purple-100 bg-gradient-to-br from-white to-purple-50/40">
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-purple-100 text-purple-700"><Sparkles size={19} /></span>
      <div className="min-w-0 flex-1">
        <h2 className="font-extrabold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
      </div>
    </div>
    {children}
    <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-lg border border-purple-100 bg-white p-3 text-xs leading-5 text-slate-600">
      <input
        type="checkbox"
        checked={consent}
        onChange={(event) => setConsent(event.target.checked)}
        disabled={busy || disabled}
        className="mt-0.5 h-4 w-4 shrink-0 accent-purple-600"
      />
      <span>I agree to send the minimized information described above to the AI provider for this request. Personal identifiers and saved project URLs are not sent.</span>
    </label>
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <Button onClick={generate} disabled={busy || disabled || !consent}>
        {busy ? <><LoaderCircle size={15} className="animate-spin" /> Generating…</> : <><Sparkles size={15} />{buttonLabel}</>}
      </Button>
      <span className="text-xs text-slate-400">AI guidance is directional and should be reviewed.</span>
    </div>
    <ErrorState message={error} />
    {result && <div className="mt-5 border-t border-purple-100 pt-5" aria-live="polite">
      {renderResult ? renderResult(result.result, result) : <pre className="overflow-auto whitespace-pre-wrap text-xs text-slate-700">{JSON.stringify(result.result, null, 2)}</pre>}
    </div>}
  </Card>
}
