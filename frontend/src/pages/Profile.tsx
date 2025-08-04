import { useEffect, useState } from 'react'
import { useApi } from '../lib/api'

type Profile = {
  id: number
  name: string
  email: string
  points: number
  averageScore: number | null
  quizzes: {
    quizId: number
    subjectId: number
    createdAt: string
    totalQuestions: number
    answeredCount: number
  }[]
}

export default function Profile() {
  const api = useApi()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    api.get<Profile>('/user/profile')
      .then(p => { if (mounted) setProfile(p) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
    return () => { mounted = false }
  }, [])

  if (loading) return <div className="max-w-4xl mx-auto mt-8">Loading…</div>
  if (error) return <div className="max-w-4xl mx-auto mt-8 text-red-600">{error}</div>
  if (!profile) return null

  return (
    <div className="max-w-4xl mx-auto mt-8 space-y-4">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <div className="bg-white border rounded p-4 shadow">
        <div><strong>Name:</strong> {profile.name}</div>
        <div><strong>Email:</strong> {profile.email}</div>
        <div><strong>Total Points:</strong> {profile.points}</div>
        <div><strong>Average Score:</strong> {profile.averageScore ?? 'N/A'}</div>
      </div>
      <div>
        <h2 className="text-xl font-medium mb-2">Quiz History</h2>
        <div className="space-y-2">
          {profile.quizzes.map(q => (
            <div key={q.quizId} className="bg-white border rounded p-3 shadow-sm">
              <div className="text-sm text-gray-600">Quiz #{q.quizId} • Subject ID {q.subjectId} • {new Date(q.createdAt).toLocaleString()}</div>
              <div>Total Questions: {q.totalQuestions} • Answered: {q.answeredCount}</div>
            </div>
          ))}
          {profile.quizzes.length === 0 && <div className="text-gray-600">No quizzes yet.</div>}
        </div>
      </div>
    </div>
  )
}
