import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CheckCircle, XCircle, Volume2 } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Progress } from "./ui/progress";
import { getTodayWords, updateWord, addSession, getSettings } from "../utils/storage";
import { Word, StudySession, Settings } from "../types";

type QuestionType = 'recognition' | 'spelling';

interface Question {
  word: Word;
  type: QuestionType;
  options?: string[];
  correctAnswer: string;
}

export function Review() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    startTime: Date.now(),
  });
  const [isComplete, setIsComplete] = useState(false);
  const [settings, setSettings] = useState<Settings>(getSettings());

  useEffect(() => {
    const { reviewWords } = getTodayWords();
    const loadedSettings = getSettings();
    setSettings(loadedSettings);
    
    if (reviewWords.length > 0) {
      const generatedQuestions = generateQuestions(reviewWords, loadedSettings.reviewMode);
      setQuestions(generatedQuestions);
    } else {
      setIsComplete(true);
    }
  }, []);

  const generateQuestions = (words: Word[], mode: Settings['reviewMode']): Question[] => {
    const allWords = words;
    
    return words.map(word => {
      let questionType: QuestionType = 'recognition';
      
      if (mode === 'spelling') {
        questionType = 'spelling';
      } else if (mode === 'mixed') {
        questionType = Math.random() > 0.5 ? 'recognition' : 'spelling';
      }

      if (questionType === 'recognition') {
        // Multiple choice: show Chinese, select English
        const options = [word.english];
        const otherWords = allWords.filter(w => w.id !== word.id);
        
        while (options.length < 4 && otherWords.length > 0) {
          const randomIndex = Math.floor(Math.random() * otherWords.length);
          const option = otherWords[randomIndex].english;
          if (!options.includes(option)) {
            options.push(option);
          }
          otherWords.splice(randomIndex, 1);
        }
        
        // Shuffle options
        for (let i = options.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [options[i], options[j]] = [options[j], options[i]];
        }

        return {
          word,
          type: 'recognition',
          options,
          correctAnswer: word.english,
        };
      } else {
        // Spelling: show Chinese, type English
        return {
          word,
          type: 'spelling',
          correctAnswer: word.english.toLowerCase(),
        };
      }
    });
  };

  const currentQuestion = questions[currentIndex];
  const progress = questions.length > 0 ? ((currentIndex + 1) / questions.length) * 100 : 0;

  const handleAnswer = (answer: string) => {
    const correct = answer.toLowerCase().trim() === currentQuestion.correctAnswer.toLowerCase().trim();
    setIsCorrect(correct);
    setShowFeedback(true);
    setUserAnswer(answer);

    // Update word statistics
    const updatedWord: Word = {
      ...currentQuestion.word,
      lastReviewDate: new Date(),
      reviewCount: currentQuestion.word.reviewCount + 1,
      correctCount: correct ? currentQuestion.word.correctCount + 1 : currentQuestion.word.correctCount,
      difficulty: correct ? 
        Math.min(currentQuestion.word.difficulty + 1, 5) : 
        Math.max(currentQuestion.word.difficulty - 1, 0),
    };
    updateWord(updatedWord);

    // Update session stats
    setSessionStats(prev => ({
      ...prev,
      correct: correct ? prev.correct + 1 : prev.correct,
      incorrect: correct ? prev.incorrect : prev.incorrect + 1,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setShowFeedback(false);
      setUserAnswer("");
    } else {
      // Session complete
      const timeSpent = Math.floor((Date.now() - sessionStats.startTime) / 1000);
      const session: StudySession = {
        id: `session_${Date.now()}`,
        date: new Date(),
        newWords: 0,
        reviewWords: questions.length,
        correctAnswers: sessionStats.correct + (isCorrect ? 1 : 0),
        totalAnswers: questions.length,
        timeSpent,
      };
      addSession(session);
      setIsComplete(true);
    }
  };

  const speakWord = (text: string) => {
    if (settings.soundEnabled) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  if (isComplete) {
    const total = sessionStats.correct + sessionStats.incorrect;
    const accuracy = total > 0 ? (sessionStats.correct / total) * 100 : 0;
    const timeSpent = Math.floor((Date.now() - sessionStats.startTime) / 1000);

    return (
      <div className="p-8 max-w-4xl mx-auto">
        <Card className="text-center p-8">
          <div className="mb-6">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-purple-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">复习完成！</h2>
            <p className="text-gray-600">今天的复习任务已完成</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">答对</div>
              <div className="text-2xl font-bold text-green-600">{sessionStats.correct}</div>
            </div>
            <div className="bg-red-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">答错</div>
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
              <span className="text-gray-600">复习单词数</span>
              <span className="font-semibold text-lg">{total} 个</span>
            </div>
          </div>

          <div className="flex gap-4">
            <Button onClick={() => window.location.reload()} className="flex-1">
              继续复习
            </Button>
            <Button onClick={() => window.location.href = '/'} variant="outline" className="flex-1">
              返回主页
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-600">今天没有单词需要复习</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-2xl font-bold text-gray-900">复习测试</h2>
          <span className="text-sm text-gray-600">
            {currentIndex + 1} / {questions.length}
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="mb-6">
            <CardContent className="p-8">
              <div className="text-center mb-8">
                <div className="text-sm text-gray-500 mb-2">
                  {currentQuestion.type === 'recognition' ? '选择题' : '拼写题'}
                </div>
                <div className="text-4xl font-bold text-gray-900 mb-4">
                  {currentQuestion.word.chinese}
                </div>
                <Button
                  onClick={() => speakWord(currentQuestion.word.english)}
                  variant="ghost"
                  size="sm"
                  disabled={!settings.soundEnabled}
                >
                  <Volume2 className="w-4 h-4 mr-2" />
                  听发音
                </Button>
              </div>

              {currentQuestion.type === 'recognition' && currentQuestion.options ? (
                <div className="grid grid-cols-2 gap-4">
                  {currentQuestion.options.map((option, index) => (
                    <Button
                      key={index}
                      onClick={() => handleAnswer(option)}
                      disabled={showFeedback}
                      variant="outline"
                      className={`h-20 text-lg ${
                        showFeedback && option === currentQuestion.correctAnswer
                          ? 'border-green-500 bg-green-50'
                          : showFeedback && option === userAnswer && !isCorrect
                          ? 'border-red-500 bg-red-50'
                          : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-semibold">
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span>{option}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              ) : (
                <div>
                  <div className="mb-4">
                    <Input
                      type="text"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && userAnswer.trim() && !showFeedback) {
                          handleAnswer(userAnswer);
                        }
                      }}
                      placeholder="请输入英文单词"
                      disabled={showFeedback}
                      className="text-center text-xl h-14"
                    />
                  </div>
                  {!showFeedback && (
                    <Button
                      onClick={() => handleAnswer(userAnswer)}
                      disabled={!userAnswer.trim()}
                      className="w-full h-12"
                    >
                      提交答案
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Feedback */}
          <AnimatePresence>
            {showFeedback && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className={`mb-6 ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      {isCorrect ? (
                        <>
                          <CheckCircle className="w-8 h-8 text-green-600" />
                          <div>
                            <div className="font-semibold text-green-900">回答正确！</div>
                            <div className="text-sm text-green-700">做得好，继续保持！</div>
                          </div>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-8 h-8 text-red-600" />
                          <div>
                            <div className="font-semibold text-red-900">回答错误</div>
                            <div className="text-sm text-red-700">
                              正确答案是：<span className="font-semibold">{currentQuestion.correctAnswer}</span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                    
                    <div className="border-t pt-4 mt-4 border-gray-200">
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <span className="text-gray-600">单词：</span>
                          <span className="font-semibold">{currentQuestion.word.english}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">音标：</span>
                          <span className="font-semibold">{currentQuestion.word.phonetic}</span>
                        </div>
                      </div>
                      {currentQuestion.word.example && (
                        <div className="text-sm">
                          <span className="text-gray-600">例句：</span>
                          <span className="text-gray-900">{currentQuestion.word.example}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Button onClick={handleNext} className="w-full h-12">
                  {currentIndex < questions.length - 1 ? '下一题' : '完成复习'}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
