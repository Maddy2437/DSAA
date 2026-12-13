import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowRight,
  Braces,
  ChartNoAxesCombined,
  ChevronDown,
  Clipboard,
  CodeXml,
  FileText,
  Globe,
  Link2,
  LoaderCircle,
  Maximize2,
  Minimize2,
  Network,
  Plus,
  Search,
  Shuffle,
  Sparkles,
  SquareTerminal,
  Waypoints,
  X,
  Layers,
} from 'lucide-react'
import { contextLimit, problemLimit, languages, type Question } from '../../shared/contracts'
import { examples } from '../utils/examples'
import { Waves } from '../components/Waves'

const icons = [Braces, ChartNoAxesCombined, Search, Link2, Network, Waypoints, Layers]
type Props = {
  question: Question
  update: (q: Question) => void
  generate: (q: Question) => void
  busy: boolean
  cancel: () => void
  error: string
}
export default function Home({ question: q, update, generate, busy, cancel, error }: Props) {
  const [offset, setOffset] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [context, setContext] = useState(!!q.context)
  const [notice, setNotice] = useState('')
  const editor = useRef<HTMLTextAreaElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  function edit(changes: Partial<Question>) {
    setNotice('')
    update({ ...q, ...changes })
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    if (q.problem.trim().length < 5) {
      setNotice('Enter a problem with at least 5 characters.')
      editor.current?.focus()
      return
    }
    setExpanded(false)
    generate(q)
  }
  async function paste() {
    try {
      const value = await navigator.clipboard.readText()
      if (value.length > problemLimit)
        setNotice('Clipboard exceeds 12,000 characters. Paste a shorter statement.')
      else if (!value.trim()) setNotice('Your clipboard is empty.')
      else edit({ problem: value })
    } catch {
      setNotice('Clipboard access unavailable. Use Ctrl+V or ⌘V in the editor.')
    }
    editor.current?.focus()
  }
  useEffect(() => {
    if (expanded) {
      editor.current?.focus()
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [expanded])
  return (
    <main className="home relative isolate">
      <Waves />
      <div className="hero text-center">
        <div className="eyebrow">
          <Sparkles size={14} /> AI-powered DSA tutor
        </div>
        <h1>
          Understand Every <span>DSA Problem.</span>
        </h1>
        <p>From brute force to optimal, with step-by-step explanations, code, and dry runs.</p>
      </div>
      <div className="workspace mx-auto">
        <form
          onSubmit={submit}
          className={'editor ' + (expanded ? 'expanded' : '')}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setExpanded(false)
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              if (!busy) e.currentTarget.requestSubmit()
            }
          }}
        >
          <div className="input-area">
            <div className="flex items-center justify-between">
              <label htmlFor="problem" className="flex items-center gap-2.5 font-semibold">
                <SquareTerminal className="text-accent" size={20} />
                Problem statement
              </label>
              <div className="flex items-center gap-4 text-muted">
                <button type="button" className="paste" disabled={busy} onClick={paste}>
                  <Clipboard size={14} />
                  Paste
                </button>
                <button
                  type="button"
                  aria-label={expanded ? 'Collapse editor' : 'Expand editor'}
                  onClick={() => setExpanded(!expanded)}
                >
                  {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
                </button>
              </div>
            </div>
            <textarea
              id="problem"
              ref={editor}
              value={q.problem}
              onChange={(e) => edit({ problem: e.target.value })}
              disabled={busy}
              maxLength={problemLimit}
              spellCheck={false}
              placeholder="Paste your DSA problem here..."
            />
            <div className="flex items-center justify-between count">
              <button
                type="button"
                disabled={busy}
                className="flex gap-1.5 items-center text-sm"
                aria-expanded={context}
                onClick={() => {
                  setContext(!context)
                  if (context) edit({ context: '' })
                  else requestAnimationFrame(() => field.current?.focus())
                }}
              >
                {context ? <X size={16} /> : <Plus size={16} />}
                {context ? 'Remove context' : 'Add context'}
              </button>
              <span className="font-mono">{q.problem.length.toLocaleString('en-US')} / 12,000</span>
            </div>
            {context && (
              <textarea
                aria-label="Additional context"
                ref={field}
                className="context"
                value={q.context}
                disabled={busy}
                onChange={(e) => edit({ context: e.target.value })}
                maxLength={contextLimit}
                placeholder="Optional constraints, preferred techniques, or what you find confusing…"
              />
            )}
          </div>
          <div className="toolbar flex justify-between items-center">
            <div className="flex items-center gap-3">
              <label className="language">
                {q.language === 'C++' ? (
                  <span className="cpp" aria-hidden="true">
                    C<span>++</span>
                  </span>
                ) : (
                  <CodeXml size={19} className="text-accent" />
                )}
                <span>{q.language}</span>
                <ChevronDown size={15} />
                <select
                  aria-label="Programming language"
                  disabled={busy}
                  value={q.language}
                  onChange={(e) => edit({ language: e.target.value as Question['language'] })}
                >
                  {languages.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={busy}
                aria-pressed={q.research}
                className="research"
                title="Allow web research when useful"
                onClick={() => edit({ research: !q.research })}
              >
                <Globe size={16} />
                Web search
                <span className="switch" />
              </button>
            </div>
            {busy ? (
              <button
                key="cancel"
                className="generate"
                type="button"
                onClick={(e) => {
                  e.preventDefault()
                  cancel()
                }}
              >
                <LoaderCircle className="animate-spin" size={19} />
                Cancel generation
              </button>
            ) : (
              <button key="submit" className="generate" title="Ctrl / ⌘ + Enter" type="submit">
                <Sparkles size={18} />
                Generate Solutions
                <ArrowRight size={18} />
              </button>
            )}
          </div>
          {(notice || error) && (
            <p className="feedback" role="alert">
              {notice || error}
            </p>
          )}
          {busy && (
            <p role="status" className="feedback !text-accent">
              Analyzing the problem and preparing your explanations…
            </p>
          )}
        </form>
        <div className="examples flex flex-wrap items-center justify-center">
          <span className="flex items-center gap-2">
            <FileText size={15} />
            Try an example
          </span>
          {[0, 1, 2, 3].map((n) => {
            const i = (offset + n) % examples.length,
              Icon = icons[i]
            return (
              <button
                disabled={busy}
                key={i}
                type="button"
                onClick={() => {
                  edit({ problem: examples[i].problem })
                  editor.current?.focus()
                }}
              >
                <Icon size={15} className={'example-' + i} />
                {examples[i].name}
              </button>
            )
          })}
          <button
            type="button"
            aria-label="Show more examples"
            title="Show more examples"
            onClick={() => setOffset((offset + 4) % examples.length)}
          >
            <Shuffle size={16} />
          </button>
        </div>
      </div>
    </main>
  )
}
