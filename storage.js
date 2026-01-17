/**
 * localStorage 数据存储模块
 * 用于保存对话历史、学习统计数据和用户设置
 */

const Storage = {
  // 存储键名
  KEYS: {
    API_KEY: 'speakmate_api_key',
    CONVERSATIONS: 'speakmate_conversations',
    STATS: 'speakmate_stats',
    SETTINGS: 'speakmate_settings'
  },

  /**
   * 保存 API Key
   */
  saveApiKey(apiKey) {
    try {
      localStorage.setItem(this.KEYS.API_KEY, apiKey);
      return true;
    } catch (error) {
      console.error('保存 API Key 失败:', error);
      return false;
    }
  },

  /**
   * 获取 API Key
   */
  getApiKey() {
    try {
      return localStorage.getItem(this.KEYS.API_KEY) || '';
    } catch (error) {
      console.error('获取 API Key 失败:', error);
      return '';
    }
  },

  /**
   * 清除 API Key
   */
  clearApiKey() {
    try {
      localStorage.removeItem(this.KEYS.API_KEY);
      return true;
    } catch (error) {
      console.error('清除 API Key 失败:', error);
      return false;
    }
  },

  /**
   * 保存对话消息
   */
  saveConversation(message) {
    try {
      const conversations = this.getConversations();
      conversations.push({
        ...message,
        timestamp: Date.now()
      });
      localStorage.setItem(this.KEYS.CONVERSATIONS, JSON.stringify(conversations));

      // 更新统计数据
      this.updateStats(message);

      return true;
    } catch (error) {
      console.error('保存对话失败:', error);
      return false;
    }
  },

  /**
   * 获取所有对话
   */
  getConversations() {
    try {
      const data = localStorage.getItem(this.KEYS.CONVERSATIONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('获取对话失败:', error);
      return [];
    }
  },

  /**
   * 清除对话历史
   */
  clearConversations() {
    try {
      localStorage.removeItem(this.KEYS.CONVERSATIONS);
      return true;
    } catch (error) {
      console.error('清除对话历史失败:', error);
      return false;
    }
  },

  /**
   * 获取统计数据
   */
  getStats() {
    try {
      const data = localStorage.getItem(this.KEYS.STATS);
      if (data) {
        return JSON.parse(data);
      }
    } catch (error) {
      console.error('获取统计数据失败:', error);
    }

    // 返回默认统计数据
    return {
      conversationCount: 0,
      practiceMinutes: 0,
      streak: 0,
      lastPracticeDate: null,
      pronunciationScores: [],
      startDate: Date.now()
    };
  },

  /**
   * 保存统计数据
   */
  saveStats(stats) {
    try {
      localStorage.setItem(this.KEYS.STATS, JSON.stringify(stats));
      return true;
    } catch (error) {
      console.error('保存统计数据失败:', error);
      return false;
    }
  },

  /**
   * 更新统计数据
   */
  updateStats(message) {
    const stats = this.getStats();

    // 更新对话次数
    if (message.role === 'user') {
      stats.conversationCount++;

      // 如果有发音评分，记录下来
      if (message.pronunciationScore !== undefined) {
        stats.pronunciationScores.push(message.pronunciationScore);
        // 只保留最近 100 次评分
        if (stats.pronunciationScores.length > 100) {
          stats.pronunciationScores.shift();
        }
      }
    }

    // 更新连续学习天数
    const today = new Date().toDateString();
    if (stats.lastPracticeDate) {
      const lastDate = new Date(stats.lastPracticeDate);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      if (lastDate.toDateString() === yesterday.toDateString()) {
        // 连续学习
        stats.streak++;
      } else if (lastDate.toDateString() !== today) {
        // 中断了，重新开始
        stats.streak = 1;
      }
    } else {
      stats.streak = 1;
    }
    stats.lastPracticeDate = today;

    this.saveStats(stats);
    return stats;
  },

  /**
   * 更新练习时长（分钟）
   */
  updatePracticeTime(minutes) {
    const stats = this.getStats();
    stats.practiceMinutes += minutes;
    this.saveStats(stats);
    return stats;
  },

  /**
   * 获取平均发音评分
   */
  getAveragePronunciationScore() {
    const stats = this.getStats();
    const scores = stats.pronunciationScores;

    if (scores.length === 0) {
      return null;
    }

    const sum = scores.reduce((acc, score) => acc + score, 0);
    return Math.round(sum / scores.length);
  },

  /**
   * 导出所有数据
   */
  exportData() {
    try {
      const data = {
        conversations: this.getConversations(),
        stats: this.getStats(),
        exportDate: new Date().toISOString()
      };
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('导出数据失败:', error);
      return null;
    }
  },

  /**
   * 导入数据
   */
  importData(jsonData) {
    try {
      const data = JSON.parse(jsonData);

      if (data.conversations) {
        localStorage.setItem(this.KEYS.CONVERSATIONS, JSON.stringify(data.conversations));
      }

      if (data.stats) {
        localStorage.setItem(this.KEYS.STATS, JSON.stringify(data.stats));
      }

      return true;
    } catch (error) {
      console.error('导入数据失败:', error);
      return false;
    }
  },

  /**
   * 清除所有数据
   */
  clearAll() {
    try {
      Object.values(this.KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      return true;
    } catch (error) {
      console.error('清除所有数据失败:', error);
      return false;
    }
  },

  /**
   * 格式化时间显示
   */
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    // 小于 1 分钟
    if (diff < 60000) {
      return '刚刚';
    }

    // 小于 1 小时
    if (diff < 3600000) {
      const minutes = Math.floor(diff / 60000);
      return `${minutes}分钟前`;
    }

    // 今天
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }

    // 昨天
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return '昨天 ' + date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    }

    // 更早
    return date.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' }) + ' ' +
           date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  },

  /**
   * 格式化练习时长
   */
  formatPracticeMinutes(minutes) {
    if (minutes < 60) {
      return `${minutes}分钟`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
  }
};

// 导出到全局
window.Storage = Storage;
