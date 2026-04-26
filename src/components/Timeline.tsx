import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type Post = {
  id: string
  user_id: string
  content: string
  created_at: string
}

export function Timeline({ currentUserId }: { currentUserId: string | null }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true

    async function load() {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)
      if (!mounted) return
      if (error) setError(error.message)
      else setPosts((data ?? []) as Post[])
      setLoading(false)
    }

    load()

    const channel = supabase
      .channel('public:posts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        (payload) => {
          setPosts((prev) => [payload.new as Post, ...prev].slice(0, 50))
        },
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'posts' },
        (payload) => {
          const removed = payload.old as { id: string }
          setPosts((prev) => prev.filter((p) => p.id !== removed.id))
        },
      )
      .subscribe()

    return () => {
      mounted = false
      supabase.removeChannel(channel)
    }
  }, [])

  async function onDelete(id: string) {
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) setError(error.message)
  }

  if (loading) return <p className="muted">読み込み中…</p>
  if (error) return <p className="error">取得失敗: {error}</p>
  if (posts.length === 0) return <p className="muted">まだ投稿あらへん</p>

  return (
    <ul className="timeline">
      {posts.map((p) => (
        <li key={p.id} className="card post">
          <div className="post-content">{p.content}</div>
          <div className="post-meta row">
            <span className="muted">{new Date(p.created_at).toLocaleString('ja-JP')}</span>
            {currentUserId === p.user_id && (
              <button type="button" className="link danger" onClick={() => onDelete(p.id)}>
                削除
              </button>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
