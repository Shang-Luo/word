import { getSettings } from './storage';
import { ChatMessage } from '../types';

export async function sendChatMessage(messages: ChatMessage[]): Promise<string> {
  const settings = getSettings();
  
  if (!settings.llmApiKey) {
    throw new Error('请先在设置中配置LLM API密钥');
  }

  const apiUrl = settings.llmApiUrl || 'https://api.openai.com/v1/chat/completions';
  const model = settings.llmModel || 'gpt-3.5-turbo';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${settings.llmApiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || '抱歉，没有收到有效的回复';
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('发送消息失败，请检查网络连接和API配置');
  }
}

export function getMockResponse(userMessage: string): string {
  // Mock response when API is not configured
  const responses = [
    "Hello! I'm here to help you practice English. What would you like to talk about?",
    "That's interesting! Could you tell me more?",
    "Great! Let's continue our conversation in English.",
    "I understand. Would you like to practice some vocabulary?",
    "Excellent! Your English is improving!",
  ];
  
  return responses[Math.floor(Math.random() * responses.length)];
}
