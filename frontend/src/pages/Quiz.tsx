import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { useApi } from '../lib/api'

type Question = { question: string; options: string[] }

export default function Quiz() {
  const { quizId } = useParams()
  const location = useLocation()
  const api = useApi()
  const navigate = useNavigate()

  const initialQuestions: Question[] = (location.state?.questions as Question[]) || []
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [results, setResults] = useState<{ points: number; correctAnswer: string }[]>([])
  const [error, setError] = useState<string | null>(null)
  const q = initialQuestions[index]

  if (!quizId || initialQuestions.length === 0) {
    return (
      <div className="max-w-xl mx-auto mt-10">
        <div className="bg-white border rounded p-6 shadow">
          <p className="mb-4">No quiz in progress.</p>
          <button className="px-3 py-1 rounded bg-gray-900 text-white" onClick={() => navigate('/')}>Go to dashboard</button>
        </div>
      </div>
    )
  }

  async function submit() {
    if (selected == null) return
    try {
      const res = await api.post<{ points: number; correctAnswer: string }>('/quiz/answer', {
        quizId: Number(quizId),
        questionIndex: index,
        answer: selected
      })
      setResults(prev => [...prev, res])
      setSelected(null)
      if (index + 1 < initialQuestions.length) {
        setIndex(index + 1)
      }
    } catch (e: any) {
      setError(e.message)
    }
  }

  const isFinished = results.length === initialQuestions.length

  if (isFinished) {
    const total = results.reduce((acc, r) => acc + r.points, 0)
    return (
      <div className="max-w-xl mx-auto mt-10">
        <div className="bg-white border rounded p-6 shadow space-y-3">
          <h1 className="text-2xl font-semibold">Quiz complete</h1>
          <p>Total points: <strong>{total}</strong></p>
          <button className="px-3 py-1 rounded bg-gray-900 text-white" onClick={() => navigate('/profile')}>View profile</button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div className="bg-white border rounded p-6 shadow">
        <div className="mb-4 text-sm text-gray-600">Question {index + 1} / {initialQuestions.length}</div>
        <h2 className="text-xl font-medium mb-4">{q.question}</h2>
        <div className="space-y-2">
          {q.options.map(opt => (
            <label key={opt} className={`block border rounded p-2 cursor-pointer ${selected === opt ? 'border-gray-900' : 'border-gray-200'}`}>
              <input
                type="radio"
                name="answer"
                className="mr-2"
                checked={selected === opt}
                onChange={() => setSelected(opt)}
              />
              {opt}
            </label>
          ))}
        </div>
        {error && <div className="text-red-600 mt-3">{error}</div>}
        <div className="mt-4 flex justify-between">
          <button className="px-3 py-1 rounded border" onClick={() => navigate('/')}>Cancel</button>
          <button className="px-3 py-1 rounded bg-gray-900 text-white" onClick={submit} disabled={selected == null}>Submit</button>
        </div>
      </div>
    </div>
  )
}
