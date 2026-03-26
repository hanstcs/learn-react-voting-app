interface LanguageCardProps {
  language: string;
  voteCount: number;
  isSelected: boolean;
  isVoting: boolean;
  onVote: (language: string) => void;
  showVoteButton: boolean;
}

export function LanguageCard({
  language,
  voteCount,
  isSelected,
  isVoting,
  onVote,
  showVoteButton,
}: LanguageCardProps) {
  return (
    <div className={`lang-card ${isSelected ? 'selected' : ''}`}>
      <h2>{language}</h2>
      <div className="vote-count">{voteCount} votes</div>
      {showVoteButton && (
        <button
          onClick={() => onVote(language)}
          disabled={isSelected || isVoting}
          className="vote-btn"
        >
          {isSelected ? 'Voted' : isVoting ? 'Voting…' : 'Vote'}
        </button>
      )}
    </div>
  );
}
