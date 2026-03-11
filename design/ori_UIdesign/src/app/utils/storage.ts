import { Word, StudySession, Settings, sampleWords, defaultSettings, Conversation } from '../types';

const STORAGE_KEYS = {
  WORDS: 'vocabulary_words',
  SESSIONS: 'study_sessions',
  SETTINGS: 'app_settings',
  CURRENT_SESSION: 'current_session',
  CONVERSATIONS: 'conversations',
};

// Initialize data if not exists
export function initializeData() {
  if (!localStorage.getItem(STORAGE_KEYS.WORDS)) {
    const words: Word[] = sampleWords.map((w, idx) => ({
      ...w,
      id: `word_${idx}`,
      reviewCount: 0,
      correctCount: 0,
    }));
    saveWords(words);
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    saveSettings(defaultSettings);
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.SESSIONS)) {
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify([]));
  }
  
  if (!localStorage.getItem(STORAGE_KEYS.CONVERSATIONS)) {
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify([]));
  }
}

// Words
export function getWords(): Word[] {
  const data = localStorage.getItem(STORAGE_KEYS.WORDS);
  return data ? JSON.parse(data) : [];
}

export function saveWords(words: Word[]) {
  localStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(words));
}

export function updateWord(word: Word) {
  const words = getWords();
  const index = words.findIndex(w => w.id === word.id);
  if (index !== -1) {
    words[index] = word;
    saveWords(words);
  }
}

// Study Sessions
export function getSessions(): StudySession[] {
  const data = localStorage.getItem(STORAGE_KEYS.SESSIONS);
  return data ? JSON.parse(data) : [];
}

export function addSession(session: StudySession) {
  const sessions = getSessions();
  sessions.push(session);
  localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(sessions));
}

// Settings
export function getSettings(): Settings {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : defaultSettings;
}

export function saveSettings(settings: Settings) {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

// Get words for today's study
export function getTodayWords(): { newWords: Word[], reviewWords: Word[] } {
  const words = getWords();
  const settings = getSettings();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Words that need review (based on last review date)
  const reviewWords = words.filter(w => {
    if (!w.lastReviewDate) return false;
    const lastReview = new Date(w.lastReviewDate);
    const daysSinceReview = Math.floor((today.getTime() - lastReview.getTime()) / (1000 * 60 * 60 * 24));
    
    // Simple spaced repetition: review after 1, 3, 7, 14, 30 days based on difficulty
    const reviewIntervals = [1, 3, 7, 14, 30];
    const interval = reviewIntervals[Math.min(w.difficulty, reviewIntervals.length - 1)];
    return daysSinceReview >= interval;
  });
  
  // New words (never studied)
  const newWords = words
    .filter(w => !w.lastReviewDate)
    .slice(0, settings.dailyNewWords);
  
  return { newWords, reviewWords };
}

// Calculate statistics
export function getStatistics() {
  const sessions = getSessions();
  const words = getWords();
  
  const totalWords = words.length;
  const studiedWords = words.filter(w => w.reviewCount > 0).length;
  const masteredWords = words.filter(w => w.correctCount >= 3 && w.difficulty >= 3).length;
  
  const last7Days = sessions.filter(s => {
    const sessionDate = new Date(s.date);
    const today = new Date();
    const diffDays = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24));
    return diffDays < 7;
  });
  
  const totalStudyTime = sessions.reduce((acc, s) => acc + s.timeSpent, 0);
  const averageAccuracy = sessions.length > 0
    ? sessions.reduce((acc, s) => acc + (s.correctAnswers / s.totalAnswers), 0) / sessions.length
    : 0;
  
  return {
    totalWords,
    studiedWords,
    masteredWords,
    last7Days,
    totalStudyTime,
    averageAccuracy,
    sessions,
  };
}

// Conversations
export function getConversations(): Conversation[] {
  const data = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
  return data ? JSON.parse(data) : [];
}

export function addConversation(conversation: Conversation) {
  const conversations = getConversations();
  conversations.push(conversation);
  localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
}

export function updateConversation(conversation: Conversation) {
  const conversations = getConversations();
  const index = conversations.findIndex(c => c.id === conversation.id);
  if (index !== -1) {
    conversations[index] = conversation;
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
  }
}

export function deleteConversation(id: string) {
  const conversations = getConversations();
  const filtered = conversations.filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(filtered));
}