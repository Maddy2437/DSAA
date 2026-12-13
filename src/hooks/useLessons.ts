import { useRef, useState } from 'react'
import type { Question, Solution } from '../../shared/contracts'
import { requestSolution } from '../services/api'

export type Lesson = { question: Question; solution: Solution }
export function useLessons() {
  const [lesson, setLesson] = useState<Lesson>()
  const [history, setHistory] = useState<Lesson[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = useRef<AbortController | null>(null)
  function cancel() {
    active.current?.abort()
    active.current = null
    setBusy(false)
  }
  async function generate(question: Question) {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setError('')
    setBusy(true)
    try {
      const solution = await requestSolution(question, controller.signal)
      if (controller.signal.aborted) return
      const item = { question, solution }
      setLesson(item)
      setHistory((prev) => [item, ...prev].slice(0, 10))
      window.scrollTo(0, 0)
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Please retry.')
    } finally {
      if (active.current === controller) cancel()
    }
  }
  return {
    lesson,
    setLesson,
    history,
    clear: () => setHistory([]),
    busy,
    error,
    setError,
    generate,
    cancel,
  }
}
