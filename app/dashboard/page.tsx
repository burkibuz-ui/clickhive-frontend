'use client'
import { useEffect, useState } from 'react'

export default function Dashboard() {
  const [tasks, setTasks] = useState<any[]>([])
  const [points, setPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState<string | null>(null)

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    if (!token) {
      window.location.href = '/'
      return
    }

    Promise.all([
      fetch('http://localhost:3001/tasks').then((r) => r.json()),
      fetch('http://localhost:3001/auth/me', {
        headers: { Authorization: 'Bearer ' + token },
      }).then((r) => r.json()),
    ])
      .then(([tasksRes, user]) => {
        setTasks(Array.isArray(tasksRes) ? tasksRes : [])
        setPoints(user?.points || 0)
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  async function completeTask(taskId: string) {
    if (!token) return alert('Login required')

    setSubmitting(taskId)

    try {
      const res = await fetch(
        `http://localhost:3001/tasks/${taskId}/complete`,
        {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + token,
          },
        },
      )

      if (!res.ok) throw new Error('Failed')

      alert('🐝 Task sent for approval!')
    } catch {
      alert('❌ Failed to submit task')
    } finally {
      setSubmitting(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-yellow-400 text-xl">
        Loading ClickHive…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white p-10">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-3xl font-bold">🐝 ClickHive</h1>

        <div className="flex items-center gap-4">
          <div className="text-yellow-400 text-xl font-bold">
            🪙 {points} pts
          </div>

          <a
            href="/withdraw"
            className="bg-yellow-400 text-black px-4 py-2 rounded-lg font-bold hover:bg-yellow-500"
          >
            💸 Withdraw
          </a>
        </div>
      </div>

      {/* DAILY PROGRESS */}
      <div className="mb-10 bg-zinc-900 rounded-xl p-6 border border-zinc-800">
        <p className="text-zinc-400 mb-2">Daily Progress</p>
        <div className="w-full bg-zinc-800 h-3 rounded">
          <div
            className="bg-yellow-400 h-3 rounded"
            style={{ width: Math.min(points, 100) + '%' }}
          />
        </div>
      </div>

      {/* TASKS */}
      <h2 className="text-xl font-bold mb-4">🔥 Available Tasks</h2>

      {tasks.length === 0 && (
        <p className="text-zinc-500">No tasks available</p>
      )}

      <div className="grid grid-cols-3 gap-6">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="bg-zinc-900 p-6 rounded-xl border border-zinc-800 flex flex-col justify-between"
          >
            <div>
              <p className="text-yellow-400 font-bold mb-1">
                🪙 +{t.rewardPoints} pts
              </p>

              <h3 className="text-lg font-bold">{t.title}</h3>
              <p className="text-zinc-400 text-sm mt-1">
                {t.description}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <a
                href={t.targetUrl}
                target="_blank"
                className="bg-zinc-800 text-center py-2 rounded-lg hover:bg-zinc-700"
              >
                🔗 Open Task
              </a>

              <button
                disabled={submitting === t.id}
                onClick={() => completeTask(t.id)}
                className="bg-yellow-400 text-black font-bold py-2 rounded-lg hover:bg-yellow-500 disabled:opacity-50"
              >
                {submitting === t.id
                  ? 'Submitting…'
                  : 'I completed this task'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

