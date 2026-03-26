import type { AuthUser } from './types';

interface HeaderProps {
  user: AuthUser | null;
  onLogin: () => void;
  onLogout: () => void;
}

export function Header({ user, onLogin, onLogout }: HeaderProps) {
  return (
    <header>
      <h1>Programming Language Poll</h1>
      {user ? (
        <div className="user-info">
          <span>Hi, {user.displayName}</span>
          <button onClick={onLogout} className="secondary-btn">Logout</button>
        </div>
      ) : (
        <button onClick={onLogin} className="primary-btn">Login with Google to Vote</button>
      )}
    </header>
  );
}
