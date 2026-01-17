/**
 * 文字转语音 (TTS) 模块
 * 使用浏览器原生 Web Speech API
 */

const TTS = {
  synth: null,
  voices: [],
  isSpeaking: false,

  /**
   * 初始化 TTS
   */
  init() {
    if (!('speechSynthesis' in window)) {
      console.warn('浏览器不支持语音合成');
      return false;
    }

    this.synth = window.speechSynthesis;

    // 加载可用语音列表
    this.loadVoices();

    // 某些浏览器需要事件触发才能加载语音
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = () => this.loadVoices();
    }

    return true;
  },

  /**
   * 加载可用语音列表
   */
  loadVoices() {
    this.voices = this.synth.getVoices();
    console.log('可用语音数量:', this.voices.length);
  },

  /**
   * 获取英语语音
   */
  getEnglishVoice() {
    // 优先选择英语语音
    const englishVoices = this.voices.filter(voice =>
      voice.lang.startsWith('en')
    );

    if (englishVoices.length === 0) {
      return null;
    }

    // 优先选择美式英语
    const usVoice = englishVoices.find(voice =>
      voice.lang === 'en-US'
    );

    // 其次选择英式英语
    const ukVoice = englishVoices.find(voice =>
      voice.lang === 'en-GB'
    );

    return usVoice || ukVoice || englishVoices[0];
  },

  /**
   * 朗读文本
   */
  speak(text, options = {}) {
    if (!this.synth) {
      console.warn('TTS 未初始化');
      return false;
    }

    // 如果正在说话，先停止
    if (this.isSpeaking) {
      this.stop();
    }

    // 创建语音实例
    const utterance = new SpeechSynthesisUtterance(text);

    // 设置语音
    const voice = this.getEnglishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = 'en-US';
    }

    // 设置参数
    utterance.rate = options.rate || 1.0;      // 语速 (0.1 - 10)
    utterance.pitch = options.pitch || 1.0;    // 音调 (0 - 2)
    utterance.volume = options.volume || 1.0;  // 音量 (0 - 1)

    // 事件监听
    utterance.onstart = () => {
      this.isSpeaking = true;
      if (options.onStart) {
        options.onStart();
      }
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      if (options.onEnd) {
        options.onEnd();
      }
    };

    utterance.onerror = (event) => {
      this.isSpeaking = false;
      console.error('TTS 错误:', event.error);
      if (options.onError) {
        options.onError(event);
      }
    };

    // 开始朗读
    this.synth.speak(utterance);

    return utterance;
  },

  /**
   * 停止朗读
   */
  stop() {
    if (this.synth && this.isSpeaking) {
      this.synth.cancel();
      this.isSpeaking = false;
    }
  },

  /**
   * 暂停朗读
   */
  pause() {
    if (this.synth && this.isSpeaking) {
      this.synth.pause();
    }
  },

  /**
   * 恢复朗读
   */
  resume() {
    if (this.synth) {
      this.synth.resume();
    }
  },

  /**
   * 检查是否正在朗读
   */
  isActive() {
    return this.isSpeaking;
  },

  /**
   * 检查浏览器支持
   */
  isSupported() {
    return 'speechSynthesis' in window;
  }
};

// 导出到全局
window.TTS = TTS;
