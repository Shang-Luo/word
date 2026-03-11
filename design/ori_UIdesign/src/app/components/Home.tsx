import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, BookOpen, Brain, TrendingUp, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { getTodayWords, getStatistics } from "../utils/storage";

export function Home() {
  const [todayData, setTodayData] = useState({ newWords: 0, reviewWords: 0 });
  const [stats, setStats] = useState({
    studiedWords: 0,
    totalWords: 0,
    averageAccuracy: 0,
    totalStudyTime: 0,
  });

  useEffect(() => {
    const { newWords, reviewWords } = getTodayWords();
    setTodayData({
      newWords: newWords.length,
      reviewWords: reviewWords.length,
    });

    const statistics = getStatistics();
    setStats({
      studiedWords: statistics.studiedWords,
      totalWords: statistics.totalWords,
      averageAccuracy: statistics.averageAccuracy * 100,
      totalStudyTime: statistics.totalStudyTime,
    });
  }, []);

  const progress = stats.totalWords > 0 ? (stats.studiedWords / stats.totalWords) * 100 : 0;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">今日学习</h1>
        <p className="text-gray-600">坚持每天学习，词汇量稳步提升</p>
      </div>

      {/* Today's Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card className="border-2 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-700">
              <BookOpen className="w-5 h-5" />
              新词学习
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mb-4">
              <div>
                <div className="text-4xl font-bold text-blue-600">
                  {todayData.newWords}
                </div>
                <div className="text-sm text-gray-600 mt-1">个新单词待学习</div>
              </div>
              <BookOpen className="w-16 h-16 text-blue-200" />
            </div>
            <Link to="/learn">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                开始学习
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-2 border-purple-200 bg-purple-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-purple-700">
              <Brain className="w-5 h-5" />
              复习任务
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between mb-4">
              <div>
                <div className="text-4xl font-bold text-purple-600">
                  {todayData.reviewWords}
                </div>
                <div className="text-sm text-gray-600 mt-1">个单词需要复习</div>
              </div>
              <Brain className="w-16 h-16 text-purple-200" />
            </div>
            <Link to="/review">
              <Button className="w-full bg-purple-600 hover:bg-purple-700">
                开始复习
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            学习进度
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-600">总体进度</span>
              <span className="text-sm font-semibold text-gray-900">
                {stats.studiedWords} / {stats.totalWords} 词
              </span>
            </div>
            <Progress value={progress} className="h-3" />
            <div className="text-right text-xs text-gray-500 mt-1">
              {progress.toFixed(1)}% 完成
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">平均正确率</div>
              <div className="text-2xl font-bold text-green-600">
                {stats.averageAccuracy.toFixed(1)}%
              </div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                <Clock className="w-4 h-4" />
                累计学习时长
              </div>
              <div className="text-2xl font-bold text-orange-600">
                {Math.floor(stats.totalStudyTime / 60)} 分钟
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link to="/library">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-100 rounded-lg">
                  <BookOpen className="w-6 h-6 text-indigo-600" />
                </div>
                <div>
                  <div className="font-semibold">词库管理</div>
                  <div className="text-sm text-gray-500">查看和管理单词</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/statistics">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-pink-100 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-pink-600" />
                </div>
                <div>
                  <div className="font-semibold">学习统计</div>
                  <div className="text-sm text-gray-500">查看学习数据</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/settings">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gray-100 rounded-lg">
                  <SettingsIcon className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  <div className="font-semibold">设置</div>
                  <div className="text-sm text-gray-500">自定义学习计划</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}
