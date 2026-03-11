import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Trash2, Plus, MessageSquare, Loader2, AlertCircle } from "lucide-react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ScrollArea } from "./ui/scroll-area";
import { 
  getConversations, 
  addConversation, 
  updateConversation, 
  deleteConversation,
  getSettings
} from "../utils/storage";
import { sendChatMessage, getMockResponse } from "../utils/llm";
import { Conversation, ChatMessage } from "../types";
import { toast } from "sonner";

const SYSTEM_PROMPT = `You are an English language learning assistant. Help users practice English conversation. 
- Keep responses natural and conversational
- Correct grammar mistakes gently
- Suggest better word choices when appropriate
- Ask follow-up questions to encourage practice
- Use simple to intermediate English unless the user demonstrates advanced proficiency`;

export function Theater() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState(getSettings());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
    setSettings(getSettings());
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentConversation?.messages]);

  const loadConversations = () => {
    const allConversations = getConversations();
    setConversations(allConversations);
    if (allConversations.length > 0 && !currentConversation) {
      setCurrentConversation(allConversations[allConversations.length - 1]);
    }
  };

  const createNewConversation = () => {
    const newConv: Conversation = {
      id: `conv_${Date.now()}`,
      title: `对话 ${conversations.length + 1}`,
      messages: [
        {
          id: `msg_${Date.now()}`,
          role: 'assistant',
          content: 'Hello! I\'m your English practice partner. Let\'s have a conversation in English! What would you like to talk about?',
          timestamp: new Date(),
        }
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    addConversation(newConv);
    setConversations([...conversations, newConv]);
    setCurrentConversation(newConv);
    toast.success("新对话已创建");
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;
    if (!currentConversation) {
      createNewConversation();
      return;
    }

    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
    };

    const updatedMessages = [...currentConversation.messages, userMessage];
    const updatedConv = {
      ...currentConversation,
      messages: updatedMessages,
      updatedAt: new Date(),
    };

    setCurrentConversation(updatedConv);
    updateConversation(updatedConv);
    setInputMessage("");
    setIsLoading(true);

    try {
      let assistantResponse: string;
      
      if (settings.llmApiKey) {
        // Use real LLM API
        const messagesToSend: ChatMessage[] = [
          { id: 'system', role: 'system', content: SYSTEM_PROMPT, timestamp: new Date() },
          ...updatedMessages,
        ];
        assistantResponse = await sendChatMessage(messagesToSend);
      } else {
        // Use mock response
        await new Promise(resolve => setTimeout(resolve, 1000));
        assistantResponse = getMockResponse(inputMessage);
      }

      const assistantMessage: ChatMessage = {
        id: `msg_${Date.now()}`,
        role: 'assistant',
        content: assistantResponse,
        timestamp: new Date(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      const finalConv = {
        ...currentConversation,
        messages: finalMessages,
        updatedAt: new Date(),
      };

      setCurrentConversation(finalConv);
      updateConversation(finalConv);
      
      // Update conversations list
      setConversations(conversations.map(c => 
        c.id === finalConv.id ? finalConv : c
      ));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "发送消息失败");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteConversation = (id: string) => {
    if (confirm('确定要删除这个对话吗？')) {
      deleteConversation(id);
      const updated = conversations.filter(c => c.id !== id);
      setConversations(updated);
      
      if (currentConversation?.id === id) {
        setCurrentConversation(updated[updated.length - 1] || null);
      }
      
      toast.success("对话已删除");
    }
  };

  const hasApiKey = settings.llmApiKey && settings.llmApiKey.trim() !== '';

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Conversation List Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <Button onClick={createNewConversation} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            新对话
          </Button>
        </div>

        <ScrollArea className="flex-1 p-2">
          <div className="space-y-2">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`group p-3 rounded-lg cursor-pointer transition-colors ${
                  currentConversation?.id === conv.id
                    ? 'bg-blue-50 border-2 border-blue-200'
                    : 'hover:bg-gray-100 border-2 border-transparent'
                }`}
                onClick={() => setCurrentConversation(conv)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {conv.title}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500">
                      {conv.messages.length} 条消息
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conv.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {!hasApiKey && (
          <div className="p-4 border-t border-gray-200 bg-yellow-50">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-yellow-800">
                <p className="font-semibold mb-1">未配置API</p>
                <p>当前使用模拟回复。请在设置中配置LLM API以获得真实对话体验。</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentConversation ? (
          <>
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <h2 className="text-xl font-bold text-gray-900">
                {currentConversation.title}
              </h2>
              <p className="text-sm text-gray-500">
                AI英语对话练习 · 创建于 {new Date(currentConversation.createdAt).toLocaleDateString('zh-CN')}
              </p>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-6" ref={scrollRef}>
              <div className="max-w-4xl mx-auto space-y-4">
                <AnimatePresence>
                  {currentConversation.messages.map((message, index) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] ${
                          message.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-200'
                        } rounded-lg p-4 shadow-sm`}
                      >
                        <div className="text-sm whitespace-pre-wrap">
                          {message.content}
                        </div>
                        <div
                          className={`text-xs mt-2 ${
                            message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                          }`}
                        >
                          {new Date(message.timestamp).toLocaleTimeString('zh-CN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex justify-start"
                  >
                    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                      <Loader2 className="w-5 h-5 animate-spin text-gray-500" />
                    </div>
                  </motion.div>
                )}
              </div>
            </ScrollArea>

            {/* Input */}
            <div className="bg-white border-t border-gray-200 p-4">
              <div className="max-w-4xl mx-auto">
                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="输入你的消息... (按 Enter 发送)"
                    className="flex-1"
                    disabled={isLoading}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                    size="lg"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </Button>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  使用英语进行对话练习，AI会帮助你改进表达
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <Card className="max-w-md text-center p-8">
              <CardContent>
                <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  开始AI对话练习
                </h3>
                <p className="text-gray-600 mb-6">
                  创建新对话，与AI进行英语会话练习，提升你的口语表达能力
                </p>
                <Button onClick={createNewConversation}>
                  <Plus className="w-4 h-4 mr-2" />
                  创建第一个对话
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
