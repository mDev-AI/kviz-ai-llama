import { useEffect, useState } from 'react'
import { useApi } from '../lib/api'
import { useNavigate } from 'react-router-dom'

type Subject = { id: number; name: string }

export default function Dashboard() {
  const api = useApi()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [startingId, setStartingId] = useState<number | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    let mounted = true
    api.get<Subject[]>('/subjects')
      .then(data => { if (mounted) setSubjects(data) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
    return () => { mounted = false }
  }, [])

  async function startQuiz(subjectId: number) {
    setStartingId(subjectId);
    try {
      const data = await api.post<{ quizId: number; questions: { question: string; options: string[] }[] }>('/quiz/start', {
        subjectId,
        count: 3 // ask for 3 to be fast on CPU
      })
      navigate(`/quiz/${data.quizId}`, { state: { questions: data.questions } })
    } catch (e: any) {
      setError(e.message)
    } finally {
      setStartingId(null)
    }
  }

  if (loading) return <div className="max-w-5xl mx-auto mt-8">Loading…</div>
  if (error) return <div className="max-w-5xl mx-auto mt-8 text-red-600">{error}</div>

  return (
    <div className="max-w-5xl mx-auto mt-8">
      <h1 className="text-2xl font-semibold mb-4">Subjects</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {subjects.map(s => (
          <div key={s.id} className="bg-white border rounded p-4 shadow-sm flex items-center justify-between">
            <div className="font-medium">{s.name}</div>
            <button
              className="px-3 py-1 rounded bg-gray-900 text-white disabled:opacity-60"
              disabled={startingId === s.id}
              onClick={() => startQuiz(s.id)}
            >
              {startingId === s.id ? 'Starting…' : 'Start quiz'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
