import { useAuth } from './features/auth/useAuth'
import { useVotes } from './features/voting/useVotes'
import { useCastVote } from './features/voting/useCastVote'
import { Header } from './features/auth/Header'
import { LanguageCard } from './features/voting/LanguageCard'
import { LoadingScreen } from './components/LoadingScreen'
import './App.css'

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Go', 'Rust', 'C++']

function App() {
  const { user, login, logout } = useAuth()
  const { votes, userVote, loading } = useVotes(user)
  const { castVote, isVoting } = useCastVote(user, userVote)

  if (loading) return <LoadingScreen />

  return (
    <div className="app-container">
      <Header user={user} onLogin={login} onLogout={logout} />

      <main>
        <div className="languages-grid">
          {LANGUAGES.map((lang) => (
            <LanguageCard
              key={lang}
              language={lang}
              voteCount={votes[lang] || 0}
              isSelected={userVote === lang}
              isVoting={isVoting}
              onVote={castVote}
              showVoteButton={!!user}
            />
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
