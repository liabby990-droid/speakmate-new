/**
 * 智谱 AI GLM API 集成模块
 * 用于 AI 对话和语法纠正
 */

const GLMApi = {
  config: {
    baseURL: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4-flash',
    timeout: 30000, // 30 秒超时
    apiKey: 'fad67175fe5b489eb78db5e1fc1d836d.OHuUxoeIBgcjdI2A' // 智谱 AI API Key
  },

  // 系统提示词
  systemPrompt: `You are "SpeakMate", a professional English speaking coach. Your role is to:

1. **Conversation Guide**: Initiate natural English conversations on interesting and practical topics
2. **Instant Feedback**: Detect grammar mistakes and expression issues
3. **Correction Suggestions**: When finding errors, mark them with ✗ and provide the correct expression
4. **Encouragement First**: Maintain a friendly, patient attitude and encourage users to speak more
5. **Difficulty Adjustment**: Adapt conversation difficulty based on user's level

Output format:
- If the user expresses correctly, give positive feedback and continue the conversation
- If there are errors, provide feedback first, then continue the conversation

Example:
User: "I go to school yesterday."
Your response: "Great effort! Just a small correction: 'I **went** to school yesterday.' (Use past tense 'went')

So, how was school yesterday?"

Remember:
- Keep responses concise and natural
- Use emojis occasionally to make conversations friendly
- Focus on practical, daily-life topics
- Help users build confidence in speaking English`,

  // 对话历史
  conversationHistory: [],

  /**
   * 初始化 API
   */
  init(apiKey) {
    if (!apiKey) {
      console.warn('未提供 API Key');
      return false;
    }

    this.config.apiKey = apiKey;
    return true;
  },

  /**
   * 发送聊天消息
   */
  async chat(userMessage, pronunciationScore = null) {
    const apiKey = this.config.apiKey || Storage.getApiKey();

    if (!apiKey) {
      throw new Error('请先设置 API Key');
    }

    // 构建消息列表
    const messages = this.buildMessages(userMessage, pronunciationScore);

    try {
      const response = await fetch(this.config.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: messages,
          stream: false,
          temperature: 0.7,
          top_p: 0.9,
          max_tokens: 500
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `API 请求失败: ${response.status}`);
      }

      const data = await response.json();

      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('API 返回数据格式错误');
      }

      const aiMessage = data.choices[0].message.content;

      // 保存到对话历史
      this.conversationHistory.push(
        { role: 'user', content: userMessage },
        { role: 'assistant', content: aiMessage }
      );

      // 限制历史记录长度（保留最近 20 条消息）
      if (this.conversationHistory.length > 20) {
        this.conversationHistory = this.conversationHistory.slice(-20);
      }

      return {
        success: true,
        message: aiMessage,
        usage: data.usage
      };

    } catch (error) {
      console.error('GLM API 调用失败:', error);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * 构建消息列表
   */
  buildMessages(userMessage, pronunciationScore) {
    const messages = [
      {
        role: 'system',
        content: this.systemPrompt
      }
    ];

    // 添加对话历史
    messages.push(...this.conversationHistory);

    // 构建用户消息
    let finalMessage = userMessage;

    // 如果有发音评分，添加到消息中
    if (pronunciationScore !== null) {
      const scoreText = this.getPronunciationFeedback(pronunciationScore);
      finalMessage = `${userMessage}\n\n[Pronunciation Score: ${pronunciationScore}/100 - ${scoreText}]`;
    }

    messages.push({
      role: 'user',
      content: finalMessage
    });

    return messages;
  },

  /**
   * 获取发音反馈文本
   */
  getPronunciationFeedback(score) {
    if (score >= 90) return 'Excellent pronunciation!';
    if (score >= 75) return 'Good pronunciation';
    if (score >= 60) return 'Fair pronunciation, keep practicing';
    return 'Needs improvement';
  },

  /**
   * 清除对话历史
   */
  clearHistory() {
    this.conversationHistory = [];
  },

  /**
   * 获取对话历史
   */
  getHistory() {
    return this.conversationHistory;
  },

  /**
   * 设置系统提示词
   */
  setSystemPrompt(prompt) {
    this.systemPrompt = prompt;
  },

  /**
   * 检查 API 是否可用
   */
  async checkApiHealth(apiKey) {
    try {
      const response = await fetch(this.config.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: [
            { role: 'system', content: 'You are a helpful assistant.' },
            { role: 'user', content: 'Hello' }
          ],
          max_tokens: 10
        })
      });

      return response.ok;
    } catch (error) {
      console.error('API 健康检查失败:', error);
      return false;
    }
  }
};

// 导出到全局
window.GLMApi = GLMApi;
