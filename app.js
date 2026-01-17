/**
 * 主应用控制器
 * 协调各个模块，处理业务逻辑
 */

const App = {
  isProcessing: false,
  currentPronunciationScore: null,
  sessionStartTime: Date.now(),
  ttsEnabled: true, // TTS 默认开启

  /**
   * 初始化应用
   */
  init() {
    console.log('SpeakMate 正在初始化...');

    // 初始化 TTS
    if (TTS.isSupported()) {
      TTS.init();
      console.log('TTS 初始化成功');
    } else {
      console.warn('浏览器不支持 TTS');
    }

    // 初始化 UI
    UI.init();

    // 绑定 TTS 开关事件
    const ttsCheckbox = document.getElementById('ttsEnabled');
    if (ttsCheckbox) {
      ttsCheckbox.addEventListener('change', (e) => {
        this.ttsEnabled = e.target.checked;
        if (!this.ttsEnabled) {
          TTS.stop();
        }
      });
    }

    // 检查语音识别支持
    if (!SpeechRecognizer.isSupported()) {
      UI.showToast('您的浏览器不支持语音识别，请使用 Chrome 或 Edge', 'error');
    } else {
      // 初始化语音识别
      SpeechRecognizer.init();

      // 设置语音识别回调
      SpeechRecognizer.on('start', () => {
        UI.setVoiceButtonRecording(true);
      });

      SpeechRecognizer.on('result', (result) => {
        if (result.isFinal) {
          // 获取发音评分
          const scoreData = SpeechRecognizer.getScore(result.confidence);
          this.currentPronunciationScore = scoreData.score;

          // 显示评分
          UI.showPronunciationScore(scoreData.score);

          // 发送消息
          this.sendMessage(result.transcript, {
            pronunciationScore: scoreData.score,
            pronunciationLevel: scoreData.level
          });
        }
      });

      SpeechRecognizer.on('error', (error) => {
        UI.showToast(error.message, 'error');
        UI.setVoiceButtonRecording(false);
      });

      SpeechRecognizer.on('end', () => {
        UI.setVoiceButtonRecording(false);
      });
    }

    // 检查 API Key
    const apiKey = Storage.getApiKey();
    if (apiKey) {
      GLMApi.init(apiKey);
    } else {
      // 如果没有 API Key，显示设置面板
      setTimeout(() => UI.showSettings(), 1000);
    }

    // 记录会话开始时间
    this.sessionStartTime = Date.now();

    // 定期更新练习时长
    setInterval(() => {
      const minutes = Math.floor((Date.now() - this.sessionStartTime) / 60000);
      if (minutes > 0) {
        Storage.updatePracticeTime(minutes);
        UI.updateStats();
      }
    }, 60000); // 每分钟更新一次

    console.log('SpeakMate 初始化完成');
  },

  /**
   * 开始语音输入
   */
  startVoiceInput() {
    if (this.isProcessing) {
      UI.showToast('正在处理中，请稍候', 'info');
      return;
    }

    try {
      SpeechRecognizer.start();
    } catch (error) {
      console.error('开始语音输入失败:', error);
      UI.showToast('无法启动语音识别', 'error');
    }
  },

  /**
   * 停止语音输入
   */
  stopVoiceInput() {
    if (SpeechRecognizer.isRecording) {
      SpeechRecognizer.stop();
    }
  },

  /**
   * 发送文字消息
   */
  sendTextMessage() {
    const text = UI.getInputText();

    if (!text) {
      UI.showToast('请输入消息', 'info');
      return;
    }

    if (this.isProcessing) {
      UI.showToast('正在处理中，请稍候', 'info');
      return;
    }

    UI.clearInput();
    this.sendMessage(text);
  },

  /**
   * 发送消息（统一入口）
   */
  async sendMessage(text, options = {}) {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    UI.setSendButtonEnabled(false);
    UI.showLoading(true);

    try {
      // 显示用户消息
      UI.addMessage('user', text, options);

      // 保存到存储
      Storage.saveConversation({
        role: 'user',
        content: text,
        ...options
      });

      // 调用 AI API
      const response = await GLMApi.chat(text, this.currentPronunciationScore);

      if (response.success) {
        // 显示 AI 回复
        UI.addMessage('ai', response.message);

        // 如果启用了 TTS，朗读 AI 回复
        if (this.ttsEnabled && TTS.isSupported()) {
          // 提取纯文本（去除 Markdown 格式）
          const plainText = response.message
            .replace(/\*\*(.+?)\*\*/g, '$1')
            .replace(/\*(.+?)\*/g, '$1')
            .replace(/`(.+?)`/g, '$1')
            .replace(/\n/g, ' ')
            .replace(/\[.+?\]\(.+?\)/g, '')
            .trim();

          TTS.speak(plainText, {
            rate: 1.0,
            pitch: 1.0,
            volume: 1.0
          });
        }

        // 保存到存储
        Storage.saveConversation({
          role: 'ai',
          content: response.message
        });

        // 更新统计数据
        UI.updateStats();

        // 清空当前发音评分
        this.currentPronunciationScore = null;
      } else {
        throw new Error(response.error);
      }

    } catch (error) {
      console.error('发送消息失败:', error);
      UI.showToast(error.message || '发送失败，请重试', 'error');

      // 显示错误消息
      UI.addMessage('ai', `⚠️ 抱歉，出现了错误：${error.message}\n\n请检查：\n1. API Key 是否正确\n2. 网络连接是否正常`);
    } finally {
      this.isProcessing = false;
      UI.setSendButtonEnabled(true);
      UI.showLoading(false);
    }
  },

  /**
   * 保存 API Key
   */
  async saveApiKey() {
    const apiKey = UI.elements.apiKeyInput.value.trim();

    if (!apiKey) {
      UI.showToast('请输入 API Key', 'error');
      return;
    }

    // 检查 API Key 是否有效
    UI.showLoading(true);
    const isValid = await GLMApi.checkApiHealth(apiKey);
    UI.showLoading(false);

    if (isValid) {
      Storage.saveApiKey(apiKey);
      GLMApi.init(apiKey);
      UI.showToast('API Key 保存成功！', 'success');
      UI.hideSettings();
    } else {
      UI.showToast('API Key 无效，请检查', 'error');
    }
  },

  /**
   * 清除历史记录
   */
  clearHistory() {
    if (confirm('确定要清除所有对话历史吗？此操作不可恢复。')) {
      Storage.clearConversations();
      GLMApi.clearHistory();

      // 清空界面上的消息（保留欢迎消息）
      const messages = document.getElementById('messages');
      const welcomeMessage = messages.querySelector('.ai-message');
      messages.innerHTML = '';
      if (welcomeMessage) {
        messages.appendChild(welcomeMessage);
      }

      UI.updateStats();
      UI.showToast('历史记录已清除', 'success');
      UI.hideSettings();
    }
  },

  /**
   * 导出数据
   */
  exportData() {
    const data = Storage.exportData();

    if (!data) {
      UI.showToast('导出失败', 'error');
      return;
    }

    // 创建下载链接
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `speakmate-data-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    UI.showToast('数据导出成功', 'success');
  }
};

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

// 导出到全局
window.App = App;
