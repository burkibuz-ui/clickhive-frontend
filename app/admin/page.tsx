'use client'
import { useEffect, useState } from 'react'

export default function AdminPage() {
  const [pendingTasks, setPendingTasks] = useState<any[]>([])
  const [pendingWithdrawals, setPendingWithdrawals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    if (!token) {
      window.location.href = '/'
      return
    }

    Promise.all([
      fetch('http://localhost:3001/admin/pending', {
        headers: { Authorization: 'Bearer ' + token },
      }).then((r) => r.json()),

      fetch('http://localhost:3001/withdrawals/pending', {
        headers: { Authorization: 'Bearer ' + token },
      }).then((r) => r.json()),
    ]).then(([tasks, withdrawals]) => {
      setPendingTasks(tasks || [])
      setPendingWithdrawals(withdrawals || [])
      setLoading(false)
    })
  }, [])

  async function approveTask(id: string) {
    await fetch(`http://localhost:3001/admin/approve/${id}`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
    })
    location.reload()
  }

  async function approveWithdrawal(id: string) {
    await fetch(`http://localhost:3001/withdrawals/${id}/approve`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token },
    })
    location.reload()
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        Loading Admin…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <h1 className="text-3xl font-bold mb-10">🛡 ClickHive Admin Panel</h1>

      <div className="grid grid-cols-2 gap-10">
        <div>
          <h2 className="text-xl font-bold mb-4">📝 Pending Tasks</h2>
          {pendingTasks.map((t) => (
            <div key={t.id} className="bg-zinc-900 p-4 rounded mb-3">
              <p className="font-bold">{t.user.email}</p>
              <p>{t.task.title}</p>
              <p className="text-yellow-400">
                +{t.task.rewardPoints} pts
              </p>
              <button
                onClick={() => approveTask(t.id)}
                className="mt-2 bg-green-500 text-black px-3 py-1 rounded"
              >
                Approve
              </button>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4">💸 Withdrawals</h2>
          {pendingWithdrawals.map((w) => (
            <div key={w.id} className="bg-zinc-900 p-4 rounded mb-3">
              <p className="font-bold">{w.user.email}</p>
              <p>
                {w.amount} points → {w.method}
              </p>
              <button
                onClick={() => approveWithdrawal(w.id)}
                className="mt-2 bg-blue-500 text-black px-3 py-1 rounded"
              >
                Pay
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
