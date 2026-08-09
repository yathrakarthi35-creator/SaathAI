// ============================================
//  SaathAI — Voice Recognition & Synthesis
//  Web Speech API (browser-native, free)
// ============================================

let recognition = null;
let isRecording = false;
let currentTranscript = '';

// ── Check browser support ─────────────────
function isSpeechSupported() {
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

// ── Start voice recognition ───────────────
function startVoiceRecognition(language, onResult, onEnd) {
  if (!isSpeechSupported()) {
    console.warn('Speech recognition not supported in this browser');
    return false;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();

  recognition.lang = language || 'ta-IN';
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let interim = '';
    let final = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        final += transcript + ' ';
      } else {
        interim += transcript;
      }
    }

    currentTranscript += final;
    const display = currentTranscript + interim;
    if (onResult) onResult(display, !!final);
  };

  recognition.onend = () => {
    isRecording = false;
    if (onEnd) onEnd(currentTranscript);
  };

  recognition.onerror = (event) => {
    console.error('Speech error:', event.error);
    isRecording = false;
    if (event.error === 'not-allowed') {
      alert('Microphone access denied. Please use the text box below.');
    }
    if (onEnd) onEnd(currentTranscript);
  };

  recognition.start();
  isRecording = true;
  currentTranscript = '';
  return true;
}

// ── Stop voice recognition ────────────────
function stopVoiceRecognition() {
  if (recognition && isRecording) {
    recognition.stop();
    isRecording = false;
  }
  return currentTranscript;
}

// ── Text-to-Speech (speak text aloud) ────
function speak(text, lang = 'ta-IN') {
  if (!('speechSynthesis' in window)) return;

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.85;   // Slightly slower for clarity
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  window.speechSynthesis.speak(utterance);
}

// ── Stop speech ───────────────────────────
function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// ── Toggle recording (for mic button) ────
function toggleVoiceRecording() {
  if (isRecording) {
    stopAndAnalyze();
  } else {
    // This is called from app.js context
    if (window.currentLanguage) {
      restartRecording(window.currentLanguage);
    }
  }
}

// ── Restart recording ─────────────────────
function restartRecording(language) {
  const transcriptEl = document.getElementById('transcript-text');
  const micIcon = document.getElementById('mic-icon');

  startVoiceRecognition(
    language,
    (text, isFinal) => {
      if (transcriptEl) {
        transcriptEl.textContent = text || '...';
        transcriptEl.style.color = isFinal ? '#1C1917' : '#A8A29E';
      }
    },
    null
  );

  if (micIcon) micIcon.textContent = '⏹️';
}
