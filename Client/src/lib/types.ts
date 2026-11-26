export type PollStatus = "live" | "draft" | "closed" | "expired";

export interface User {
  id: string;
  name: string;
  email: string;
  isVerified: boolean;
  createdAt?: string;
}

export interface PollOption {
  id: string;
  text: string;
  order: number;
  votes?: number; // only present for the owner
}

export interface PollQuestion {
  id: string;
  question: string;
  isRequired: boolean;
  order: number;
  options: PollOption[];
}

export interface Poll {
  id: string;
  title: string;
  description: string | null;
  isPublished: boolean;
  isClosed: boolean;
  isAnonymous: boolean;
  requireAuth: boolean;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  status: PollStatus;
  isOwner: boolean;
  hasVoted: boolean;
  responseCount: number;
  creator?: { id: string; name: string };
  questions: PollQuestion[];
}

export interface PollListItem {
  id: string;
  title: string;
  description: string | null;
  isPublished: boolean;
  isClosed: boolean;
  isAnonymous: boolean;
  requireAuth: boolean;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  status: PollStatus;
  questionCount: number;
  responseCount: number;
  lastResponseAt: string | null;
}

export interface Paginated<T> {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface OptionResult {
  optionId: string;
  text: string;
  order: number;
  votes: number;
  percentage: number;
  isLeading: boolean;
}

export interface QuestionResult {
  questionId: string;
  question: string;
  order: number;
  isRequired: boolean;
  totalAnswers: number;
  options: OptionResult[];
}

export interface PollResults {
  totalResponses: number;
  results: QuestionResult[];
}

export interface PollSummary extends PollResults {
  responsesLastHour: number;
  firstResponseAt: string | null;
  lastResponseAt: string | null;
  completionRate: number | null;
}

export interface TimelinePoint {
  bucket: string;
  votes: number;
}

export interface Overview {
  days: number;
  totals: {
    polls: number;
    live: number;
    drafts: number;
    responses: number;
    responsesThisPeriod: number;
    responsesPrevPeriod: number;
  };
  timeline: TimelinePoint[];
  topPolls: { pollId: string; title: string; responses: number }[];
}

export interface VoteUpdateEvent {
  pollId: string;
  totalVotes: number;
  results: QuestionResult[];
  at: string;
}
