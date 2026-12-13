import { useMemo, useState } from 'react'
import Prism from 'prismjs'
import 'prismjs/components/prism-c'
import 'prismjs/components/prism-cpp'
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-python'
import { Copy, Check } from 'lucide-react'
import type { Approach, Question } from '../../shared/contracts'
import { Text } from './MathText'
const grammar = { 'C++': 'cpp', Java: 'java', Python: 'python', JavaScript: 'javascript' }
export default function Implementation({
  language,
  lines,
}: {
  language: Question['language']
  lines: Approach['lines']
}) {
  const [status, setStatus] = useState('Copy code')
  const code = lines.map((l) => l.code).join('\n')
  const name = grammar[language]
  const html = useMemo(() => Prism.highlight(code, Prism.languages[name], name), [code, name])
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Copied')
    } catch {
      setStatus('Select the code to copy')
    }
    setTimeout(() => setStatus('Copy code'), 2200)
  }
  return (
    <>
      <details open>
        <summary>{language} implementation</summary>
        <div className="listing">
          <div className="flex justify-between items-center px-4 py-3 border-b border-line text-sm">
            <span>{language}</span>
            <button className="inline-flex gap-2 items-center" onClick={copy}>
              {status === 'Copied' ? <Check size={15} /> : <Copy size={15} />}
              <span aria-live="polite">{status}</span>
            </button>
          </div>
          <pre tabIndex={0}>
            <span className="line-numbers" aria-hidden="true">
              {lines.map((_, i) => i + 1).join('\n')}
            </span>
            <code dangerouslySetInnerHTML={{ __html: html }} />
          </pre>
        </div>
        <p className="text-xs text-muted mt-3">
          Unverified · This code has not been compiled or tested.
        </p>
      </details>
      <details>
        <summary>Line-by-line code explanation</summary>
        {lines.map((line, i) => (
          <div className="walkthrough" key={i}>
            <span>{i + 1}</span>
            <div>
              <code>{line.code.trim()}</code>
              <p>
                <Text>{line.explanation}</Text>
              </p>
            </div>
          </div>
        ))}
      </details>
    </>
  )
}
