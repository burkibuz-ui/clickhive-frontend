'use client'
import { useState } from 'react'

export default function Home() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [msg, setMsg] = useState('')

  async function login() {
    const res = await fetch('http://localhost:3001/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()

    if (data.accessToken) {
  localStorage.setItem('token', data.accessToken)
  window.location.href = '/dashboard'
}
 else {
      setMsg('Hata: ' + (data.message || 'Giriş başarısız'))
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="bg-zinc-900 p-10 rounded-xl w-96">
        <h1 className="text-2xl font-bold mb-6">ClickHive Login</h1>

        <input
          className="w-full p-2 mb-3 bg-zinc-800 rounded"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="w-full p-2 mb-3 bg-zinc-800 rounded"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={login}
          className="w-full bg-yellow-400 text-black p-2 rounded mt-3 font-bold"
        >
          Login
        </button>

        <p className="mt-4 text-sm text-green-400">{msg}</p>
      </div>
    </div>
  )
}
