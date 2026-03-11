import { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Search, Plus, Trash2, Edit, Volume2 } from "lucide-react";
import { getWords, saveWords, getSettings } from "../utils/storage";
import { Word } from "../types";
import { toast } from "sonner";

export function WordLibrary() {
  const [words, setWords] = useState<Word[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState<string>("all");
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const settings = getSettings();

  useEffect(() => {
    loadWords();
  }, []);

  const loadWords = () => {
    const allWords = getWords();
    setWords(allWords);
  };

  const filteredWords = words.filter(word => {
    const matchesSearch = 
      word.english.toLowerCase().includes(searchTerm.toLowerCase()) ||
      word.chinese.includes(searchTerm);
    
    const matchesDifficulty = 
      filterDifficulty === "all" || 
      (filterDifficulty === "new" && !word.lastReviewDate) ||
      (filterDifficulty === "learning" && word.lastReviewDate && word.difficulty < 3) ||
      (filterDifficulty === "mastered" && word.difficulty >= 3);

    return matchesSearch && matchesDifficulty;
  });

  const deleteWord = (id: string) => {
    if (confirm('确定要删除这个单词吗？')) {
      const updatedWords = words.filter(w => w.id !== id);
      setWords(updatedWords);
      saveWords(updatedWords);
      toast.success("单词已删除");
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

  const addNewWord = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newWord: Word = {
      id: `word_${Date.now()}`,
      english: formData.get('english') as string,
      phonetic: formData.get('phonetic') as string,
      chinese: formData.get('chinese') as string,
      example: formData.get('example') as string,
      difficulty: 0,
      reviewCount: 0,
      correctCount: 0,
    };

    const updatedWords = [...words, newWord];
    setWords(updatedWords);
    saveWords(updatedWords);
    setShowAddForm(false);
    toast.success("新单词已添加");
    e.currentTarget.reset();
  };

  const getDifficultyBadge = (word: Word) => {
    if (!word.lastReviewDate) {
      return <Badge variant="secondary">未学习</Badge>;
    }
    if (word.difficulty >= 4) {
      return <Badge className="bg-green-600">已掌握</Badge>;
    }
    if (word.difficulty >= 2) {
      return <Badge className="bg-yellow-600">学习中</Badge>;
    }
    return <Badge className="bg-red-600">需加强</Badge>;
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">词库管理</h1>
        <p className="text-gray-600">查看和管理你的单词库</p>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input
            type="text"
            placeholder="搜索单词..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterDifficulty} onValueChange={setFilterDifficulty}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部</SelectItem>
            <SelectItem value="new">未学习</SelectItem>
            <SelectItem value="learning">学习中</SelectItem>
            <SelectItem value="mastered">已掌握</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={() => setShowAddForm(!showAddForm)}>
          <Plus className="w-4 h-4 mr-2" />
          添加单词
        </Button>
      </div>

      {/* Add Word Form */}
      {showAddForm && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form onSubmit={addNewWord} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">英文单词 *</label>
                  <Input name="english" required placeholder="apple" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">中文释义 *</label>
                  <Input name="chinese" required placeholder="苹果" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-1 block">音标</label>
                  <Input name="phonetic" placeholder="/ˈæp.əl/" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">例句</label>
                  <Input name="example" placeholder="I eat an apple every day." />
                </div>
              </div>
              <div className="flex gap-2">
                <Button type="submit">添加</Button>
                <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                  取消
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-blue-600">{words.length}</div>
            <div className="text-sm text-gray-600">总词汇量</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-gray-600">
              {words.filter(w => !w.lastReviewDate).length}
            </div>
            <div className="text-sm text-gray-600">未学习</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {words.filter(w => w.lastReviewDate && w.difficulty < 3).length}
            </div>
            <div className="text-sm text-gray-600">学习中</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <div className="text-2xl font-bold text-green-600">
              {words.filter(w => w.difficulty >= 3).length}
            </div>
            <div className="text-sm text-gray-600">已掌握</div>
          </CardContent>
        </Card>
      </div>

      {/* Word List */}
      <div className="space-y-3">
        {filteredWords.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-gray-500">
              {searchTerm || filterDifficulty !== "all" 
                ? "没有找到匹配的单词" 
                : "词库为空，添加一些单词开始学习吧"}
            </CardContent>
          </Card>
        ) : (
          filteredWords.map((word) => (
            <Card key={word.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{word.english}</h3>
                      <button
                        onClick={() => speakWord(word.english)}
                        className="p-1 hover:bg-gray-100 rounded"
                        disabled={!settings.soundEnabled}
                      >
                        <Volume2 className="w-4 h-4 text-gray-500" />
                      </button>
                      <span className="text-sm text-gray-500">{word.phonetic}</span>
                      {getDifficultyBadge(word)}
                    </div>
                    <div className="text-gray-700 mb-2">{word.chinese}</div>
                    {word.example && (
                      <div className="text-sm text-gray-600 italic">
                        "{word.example}"
                      </div>
                    )}
                    {word.lastReviewDate && (
                      <div className="flex gap-4 mt-2 text-xs text-gray-500">
                        <span>复习次数: {word.reviewCount}</span>
                        <span>正确次数: {word.correctCount}</span>
                        <span>
                          上次复习: {new Date(word.lastReviewDate).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => deleteWord(word.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
