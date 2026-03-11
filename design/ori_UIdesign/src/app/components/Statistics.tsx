import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Calendar, TrendingUp, BookOpen, Award, Clock } from "lucide-react";
import { getStatistics } from "../utils/storage";

export function Statistics() {
  const [stats, setStats] = useState({
    totalWords: 0,
    studiedWords: 0,
    masteredWords: 0,
    averageAccuracy: 0,
    totalStudyTime: 0,
    last7Days: [] as any[],
    sessions: [] as any[],
  });

  useEffect(() => {
    const statistics = getStatistics();
    setStats(statistics);
  }, []);

  // Prepare chart data
  const last7DaysData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    const dateStr = date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    
    const daySession = stats.sessions.find(s => {
      const sessionDate = new Date(s.date);
      return sessionDate.toDateString() === date.toDateString();
    });

    return {
      date: dateStr,
      words: daySession ? daySession.newWords + daySession.reviewWords : 0,
      accuracy: daySession ? (daySession.correctAnswers / daySession.totalAnswers) * 100 : 0,
    };
  });

  const last30DaysData = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    
    const daySession = stats.sessions.find(s => {
      const sessionDate = new Date(s.date);
      return sessionDate.toDateString() === date.toDateString();
    });

    return {
      date: date.getDate(),
      intensity: daySession ? Math.min(daySession.newWords + daySession.reviewWords, 50) : 0,
    };
  });

  // Group by week for heatmap
  const heatmapData = [];
  for (let i = 0; i < 30; i += 7) {
    heatmapData.push(last30DaysData.slice(i, i + 7));
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">学习统计</h1>
        <p className="text-gray-600">查看你的学习进度和表现</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">总词汇量</div>
                <div className="text-2xl font-bold text-gray-900">{stats.totalWords}</div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">已学习</div>
                <div className="text-2xl font-bold text-gray-900">{stats.studiedWords}</div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">已掌握</div>
                <div className="text-2xl font-bold text-gray-900">{stats.masteredWords}</div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1">学习时长</div>
                <div className="text-2xl font-bold text-gray-900">
                  {Math.floor(stats.totalStudyTime / 60)}m
                </div>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>近7天学习趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={last7DaysData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="words" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name="学习单词��"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>近7天正确率</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={last7DaysData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="accuracy" fill="#10b981" name="正确率 (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            学习热力图 (最近30天)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {heatmapData.map((week, weekIndex) => (
              <div key={weekIndex} className="flex gap-2">
                {week.map((day, dayIndex) => {
                  const intensity = day.intensity;
                  const bgColor = 
                    intensity === 0 ? 'bg-gray-100' :
                    intensity < 10 ? 'bg-green-100' :
                    intensity < 20 ? 'bg-green-300' :
                    intensity < 30 ? 'bg-green-500' :
                    'bg-green-700';
                  
                  return (
                    <div
                      key={dayIndex}
                      className={`w-8 h-8 rounded ${bgColor} flex items-center justify-center text-xs font-semibold ${
                        intensity > 20 ? 'text-white' : 'text-gray-700'
                      }`}
                      title={`${day.date}日: ${intensity}个单词`}
                    >
                      {day.date}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-4 text-sm text-gray-600">
            <span>强度：</span>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-100 rounded"></div>
              <span>0</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-300 rounded"></div>
              <span>低</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>中</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-700 rounded"></div>
              <span>高</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Sessions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>最近学习记录</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.sessions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              暂无学习记录，开始你的学习之旅吧！
            </div>
          ) : (
            <div className="space-y-3">
              {stats.sessions.slice(-5).reverse().map((session, index) => {
                const date = new Date(session.date);
                const accuracy = (session.correctAnswers / session.totalAnswers) * 100;
                
                return (
                  <div 
                    key={index}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-xs text-gray-500">
                          {date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                        </div>
                        <div className="text-xs text-gray-500">
                          {date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">
                          {session.newWords > 0 && `新词 ${session.newWords}个`}
                          {session.newWords > 0 && session.reviewWords > 0 && ' + '}
                          {session.reviewWords > 0 && `复习 ${session.reviewWords}个`}
                        </div>
                        <div className="text-sm text-gray-600">
                          正确率 {accuracy.toFixed(1)}% · 用时 {session.timeSpent}秒
                        </div>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      accuracy >= 80 ? 'bg-green-100 text-green-700' :
                      accuracy >= 60 ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {session.correctAnswers}/{session.totalAnswers}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
