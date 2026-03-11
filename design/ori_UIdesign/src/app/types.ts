export interface Word {
  id: string;
  english: string;
  phonetic: string;
  chinese: string;
  example?: string;
  difficulty: number; // 0-5, based on forgetting curve
  lastReviewDate?: Date;
  reviewCount: number;
  correctCount: number;
  nextReviewDate?: Date;
}

export interface StudySession {
  id: string;
  date: Date;
  newWords: number;
  reviewWords: number;
  correctAnswers: number;
  totalAnswers: number;
  timeSpent: number; // in seconds
}

export interface Settings {
  dailyNewWords: number;
  reviewMode: 'recognition' | 'spelling' | 'mixed';
  soundEnabled: boolean;
  fontSize: 'small' | 'medium' | 'large';
  autoPlayAudio: boolean;
  llmApiKey?: string;
  llmApiUrl?: string;
  llmModel?: string;
}

export const defaultSettings: Settings = {
  dailyNewWords: 20,
  reviewMode: 'recognition',
  soundEnabled: true,
  fontSize: 'medium',
  autoPlayAudio: false,
  llmApiKey: '',
  llmApiUrl: 'https://api.openai.com/v1/chat/completions',
  llmModel: 'gpt-3.5-turbo',
};

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

// Sample word data
export const sampleWords: Omit<Word, 'id' | 'reviewCount' | 'correctCount'>[] = [
  { english: "apple", phonetic: "/ˈæp.əl/", chinese: "苹果", example: "I eat an apple every day.", difficulty: 0 },
  { english: "book", phonetic: "/bʊk/", chinese: "书", example: "She is reading a book.", difficulty: 0 },
  { english: "computer", phonetic: "/kəmˈpjuː.tər/", chinese: "电脑", example: "He works on his computer all day.", difficulty: 0 },
  { english: "dog", phonetic: "/dɒɡ/", chinese: "狗", example: "The dog is playing in the yard.", difficulty: 0 },
  { english: "elephant", phonetic: "/ˈel.ɪ.fənt/", chinese: "大象", example: "Elephants are very intelligent animals.", difficulty: 0 },
  { english: "flower", phonetic: "/ˈflaʊ.ər/", chinese: "花", example: "She received a bouquet of flowers.", difficulty: 0 },
  { english: "guitar", phonetic: "/ɡɪˈtɑːr/", chinese: "吉他", example: "He plays the guitar beautifully.", difficulty: 0 },
  { english: "house", phonetic: "/haʊs/", chinese: "房子", example: "They bought a new house.", difficulty: 0 },
  { english: "island", phonetic: "/ˈaɪ.lənd/", chinese: "岛屿", example: "Hawaii is a beautiful island.", difficulty: 0 },
  { english: "journey", phonetic: "/ˈdʒɜː.ni/", chinese: "旅程", example: "Life is a journey, not a destination.", difficulty: 0 },
  { english: "knowledge", phonetic: "/ˈnɒl.ɪdʒ/", chinese: "知识", example: "Knowledge is power.", difficulty: 0 },
  { english: "library", phonetic: "/ˈlaɪ.brər.i/", chinese: "图书馆", example: "I borrowed this book from the library.", difficulty: 0 },
  { english: "mountain", phonetic: "/ˈmaʊn.tɪn/", chinese: "山", example: "They climbed the mountain together.", difficulty: 0 },
  { english: "nature", phonetic: "/ˈneɪ.tʃər/", chinese: "自然", example: "I love spending time in nature.", difficulty: 0 },
  { english: "ocean", phonetic: "/ˈəʊ.ʃən/", chinese: "海洋", example: "The ocean is home to many creatures.", difficulty: 0 },
  { english: "picture", phonetic: "/ˈpɪk.tʃər/", chinese: "图片", example: "She took a picture of the sunset.", difficulty: 0 },
  { english: "question", phonetic: "/ˈkwes.tʃən/", chinese: "问题", example: "Do you have any questions?", difficulty: 0 },
  { english: "restaurant", phonetic: "/ˈres.tər.ɒnt/", chinese: "餐厅", example: "Let's meet at the restaurant.", difficulty: 0 },
  { english: "science", phonetic: "/ˈsaɪ.əns/", chinese: "科学", example: "Science helps us understand the world.", difficulty: 0 },
  { english: "travel", phonetic: "/ˈtræv.əl/", chinese: "旅行", example: "I love to travel to new places.", difficulty: 0 },
  { english: "universe", phonetic: "/ˈjuː.nɪ.vɜːs/", chinese: "宇宙", example: "The universe is vast and mysterious.", difficulty: 0 },
  { english: "village", phonetic: "/ˈvɪl.ɪdʒ/", chinese: "村庄", example: "She grew up in a small village.", difficulty: 0 },
  { english: "window", phonetic: "/ˈwɪn.dəʊ/", chinese: "窗户", example: "Please open the window.", difficulty: 0 },
  { english: "yesterday", phonetic: "/ˈjes.tə.deɪ/", chinese: "昨天", example: "I saw him yesterday.", difficulty: 0 },
  { english: "zero", phonetic: "/ˈzɪə.rəʊ/", chinese: "零", example: "The temperature dropped to zero.", difficulty: 0 },
];