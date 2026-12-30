import { useState } from 'react'
import { parsePartsList } from '../api'
import { useSessionState } from '../hooks/useSessionState'

const EXAMPLE = 'e.g. 12 connector cubes, 4 full beams and 2 curved beams'

export default function ImportPanel({ onAdd }) {
  const [apiKey, setApiKey] = useSessionState('rokenbok.anthropicKey')
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const canParse = apiKey.trim() !== '' && text.trim() !== '' && !loading

  const parse = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      setResult(await parsePartsList(text, apiKey.trim()))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const apply = () => {
    onAdd(result.items)
    setResult(null)
    setText('')
  }

  return (
    <details className="card import-panel">
      <summary>
        <strong>Import a parts list</strong> <span className="sub">(AI)</span>
      </summary>

      <p className="sub import-intro">
        Paste a list in plain English and Claude turns it into parts and quantities for your build.
      </p>

      <label className="import-field">
        Your Anthropic API key
        <div className="key-row">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-…"
            autoComplete="off"
            spellCheck={false}
          />
          {apiKey && (
            <button type="button" className="link-button" onClick={() => setApiKey('')}>
              Clear
            </button>
          )}
        </div>
      </label>
      <p className="hint">
        Sent only with your import request and passed straight to Anthropic. It isn&rsquo;t saved on the server, and
        it&rsquo;s forgotten when you close this tab. Don&rsquo;t have one? Create a key in the{' '}
        <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
          Claude Console
        </a>
        . Uses a small, low-cost model.
      </p>

      <label className="import-field">
        Parts list
        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={EXAMPLE}
          maxLength={5000}
        />
      </label>

      <div className="form-actions">
        <button type="button" onClick={parse} disabled={!canParse}>
          {loading ? 'Parsing…' : 'Parse list'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {result && (
        <div className="import-result">
          {result.items.length > 0 ? (
            <>
              <h3>Found {result.items.length === 1 ? '1 part' : `${result.items.length} parts`}</h3>
              <ul className="import-items">
                {result.items.map((i) => (
                  <li key={i.partId}>
                    <strong>
                      {i.quantity} &times; {i.name}
                    </strong>
                    {i.sourceText && <span className="sub"> &mdash; &ldquo;{i.sourceText}&rdquo;</span>}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="empty">No parts from the catalog were found in that list.</p>
          )}

          {result.unmatched.length > 0 && (
            <>
              <h3>Couldn&rsquo;t match</h3>
              <ul className="import-items unmatched">
                {result.unmatched.map((u, idx) => (
                  <li key={idx}>
                    &ldquo;{u.text}&rdquo; <span className="sub">&mdash; {u.reason}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <div className="form-actions">
            {result.items.length > 0 && (
              <button type="button" onClick={apply}>
                Add to my build
              </button>
            )}
            <button type="button" className="secondary" onClick={() => setResult(null)}>
              Discard
            </button>
          </div>
        </div>
      )}
    </details>
  )
}
