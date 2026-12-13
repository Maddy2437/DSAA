import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowUpRight, Clock3, Database } from 'lucide-react'
import type { Lesson } from '../hooks/useLessons'
import { Text, MathText } from '../components/MathText'
import Implementation from '../components/Implementation'
import './results.css'

function Steps({ items, ordered = false }: { items: string[]; ordered?: boolean }) {
  const List = ordered ? 'ol' : 'ul'
  return (
    <List>
      {items.map((s, i) => (
        <li key={i}>
          <Text>{s}</Text>
        </li>
      ))}
    </List>
  )
}
export default function Results({ lesson, edit }: { lesson: Lesson; edit: () => void }) {
  const { solution, question } = lesson
  const { approaches, analysis, sources, comparison, language } = solution
  const panel = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  useEffect(() => setIndex(0), [lesson])
  const a = approaches[index] ?? approaches[0]
  function select(next: number) {
    setIndex(next)
    if (panel.current && panel.current.getBoundingClientRect().top < 80)
      panel.current.scrollIntoView({ block: 'start' })
  }
  function navigate(e: KeyboardEvent) {
    const n = approaches.length
    const next = (
      {
        ArrowRight: (index + 1) % n,
        ArrowLeft: (index + n - 1) % n,
        Home: 0,
        End: n - 1,
      } as Record<string, number>
    )[e.key]
    if (next !== undefined) {
      e.preventDefault()
      select(next)
      document.getElementById('tab-' + next)?.focus()
    }
  }
  return (
    <main className="lesson mx-auto">
      <div className="flex justify-between items-center gap-2 text-sm text-muted">
        <button className="flex gap-2 items-center" onClick={edit}>
          <ArrowLeft size={16} />
          Edit problem
        </button>
        <a href="#comparison">Compare approaches ↓</a>
      </div>
      <h1>{analysis.title}</h1>
      <p>
        <Text>{analysis.requirements}</Text>
      </p>
      <details className="analysis">
        <summary>Problem analysis</summary>
        <p className="whitespace-pre-wrap">{question.problem}</p>
        {question.context && <p className="whitespace-pre-wrap">{question.context}</p>}
        <h3>Input</h3>
        <Text>{analysis.inputs}</Text>
        <h3>Output</h3>
        <Text>{analysis.outputs}</Text>
        <h3>Constraints</h3>
        <Text>{analysis.constraints}</Text>
        <p>
          <Text>{solution.constraintNotes}</Text>
        </p>
        <h3>Key observations</h3>
        <Steps items={analysis.observations} />
        <h3>Expected complexity</h3>
        <Text>{analysis.expectedComplexity}</Text>
        <h3>Boundary conditions</h3>
        <Steps items={analysis.edgeCases} />
      </details>
      {solution.research === 'unavailable' && (
        <p className="text-sm text-muted">
          Web research was unavailable. This lesson uses the supplied problem.
        </p>
      )}
      <div role="tablist" aria-label="Approaches" className="tabs" onKeyDown={navigate}>
        {approaches.map((item, i) => (
          <button
            key={item.tier}
            role="tab"
            aria-selected={index === i}
            id={'tab-' + i}
            tabIndex={index === i ? 0 : -1}
            aria-controls="approach"
            onClick={() => select(i)}
          >
            {item.tier}
          </button>
        ))}
      </div>
      <article
        ref={panel}
        role="tabpanel"
        id="approach"
        tabIndex={0}
        aria-labelledby={'tab-' + index}
        key={a.tier + a.name + analysis.title}
      >
        <h2>{a.name}</h2>
        <div className="complexity">
          <span>
            <Clock3 size={16} />
            Time <MathText value={a.time} />
          </span>
          <span>
            <Database size={16} />
            Space <MathText value={a.space} />
          </span>
        </div>
        <details open>
          <summary>Intuition</summary>
          <p>
            <Text>{a.intuition}</Text>
          </p>
          <p>
            <Text>{a.reasoning}</Text>
          </p>
        </details>
        <details open>
          <summary>Algorithm</summary>
          <Steps items={a.steps} ordered />
        </details>
        <Implementation lines={a.lines} language={language} />
        <details open>
          <summary>Dry run</summary>
          <p>
            <b>Input</b> <Text>{a.dryRun.input}</Text>
          </p>
          <Steps items={a.dryRun.steps} ordered />
          <p>
            <b>Output</b> <Text>{a.dryRun.output}</Text>
          </p>
        </details>
        <details open>
          <summary>Complexity analysis</summary>
          <h3>
            Time · <MathText value={a.time} />
          </h3>
          <Text>{a.timeReason}</Text>
          <h3>
            Space · <MathText value={a.space} />
          </h3>
          <Text>{a.spaceReason}</Text>
        </details>
        <details open>
          <summary>Edge cases</summary>
          <Steps items={a.edgeCases} />
        </details>
      </article>
      <section id="comparison">
        <h2>Compare approaches</h2>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Approach</th>
                <th>Time</th>
                <th>Space</th>
                <th>Trade-off</th>
              </tr>
            </thead>
            <tbody>
              {approaches.map((item) => (
                <tr key={item.tier}>
                  <td>{item.name}</td>
                  <td>
                    <MathText value={item.time} />
                  </td>
                  <td>
                    <MathText value={item.space} />
                  </td>
                  <td>
                    <Text>{item.tradeoff}</Text>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <Text>{comparison}</Text>
        </p>
      </section>
      {sources.length > 0 && (
        <section className="references">
          <h2>References</h2>
          {sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noreferrer">
              {s.title}
              <ArrowUpRight size={16} />
            </a>
          ))}
        </section>
      )}
    </main>
  )
}
