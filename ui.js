/**
 * UI 交互逻辑模块
 * 处理用户界面事件和更新
 */

const UI = {
  elements: {},

  /**
   * 初始化 UI
   */
  init() {
    // 获取 DOM 元素
    this.elements = {
      messages: document.getElementById('messages'),
      voiceBtn: document.getElementById('voiceBtn'),
      textInput: document.getElementById('textInput'),
      sendBtn: document.getElementById('sendBtn'),
      loadingIndicator: document.getElementById('loadingIndicator'),
      settingsPanel: document.getElementById('settingsPanel'),
      settingsBtn: document.getElementById('settingsBtn'),
      closeSettings: document.getElementById('closeSettings'),
      apiKeyInput: document.getElementById('apiKeyInput'),
      saveApiKey: document.getElementById('saveApiKey'),
      clearHistory: document.getElementById('clearHistory'),
      exportData: document.getElementById('exportData'),
      pronunciationScore: document.getElementById('pronunciationScore'),
      scoreFill: document.getElementById('scoreFill'),
      scoreValue: document.getElementById('scoreValue'),
      // 统计元素
      conversationCount: document.getElementById('conversationCount'),
      practiceTime: document.getElementById('practiceTime'),
      streak: document.getElementById('streak'),
      avgScore: document.getElementById('avgScore')
    };

    // 绑定事件
    this.bindEvents();

    // 加载保存的数据
    this.loadSavedData();
  },

  /**
   * 绑定事件监听器
   */
  bindEvents() {
    const { voiceBtn, textInput, sendBtn, settingsBtn, closeSettings,
            saveApiKey, clearHistory, exportData } = this.elements;

    // 语音按钮事件
    if (voiceBtn) {
      // 鼠标事件（桌面端）
      voiceBtn.addEventListener('mousedown', () => App.startVoiceInput());
      voiceBtn.addEventListener('mouseup', () => App.stopVoiceInput());
      voiceBtn.addEventListener('mouseleave', () => App.stopVoiceInput());

      // 触摸事件（移动端）
      voiceBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        App.startVoiceInput();
      });
      voiceBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        App.stopVoiceInput();
      });
    }

    // 文字输入事件
    if (textInput) {
      textInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          App.sendTextMessage();
        }
      });
    }

    // 发送按钮事件
    if (sendBtn) {
      sendBtn.addEventListener('click', () => App.sendTextMessage());
    }

    // 设置按钮事件
    if (settingsBtn) {
      settingsBtn.addEventListener('click', () => this.showSettings());
    }

    if (closeSettings) {
      closeSettings.addEventListener('click', () => this.hideSettings());
    }

    // 保存 API Key
    if (saveApiKey) {
      saveApiKey.addEventListener('click', () => App.saveApiKey());
    }

    // 清除历史记录
    if (clearHistory) {
      clearHistory.addEventListener('click', () => App.clearHistory());
    }

    // 导出数据
    if (exportData) {
      exportData.addEventListener('click', () => App.exportData());
    }
  },

  /**
   * 添加消息到对话区域
   */
  addMessage(role, text, options = {}) {
    const { messages } = this.elements;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}-message`;

    // 头像
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = role === 'ai' ? '🤖' : '👤';

    // 内容
    const content = document.createElement('div');
    content.className = 'message-content';

    // 文本
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    textDiv.innerHTML = this.formatMessage(text);

    // 时间
    const timeDiv = document.createElement('div');
    timeDiv.className = 'message-time';
    timeDiv.textContent = Storage.formatTime(Date.now());

    content.appendChild(textDiv);
    content.appendChild(timeDiv);

    // 如果有发音评分
    if (options.pronunciationScore !== undefined) {
      const scoreTag = document.createElement('div');
      scoreTag.className = `pronunciation-tag score-${options.pronunciationLevel}`;
      scoreTag.innerHTML = `🎯 发音: ${options.pronunciationScore}/100`;
      content.appendChild(scoreTag);
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);

    messages.appendChild(messageDiv);

    // 滚动到底部
    this.scrollToBottom();

    return messageDiv;
  },

  /**
   * 格式化消息文本（支持简单的 Markdown）
   */
  formatMessage(text) {
    // 粗体 **text**
    text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    // 斜体 *text*
    text = text.replace(/\*(.+?)\*/g, '<em>$1</em>');

    // 代码 `text`
    text = text.replace(/`(.+?)`/g, '<code>$1</code>');

    // 换行
    text = text.replace(/\n/g, '<br>');

    return text;
  },

  /**
   * 显示/隐藏加载指示器
   */
  showLoading(show) {
    const { loadingIndicator } = this.elements;
    if (loadingIndicator) {
      if (show) {
        loadingIndicator.classList.remove('hidden');
      } else {
        loadingIndicator.classList.add('hidden');
      }
    }
  },

  /**
   * 显示/隐藏设置面板
   */
  showSettings() {
    const { settingsPanel, apiKeyInput } = this.elements;
    if (settingsPanel) {
      settingsPanel.classList.remove('hidden');
      // 加载已保存的 API Key
      if (apiKeyInput) {
        apiKeyInput.value = Storage.getApiKey();
      }
    }
  },

  hideSettings() {
    const { settingsPanel } = this.elements;
    if (settingsPanel) {
      settingsPanel.classList.add('hidden');
    }
  },

  /**
   * 显示发音评分
   */
  showPronunciationScore(score) {
    const { pronunciationScore, scoreFill, scoreValue } = this.elements;

    if (pronunciationScore && scoreFill && scoreValue) {
      pronunciationScore.classList.remove('hidden');

      // 更新分数
      scoreValue.textContent = score;

      // 更新进度条
      scoreFill.style.width = `${score}%`;

      // 根据分数改变颜色
      scoreFill.className = 'score-fill';
      if (score >= 90) {
        scoreFill.style.background = 'linear-gradient(90deg, #4CAF50 0%, #8BC34A 100%)';
      } else if (score >= 75) {
        scoreFill.style.background = 'linear-gradient(90deg, #8BC34A 0%, #CDDC39 100%)';
      } else if (score >= 60) {
        scoreFill.style.background = 'linear-gradient(90deg, #FF9800 0%, #FFC107 100%)';
      } else {
        scoreFill.style.background = 'linear-gradient(90deg, #F44336 0%, #FF5722 100%)';
      }

      // 3 秒后自动隐藏
      setTimeout(() => {
        pronunciationScore.classList.add('hidden');
      }, 3000);
    }
  },

  /**
   * 更新统计数据
   */
  updateStats() {
    const { conversationCount, practiceTime, streak, avgScore } = this.elements;
    const stats = Storage.getStats();

    if (conversationCount) {
      conversationCount.textContent = stats.conversationCount;
    }

    if (practiceTime) {
      practiceTime.textContent = Storage.formatPracticeMinutes(stats.practiceMinutes);
    }

    if (streak) {
      streak.textContent = `${stats.streak}天`;
    }

    if (avgScore) {
      const avg = Storage.getAveragePronunciationScore();
      avgScore.textContent = avg !== null ? avg : '-';
    }
  },

  /**
   * 滚动到底部
   */
  scrollToBottom() {
    const { messages } = this.elements;
    if (messages) {
      messages.scrollTop = messages.scrollHeight;
    }
  },

  /**
   * 显示提示消息
   */
  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      padding: 12px 24px;
      background: ${type === 'error' ? '#F44336' : type === 'success' ? '#4CAF50' : '#2196F3'};
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      animation: slideDown 0.3s ease;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'slideUp 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  },

  /**
   * 加载保存的数据
   */
  loadSavedData() {
    // 加载对话历史
    const conversations = Storage.getConversations();

    // 只显示最近的对话（最多 50 条）
    const recentConversations = conversations.slice(-50);

    recentConversations.forEach(conv => {
      this.addMessage(conv.role, conv.content, {
        pronunciationScore: conv.pronunciationScore,
        pronunciationLevel: conv.pronunciationLevel
      });
    });

    // 更新统计数据
    this.updateStats();
  },

  /**
   * 清空输入框
   */
  clearInput() {
    const { textInput } = this.elements;
    if (textInput) {
      textInput.value = '';
    }
  },

  /**
   * 获取输入框内容
   */
  getInputText() {
    const { textInput } = this.elements;
    return textInput ? textInput.value.trim() : '';
  },

  /**
   * 启用/禁用发送按钮
   */
  setSendButtonEnabled(enabled) {
    const { sendBtn } = this.elements;
    if (sendBtn) {
      sendBtn.disabled = !enabled;
    }
  },

  /**
   * 设置语音按钮状态
   */
  setVoiceButtonRecording(recording) {
    const { voiceBtn } = this.elements;
    if (voiceBtn) {
      if (recording) {
        voiceBtn.classList.add('recording');
        voiceBtn.querySelector('.voice-text').textContent = '松开结束';
      } else {
        voiceBtn.classList.remove('recording');
        voiceBtn.querySelector('.voice-text').textContent = '按住说话';
      }
    }
  }
};

// 导出到全局
window.UI = UI;
