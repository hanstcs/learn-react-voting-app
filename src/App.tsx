import { useState, useEffect } from 'react'
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth'
import type { User } from 'firebase/auth'
import { 
  doc, 
  onSnapshot, 
  collection, 
  runTransaction
} from 'firebase/firestore'
import { auth, db, googleProvider } from './firebase'
import './App.css'

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Go', 'Rust', 'C++']

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [votes, setVotes] = useState<Record<string, number>>({})
  const [userVote, setUserVote] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (currentUser) {
        // Listen to user's vote
        const voteRef = doc(db, 'votes', currentUser.uid)
        const unsubscribeVote = onSnapshot(voteRef, (doc) => {
          if (doc.exists()) {
            setUserVote(doc.data().language)
          } else {
            setUserVote(null)
          }
        })
        return () => unsubscribeVote()
      } else {
        setUserVote(null)
      }
    })

    // Listen to all language counts
    const unsubscribeLanguages = onSnapshot(collection(db, 'languages'), (snapshot) => {
      const newVotes: Record<string, number> = {}
      snapshot.forEach((doc) => {
        newVotes[doc.id] = doc.data().count || 0
      })
      setVotes(newVotes)
      setLoading(false)
    })

    return () => {
      unsubscribeAuth()
      unsubscribeLanguages()
    }
  }, [])

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      console.error("Login failed", error)
    }
  }

  const handleLogout = () => signOut(auth)

  const handleVote = async (language: string) => {
    if (!user) return

    try {
      await runTransaction(db, async (transaction) => {
        const userVoteRef = doc(db, 'votes', user.uid)
        const langRef = doc(db, 'languages', language)
        
        const userVoteDoc = await transaction.get(userVoteRef)
        const langDoc = await transaction.get(langRef)

        if (userVoteDoc.exists()) {
          const oldLanguage = userVoteDoc.data().language
          if (oldLanguage === language) return // Already voted for this

          // Update old language count down
          const oldLangRef = doc(db, 'languages', oldLanguage)
          const oldLangDoc = await transaction.get(oldLangRef)
          if (oldLangDoc.exists()) {
            transaction.update(oldLangRef, { count: (oldLangDoc.data().count || 1) - 1 })
          }
        }

        // Update new language count up
        if (!langDoc.exists()) {
          transaction.set(langRef, { count: 1 })
        } else {
          transaction.update(langRef, { count: (langDoc.data().count || 0) + 1 })
        }

        // Record the user's vote
        transaction.set(userVoteRef, { language, timestamp: new Date() })
      })
    } catch (error) {
      console.error("Voting failed", error)
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="app-container">
      <header>
        <h1>Programming Language Poll</h1>
        {user ? (
          <div className="user-info">
            <span>Hi, {user.displayName}</span>
            <button onClick={handleLogout} className="secondary-btn">Logout</button>
          </div>
        ) : (
          <button onClick={handleLogin} className="primary-btn">Login with Google to Vote</button>
        )}
      </header>

      <main>
        <div className="languages-grid">
          {LANGUAGES.map((lang) => (
            <div key={lang} className={`lang-card ${userVote === lang ? 'selected' : ''}`}>
              <h2>{lang}</h2>
              <div className="vote-count">{votes[lang] || 0} votes</div>
              {user && (
                <button 
                  onClick={() => handleVote(lang)} 
                  disabled={userVote === lang}
                  className="vote-btn"
                >
                  {userVote === lang ? 'Voted' : 'Vote'}
                </button>
              )}
            </div>
          ))}
        </div>
      </main>

      <footer>
        <p>Built with React + Firebase</p>
      </footer>
    </div>
  )
}

export default App
