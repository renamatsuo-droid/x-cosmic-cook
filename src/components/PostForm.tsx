import { useState } from 'react'
import { supabase } from '../lib/supabase'

const MAX = 280

export function PostForm({ userId }: { userId: string }) {
  const [content, setContent] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = content.trim()
    if (!trimmed) return
    setBusy(true)
    setError(null)
    const { error } = await supabase.from('posts').insert({ content: trimmed, user_id: userId })
    setBusy(false)
    if (error) {
      setError(error.message)
      return
    }
    setContent('')
  }

  const remaining = MAX - content.length

  return (
    <form className="card" onSubmit={onSubmit}>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={MAX}
        rows={3}
        placeholder="いまどうしてる?"
      />
      <div className="row">
        <span className={remaining < 20 ? 'warn' : 'muted'}>残り {remaining}</span>
        <button type="submit" disabled={busy || !content.trim()}>
          {busy ? '送信中…' : 'つぶやく'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  )
}
