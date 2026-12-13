import { StrictMode, lazy, Suspense, useState } from 'react'
import { createRoot } from 'react-dom/client'
import type { Question } from '../shared/contracts'
import Home from './pages/Home'
import Navigation from './components/Navigation'
import { useLessons } from './hooks/useLessons'
import './style.css'
const Results = lazy(() => import('./pages/Results'))
const blank: Question = { problem: '', language: 'C++', context: '', research: true }
function App() {
  const [q, setQ] = useState(blank)
  const { lesson, setLesson, history, clear, busy, error, setError, generate, cancel } =
    useLessons()
  function change(next: Question) {
    setQ(next)
    setError('')
  }
  function edit() {
    setLesson(undefined)
    window.scrollTo(0, 0)
  }
  return (
    <>
      <Navigation
        items={history}
        clear={clear}
        home={() => {
          if (lesson) {
            edit()
            change(blank)
          } else window.scrollTo(0, 0)
        }}
        open={(item) => {
          cancel()
          change(item.question)
          setLesson(item)
          window.scrollTo(0, 0)
        }}
      />
      {lesson ? (
        <Suspense
          fallback={
            <p role="status" className="text-center p-10">
              Loading lesson…
            </p>
          }
        >
          <Results lesson={lesson} edit={edit} />
        </Suspense>
      ) : (
        <Home
          question={q}
          update={change}
          generate={generate}
          busy={busy}
          cancel={cancel}
          error={error}
        />
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
