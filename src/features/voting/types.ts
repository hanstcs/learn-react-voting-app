export interface Language {
  id: string;
  count: number;
}

export interface UserVote {
  userId: string;
  language: string;
  timestamp: Date;
}
