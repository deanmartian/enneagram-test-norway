export type EnneaTypeId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export type Question = {
  id: string;          // "q1"
  text: string;        // norsk tekst (placeholder)
  type: EnneaTypeId;   // hvilken type spørsmålet primært måler
  weight?: number;     // default 1
};

export type AnswerMap = Record<string, 0 | 1 | 2 | 3 | 4>;

export type Scores = Record<EnneaTypeId, number>;

export type TestState = {
  currentQuestion: number;
  answers: AnswerMap;
  isComplete: boolean;
  startedAt?: string;
  completedAt?: string;
};

export type SubmissionData = {
  email?: string;
  answers?: AnswerMap;
  timestamp?: string;
  type?: string;
};

// Database types for Supabase integration
export type DatabaseTestResult = {
  id: string;
  created_at: string;
  user_id?: string;
  session_id: string;
  answers: AnswerMap;
  scores: Scores;
  top_type: EnneaTypeId;
  completion_time_minutes: number;
  user_agent?: string;
  is_complete: boolean;
};

export type DatabaseNewsletter = {
  id: string;
  created_at: string;
  email: string;
  is_subscribed: boolean;
  unsubscribe_token: string;
  confirmed_at?: string;
  unsubscribed_at?: string;
};

export type DatabaseAnalytics = {
  id: string;
  created_at: string;
  event_type: 'test_started' | 'test_completed' | 'newsletter_signup' | 'page_view';
  session_id: string;
  metadata?: Record<string, any>;
};

// API response types
export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

export type TestResultResponse = {
  id: string;
  topType: EnneaTypeId;
  scores: Scores;
  percentile?: number;
  shareUrl?: string;
};
