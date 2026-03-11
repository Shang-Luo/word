import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Label } from "./ui/label";
import { Button } from "./ui/button";
import { Switch } from "./ui/switch";
import { Slider } from "./ui/slider";
import { Input } from "./ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { getSettings, saveSettings } from "../utils/storage";
import { Settings as SettingsType } from "../types";
import { toast } from "sonner";
import { Volume2, BookOpen, Palette, Zap, Key, Cloud } from "lucide-react";

export function Settings() {
  const [settings, setSettings] = useState<SettingsType>(getSettings());

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const handleSave = () => {
    saveSettings(settings);
    toast.success("设置已保存", {
      description: "你的学习偏好已更新",
    });
  };

  const handleReset = () => {
    const defaultSettings: SettingsType = {
      dailyNewWords: 20,
      reviewMode: 'recognition',
      soundEnabled: true,
      fontSize: 'medium',
      autoPlayAudio: false,
    };
    setSettings(defaultSettings);
    saveSettings(defaultSettings);
    toast.success("已恢复默认设置");
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">设置</h1>
        <p className="text-gray-600">自定义你的学习体验</p>
      </div>

      <div className="space-y-6">
        {/* Learning Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              学习设置
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="dailyWords">每日新词数量</Label>
              <div className="flex items-center gap-4">
                <Slider
                  id="dailyWords"
                  min={5}
                  max={50}
                  step={5}
                  value={[settings.dailyNewWords]}
                  onValueChange={(value) => 
                    setSettings({ ...settings, dailyNewWords: value[0] })
                  }
                  className="flex-1"
                />
                <span className="text-2xl font-bold text-blue-600 w-12 text-right">
                  {settings.dailyNewWords}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                建议根据自己的时间安排设置合适的数量
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reviewMode">复习模式</Label>
              <Select
                value={settings.reviewMode}
                onValueChange={(value: SettingsType['reviewMode']) =>
                  setSettings({ ...settings, reviewMode: value })
                }
              >
                <SelectTrigger id="reviewMode">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recognition">识别模式（选择题）</SelectItem>
                  <SelectItem value="spelling">拼写模式（填空题）</SelectItem>
                  <SelectItem value="mixed">混合模式</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-gray-500">
                {settings.reviewMode === 'recognition' && '通过中文释义选择正确的英文单词'}
                {settings.reviewMode === 'spelling' && '根据中文释义拼写出英文单词'}
                {settings.reviewMode === 'mixed' && '随机混合识别和拼写两种模式'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Audio Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              音频设置
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="soundEnabled">启用发音</Label>
                <p className="text-sm text-gray-500">
                  允许播放单词发音
                </p>
              </div>
              <Switch
                id="soundEnabled"
                checked={settings.soundEnabled}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, soundEnabled: checked })
                }
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="autoPlay">自动播放</Label>
                <p className="text-sm text-gray-500">
                  显示单词时自动播放发音
                </p>
              </div>
              <Switch
                id="autoPlay"
                checked={settings.autoPlayAudio}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, autoPlayAudio: checked })
                }
                disabled={!settings.soundEnabled}
              />
            </div>
          </CardContent>
        </Card>

        {/* Display Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              显示设置
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="fontSize">字体大小</Label>
              <Select
                value={settings.fontSize}
                onValueChange={(value: SettingsType['fontSize']) =>
                  setSettings({ ...settings, fontSize: value })
                }
              >
                <SelectTrigger id="fontSize">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">小</SelectItem>
                  <SelectItem value="medium">中</SelectItem>
                  <SelectItem value="large">大</SelectItem>
                </SelectContent>
              </Select>
              <div className="mt-3 p-4 bg-gray-50 rounded-lg text-center">
                <div className={`font-bold ${
                  settings.fontSize === 'small' ? 'text-3xl' :
                  settings.fontSize === 'medium' ? 'text-4xl' :
                  'text-5xl'
                }`}>
                  Example
                </div>
                <div className="text-sm text-gray-500 mt-2">单词卡片预览</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* LLM API Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cloud className="w-5 h-5" />
              LLM API 设置
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
              <div className="flex items-start gap-2">
                <Key className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-semibold mb-1">配置AI对话功能</p>
                  <p>配置后可在"剧本"页面与AI进行英语对话练习。支持OpenAI、Azure OpenAI等兼容API。</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="llmApiKey">API密钥</Label>
              <Input
                id="llmApiKey"
                type="password"
                value={settings.llmApiKey || ''}
                onChange={(e) => setSettings({ ...settings, llmApiKey: e.target.value })}
                placeholder="sk-..."
              />
              <p className="text-sm text-gray-500">
                你的API密钥将仅保存在浏览器本地，不会上传到服务器
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="llmApiUrl">API地址</Label>
              <Input
                id="llmApiUrl"
                type="url"
                value={settings.llmApiUrl || ''}
                onChange={(e) => setSettings({ ...settings, llmApiUrl: e.target.value })}
                placeholder="https://api.openai.com/v1/chat/completions"
              />
              <p className="text-sm text-gray-500">
                默认使用OpenAI API，也可以配置其他兼容的API地址
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="llmModel">模型名称</Label>
              <Input
                id="llmModel"
                type="text"
                value={settings.llmModel || ''}
                onChange={(e) => setSettings({ ...settings, llmModel: e.target.value })}
                placeholder="gpt-3.5-turbo"
              />
              <p className="text-sm text-gray-500">
                推荐：gpt-3.5-turbo (快速且经济) 或 gpt-4 (更智能)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              快捷操作
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">学习小贴士</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• 建议每天固定时间学习，培养习惯</li>
                <li>• 及时复习遗忘的单词，加深记忆</li>
                <li>• 结合例句理解单词用法效果更好</li>
                <li>• 使用剧本功能与AI对话，提升口语表达</li>
              </ul>
            </div>

            <Button
              onClick={() => {
                if (confirm('确定要清除所有学习数据吗？此操作不可恢复！')) {
                  localStorage.clear();
                  window.location.reload();
                }
              }}
              variant="outline"
              className="w-full border-red-200 text-red-600 hover:bg-red-50"
            >
              清除所有数据
            </Button>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <Button onClick={handleSave} className="flex-1 h-12">
            保存设置
          </Button>
          <Button onClick={handleReset} variant="outline" className="flex-1 h-12">
            恢复默认
          </Button>
        </div>
      </div>
    </div>
  );
}