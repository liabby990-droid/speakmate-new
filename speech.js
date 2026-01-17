/**
 * Web Speech API 语音识别模块
 * 用于语音转文字和发音评估
 */

const SpeechRecognizer = {
  recognition: null,
  isRecording: false,
  callbacks: {
    onResult: null,
    onError: null,
    onStart: null,
    onEnd: null
  },

  /**
   * 初始化语音识别
   */
  init() {
    // 检查浏览器支持
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.error('浏览器不支持 Web Speech API');
      return false;
    }

    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'en-US'; // 设置为英语
    this.recognition.continuous = false; // 不连续识别
    this.recognition.interimResults = true; // 返回临时结果

    // 绑定事件
    this.recognition.onstart = () => {
      this.isRecording = true;
      if (this.callbacks.onStart) {
        this.callbacks.onStart();
      }
    };

    this.recognition.onresult = (event) => {
      const result = event.results[0];
      const transcript = result[0].transcript;
      const confidence = result[0].confidence;
      const isFinal = result.isFinal;

      if (this.callbacks.onResult) {
        this.callbacks.onResult({
          transcript,
          confidence,
          isFinal
        });
      }
    };

    this.recognition.onerror = (event) => {
      console.error('语音识别错误:', event.error);

      if (this.callbacks.onError) {
        this.callbacks.onError({
          error: event.error,
          message: this.getErrorMessage(event.error)
        });
      }
    };

    this.recognition.onend = () => {
      this.isRecording = false;
      if (this.callbacks.onEnd) {
        this.callbacks.onEnd();
      }
    };

    return true;
  },

  /**
   * 开始录音
   */
  start() {
    if (!this.recognition) {
      const initialized = this.init();
      if (!initialized) {
        throw new Error('语音识别初始化失败');
      }
    }

    if (this.isRecording) {
      this.stop();
    }

    try {
      this.recognition.start();
      return true;
    } catch (error) {
      console.error('开始录音失败:', error);
      return false;
    }
  },

  /**
   * 停止录音
   */
  stop() {
    if (this.recognition && this.isRecording) {
      try {
        this.recognition.stop();
        return true;
      } catch (error) {
        console.error('停止录音失败:', error);
        return false;
      }
    }
    return false;
  },

  /**
   * 设置回调函数
   */
  on(event, callback) {
    switch (event) {
      case 'result':
        this.callbacks.onResult = callback;
        break;
      case 'error':
        this.callbacks.onError = callback;
        break;
      case 'start':
        this.callbacks.onStart = callback;
        break;
      case 'end':
        this.callbacks.onEnd = callback;
        break;
    }
  },

  /**
   * 获取错误消息
   */
  getErrorMessage(error) {
    const errorMessages = {
      'no-speech': '没有检测到语音，请重试',
      'audio-capture': '无法访问麦克风，请检查权限设置',
      'not-allowed': '麦克风权限被拒绝，请在浏览器设置中允许访问',
      'network': '网络错误，请检查网络连接',
      'aborted': '录音被中断'
    };

    return errorMessages[error] || '未知错误';
  },

  /**
   * 检查浏览器支持
   */
  isSupported() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  },

  /**
   * 获取发音评分（基于置信度）
   */
  getScore(confidence) {
    // confidence 范围是 0-1，转换为 0-100
    const score = Math.round(confidence * 100);
    return {
      score,
      level: this.getScoreLevel(score)
    };
  },

  /**
   * 获取评分等级
   */
  getScoreLevel(score) {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 60) return 'fair';
    return 'poor';
  },

  /**
   * 获取评分等级的中文描述
   */
  getScoreLevelText(level) {
    const levelTexts = {
      'excellent': '优秀',
      'good': '良好',
      'fair': '一般',
      'poor': '需要改进'
    };
    return levelTexts[level] || '未知';
  },

  /**
   * 获取改进建议
   */
  getImprovementSuggestion(score) {
    if (score >= 90) {
      return '发音非常清晰！继续保持！';
    } else if (score >= 75) {
      return '发音不错，还可以更清晰一些';
    } else if (score >= 60) {
      return '建议放慢语速，清晰地发音每个单词';
    } else {
      return '建议多听标准发音，模仿语调和节奏';
    }
  }
};

// 导出到全局
window.SpeechRecognizer = SpeechRecognizer;
