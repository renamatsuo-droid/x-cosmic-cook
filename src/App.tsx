import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import { AuthForm } from './components/AuthForm'
import { PostForm } from './components/PostForm'
import { Timeline } from './components/Timeline'

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  return (
    <div className="app">
      <header className="header">
        <h1>X風</h1>
        {session && (
          <button type="button" className="link" onClick={() => supabase.auth.signOut()}>
            ログアウト ({session.user.email})
          </button>
        )}
      </header>

      <main>
        {!ready ? (
          <p className="muted">読み込み中…</p>
        ) : !session ? (
          <AuthForm />
        ) : (
          <>
            <PostForm userId={session.user.id} />
            <Timeline currentUserId={session.user.id} />
          </>
        )}
      </main>
    </div>
  )
}

export default App
