import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Volume2, Eye, EyeOff, CheckCircle, XCircle, Circle } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { getTodayWords, updateWord, addSession, getSettings } from "../utils/storage";
import { Word, StudySession } from "../types";

export function Learn() {
  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showExample, setShowExample] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    fuzzy: 0,
    incorrect: 0,
    startTime: Date.now(),
  });
  const [isComplete, setIsComplete] = useState(false);
  const [settings, setSettings] = useState(getSettings());

  useEffect(() => {
    const { newWords } = getTodayWords();
    if (newWords.length > 0) {
      setWords(newWords);
    } else {
      setIsComplete(true);
    }
    setSettings(getSettings());
  }, []);

  const currentWord = words[currentIndex];
  const progress = words.length > 0 ? ((currentIndex + 1) / words.length) * 100 : 0;

  const handleAnswer = (level: 'know' | 'fuzzy' | 'unknown') => {
    if (!currentWord) return;

    // Update word statistics
    const updatedWord: Word = {
      ...currentWord,
      lastReviewDate: new Date(),
      reviewCount: currentWord.reviewCount + 1,
      correctCount: level === 'know' ? currentWord.correctCount + 1 : currentWord.correctCount,
      difficulty: level === 'know' ? Math.min(currentWord.difficulty + 1, 5) : 
                  level === 'fuzzy' ? currentWord.difficulty : 
                  Math.max(currentWord.difficulty - 1, 0),
    };
    updateWord(updatedWord);

    // Update session stats
    setSessionStats(prev => ({
      ...prev,
      correct: level === 'know' ? prev.correct + 1 : prev.correct,
      fuzzy: level === 'fuzzy' ? prev.fuzzy + 1 : prev.fuzzy,
      incorrect: level === 'unknown' ? prev.incorrect + 1 : prev.incorrect,
    }));

    // Move to next word
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
      setShowExample(false);
    } else {
      // Session complete
      const timeSpent = Math.floor((Date.now() - sessionStats.startTime) / 1000);
      const totalAnswers = sessionStats.correct + sessionStats.fuzzy + sessionStats.incorrect + 1;
      const correctAnswers = sessionStats.correct + (level === 'know' ? 1 : 0);
      
      const session: StudySession = {
        id: `session_${Date.now()}`,
        date: new Date(),
        newWords: words.length,
        reviewWords: 0,
        correctAnswers,
        totalAnswers,
        timeSpent,
      };
      addSession(session);
      setIsComplete(true);
    }
  };

  const speakWord = () => {
    if (currentWord && settings.soundEnabled) {
      const utterance = new SpeechSynthesisUtterance(currentWord.english);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  if (isComplete) {
    const total = sessionStats.correct + sessionStats.fuzzy + sessionStats.incorrect;
    const accuracy = total > 0 ? (sessionStats.correct / total) * 100 : 0;
    const timeSpent = Math.floor((Date.now() - sessionStats.startTime) / 1000);

    return (
      <div className="p-8 max-w-4xl mx-auto">
        <Card className="text-center p-8">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">学习完成！</h2>
            <p className="text-gray-600">恭喜你完成了今天的新词学习</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">认识</div>
              <div className="text-2xl font-bold text-green-600">{sessionStats.correct}</div>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">模糊</div>
              <div className="text-2xl font-bold text-yellow-600">{sessionStats.fuzzy}</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">不认识</div>
              <div className="text-2xl font-bold text-red-600">{sessionStats.incorrect}</div>
            </div>
          </div>

          <div className="space-y-3 mb-8">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">正确率</span>
              <span className="font-semibold text-lg">{accuracy.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">用时</span>
              <span className="font-semibold text-lg">{timeSpent} 秒</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">学习单词数</span>
              <span className="font-semibold text-lg">{total} 个</span>
            </div>
          </div>

          <div className="flex gap-4">
            <Button onClick={() => window.location.reload()} className="flex-1">
              继续学习
            </Button>
            <Button onClick={() => window.location.href = '/'} variant="outline" className="flex-1">
              返回主页
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!currentWord) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">今天没有新词需要学习</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-bold text-gray-900">新词学习</h2>
          <span className="text-sm text-gray-600">
            {currentIndex + 1} / {words.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Word Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.3 }}
        >
          <Card 
            className="mb-6 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <CardContent className="p-12 text-center">
              <motion.div
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6 }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {!isFlipped ? (
                  <div>
                    <div className="text-5xl font-bold text-gray-900 mb-4">
                      {currentWord.english}
                    </div>
                    <div className="text-xl text-gray-500 mb-6">
                      {currentWord.phonetic}
                    </div>
                    <div className="flex items-center justify-center gap-2 text-blue-600">
                      <Eye className="w-5 h-5" />
                      <span className="text-sm">点击查看释义</span>
                    </div>
                  </div>
                ) : (
                  <div style={{ transform: "rotateY(180deg)" }}>
                    <div className="text-5xl font-bold text-gray-900 mb-4">
                      {currentWord.english}
                    </div>
                    <div className="text-3xl text-gray-700 mb-6">
                      {currentWord.chinese}
                    </div>
                    <div className="flex items-center justify-center gap-2 text-gray-500">
                      <EyeOff className="w-5 h-5" />
                      <span className="text-sm">点击隐藏释义</span>
                    </div>
                  </div>
                )}
              </motion.div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-4 mb-6">
            <Button
              onClick={speakWord}
              variant="outline"
              className="flex-1 h-14"
              disabled={!settings.soundEnabled}
            >
              <Volume2 className="w-5 h-5 mr-2" />
              发音
            </Button>
            <Button
              onClick={() => setShowExample(!showExample)}
              variant="outline"
              className="flex-1 h-14"
            >
              {showExample ? <EyeOff className="w-5 h-5 mr-2" /> : <Eye className="w-5 h-5 mr-2" />}
              {showExample ? "隐藏" : "查看"}例句
            </Button>
          </div>

          {/* Example Sentence */}
          <AnimatePresence>
            {showExample && currentWord.example && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Card className="mb-6 bg-blue-50 border-blue-200">
                  <CardContent className="p-6">
                    <div className="text-sm text-gray-600 mb-2">例句</div>
                    <div className="text-lg text-gray-900">{currentWord.example}</div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Answer Buttons */}
          <div className="grid grid-cols-3 gap-4">
            <Button
              onClick={() => handleAnswer('unknown')}
              variant="outline"
              className="h-20 border-2 border-red-200 hover:bg-red-50 hover:border-red-300"
            >
              <div className="text-center">
                <XCircle className="w-6 h-6 mx-auto mb-1 text-red-600" />
                <div className="font-semibold">不认识</div>
              </div>
            </Button>
            <Button
              onClick={() => handleAnswer('fuzzy')}
              variant="outline"
              className="h-20 border-2 border-yellow-200 hover:bg-yellow-50 hover:border-yellow-300"
            >
              <div className="text-center">
                <Circle className="w-6 h-6 mx-auto mb-1 text-yellow-600" />
                <div className="font-semibold">模糊</div>
              </div>
            </Button>
            <Button
              onClick={() => handleAnswer('know')}
              variant="outline"
              className="h-20 border-2 border-green-200 hover:bg-green-50 hover:border-green-300"
            >
              <div className="text-center">
                <CheckCircle className="w-6 h-6 mx-auto mb-1 text-green-600" />
                <div className="font-semibold">认识</div>
              </div>
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
