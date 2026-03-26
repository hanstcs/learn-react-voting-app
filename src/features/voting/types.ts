export interface Language {
  id: string;
  count: number;
}

export interface UserVote {
  userId: string;
  language: string;
  timestamp: Date;
}

// Domain types emitted by votingService — zero Firebase dependency
export interface VoteCount {
  language: string;
  count: number;
}

export interface UserVoteRecord {
  language: string;
  timestamp: Date;
}
