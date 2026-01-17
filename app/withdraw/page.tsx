'use client'
import { useEffect, useState } from 'react'

export default function WithdrawPage() {
  const [points, setPoints] = useState(0)
  const [amount, setAmount] = useState(0)
  const [method, setMethod] = useState('PAYPAL')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const token =
    typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    if (!token) {
      window.location.href = '/'
      return
    }

    fetch('http://localhost:3000/auth/me', {
      headers: { Authorization: 'Bearer ' + token },
    })
      .then((r) => r.json())
      .then((user) => {
        setPoints(user.points || 0)
        setLoading(false)
      })
  }, [])

  async function submitWithdraw() {
    if (amount <= 0) return alert('Invalid amount')
    if (amount > points) return alert('Not enough points')

    setSubmitting(true)

    try {
      const res = await fetch('http://localhost:3000/withdrawals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token,
        },
        body: JSON.stringify({
          amount,
          method,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.message)

      alert('💸 Withdrawal request sent!')
      window.location.href = '/dashboard'
    } catch (e: any) {
      alert(e.message || 'Withdraw failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-yellow-400">
        Loading…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="bg-zinc-900 p-8 rounded-xl w-[420px] border border-zinc-800">
        <h1 className="text-2xl font-bold mb-2">💸 Withdraw Points</h1>
        <p className="text-zinc-400 mb-6">
          Available balance: <span className="text-yellow-400">{points} pts</span>
        </p>

        <input
          type="number"
          placeholder="Amount"
          className="w-full mb-3 p-3 bg-zinc-800 rounded outline-none"
          onChange={(e) => setAmount(Number(e.target.value))}
        />

        <select
          className="w-full mb-4 p-3 bg-zinc-800 rounded"
          onChange={(e) => setMethod(e.target.value)}
        >
          <option value="PAYPAL">PayPal</option>
          <option value="CRYPTO">Crypto</option>
          <option value="IBAN">Bank Transfer</option>
        </select>

        <button
          disabled={submitting}
          onClick={submitWithdraw}
          className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold py-3 rounded disabled:opacity-50"
        >
          {submitting ? 'Processing…' : 'Withdraw'}
        </button>
      </div>
    </div>
  )
}
