import { CircleHelp, History, X, ArrowUpRight, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import type { Lesson } from '../hooks/useLessons'
type Props = { items: Lesson[]; open: (item: Lesson) => void; home: () => void; clear: () => void }
export default function Navigation({ items, open, home, clear }: Props) {
  const modal = useRef<HTMLDialogElement>(null)
  const [help, setHelp] = useState(false)
  function show(how: boolean) {
    setHelp(how)
    modal.current?.showModal()
  }
  return (
    <>
      <header className="border-b border-line">
        <nav className="mx-auto flex items-center justify-between">
          <button onClick={home} className="brand flex items-center" aria-label="AlgoExplain home">
            <img src="/mark.svg" alt="" />
            Algo<span>Explain</span>
          </button>
          <div className="flex items-center nav-actions">
            <button aria-label="How it works" onClick={() => show(true)}>
              <CircleHelp />
              <span>How it works</span>
            </button>
            <button aria-label="History" onClick={() => show(false)}>
              <History />
              <span>History</span>
            </button>
            <span className="h-5 w-px bg-line" />
            <a
              aria-label="GitHub repository"
              target="_blank"
              rel="noreferrer"
              href="https://github.com/Maddy2437/DSAA"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" width="21" height="21">
                <path d="M12 .6a11.6 11.6 0 0 0-3.67 22.61c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.38-3.91-1.38-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.09 1.78 1.2 1.78 1.2 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.31 1.19-3.12-.12-.29-.52-1.48.11-3.08 0 0 .98-.31 3.2 1.19a11 11 0 0 1 5.82 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.79.12 3.08.74.81 1.18 1.85 1.18 3.12 0 4.46-2.72 5.44-5.31 5.73.42.36.79 1.07.79 2.16v3.19c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .6Z" />
              </svg>
            </a>
          </div>
        </nav>
      </header>
      <dialog
        ref={modal}
        aria-labelledby="dialog-title"
        onClick={(e) => {
          if (e.target === modal.current) modal.current?.close()
        }}
      >
        <section className="p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 id="dialog-title">{help ? 'How it works' : 'History'}</h2>
            <button aria-label="Close" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          {help ? (
            <div className="space-y-4 text-sm leading-6 text-muted">
              <p>
                <b>1. Describe your problem.</b> Include constraints and examples. Choose a language
                and add any context about what you want to learn.
              </p>
              <p>
                <b>2. Generate solutions.</b> Your input goes to OpenAI. If web research is enabled
                and helpful, a short search query goes to Tavily. References appear with your
                lesson.
              </p>
              <p>
                <b>3. Compare approaches.</b> Follow the same input through each algorithm. Only
                meaningful approaches are shown. AI can make mistakes. Compile and test the code
                yourself before relying on it.
              </p>
            </div>
          ) : (
            <div className="text-sm text-muted">
              <p className="mb-4">
                The last 10 lessons stay here until you refresh or close this page.
              </p>
              {items.length ? (
                <>
                  {items.map((item, i) => (
                    <button
                      key={i}
                      className="w-full border-t border-line py-4 flex items-center justify-between text-left"
                      onClick={() => {
                        modal.current?.close()
                        open(item)
                      }}
                    >
                      {item.solution.analysis.title} · {item.question.language}
                      <ArrowUpRight size={16} />
                    </button>
                  ))}
                  <button className="inline-flex gap-2 mt-4" onClick={clear}>
                    <Trash2 size={17} />
                    Clear history
                  </button>
                </>
              ) : (
                <p>No lessons yet. Generate a solution to get started.</p>
              )}
            </div>
          )}
        </section>
      </dialog>
    </>
  )
}
