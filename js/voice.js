// ============================================
//  SaathAI — Voice Recognition & Synthesis Engine
//  Bulletproof Web Speech API (All Browsers & Dialects)
// ============================================

let recognition = null;
let isRecording = false;
let shouldKeepListening = false;
let currentTranscript = '';
let globalOnResultCallback = null;
let globalOnEndCallback = null;
let currentLanguage = 'ta-IN';

// ── Check Browser Speech Support ───────────────
function isSpeechSupported() {
  return 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
}

// ── Start Voice Recognition Engine ───────────────
function startVoiceRecognition(language, onResult, onEnd) {
  if (!isSpeechSupported()) {
    console.warn('SaathAI: Speech recognition not supported in this browser environment.');
    alert('Browser speech recognition is not available. Please type your story in the text box below.');
    return false;
  }

  // Safely stop any previous active instance
  stopVoiceRecognition(false);

  currentLanguage = language || 'ta-IN';
  globalOnResultCallback = onResult;
  globalOnEndCallback = onEnd;
  shouldKeepListening = true;
  currentTranscript = '';

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

  try {
    recognition = new SpeechRecognition();
    recognition.lang = currentLanguage;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = '';
      let newFinal = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptSegment = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          newFinal += transcriptSegment + ' ';
        } else {
          interim += transcriptSegment;
        }
      }

      if (newFinal) {
        currentTranscript += newFinal;
      }

      const displayTranscript = (currentTranscript + ' ' + interim).trim();

      if (globalOnResultCallback) {
        globalOnResultCallback(displayTranscript, !!newFinal);
      }
    };

    recognition.onend = () => {
      console.log('SaathAI Voice Engine: Speech recognition ended.');
      
      // Auto-restart if user has not clicked stop and recording is still active
      if (shouldKeepListening && isRecording) {
        console.log('SaathAI Voice Engine: Auto-restarting recognition for continuous intake...');
        try {
          recognition.start();
          return;
        } catch (e) {
          console.warn('SaathAI Voice Engine: Auto-restart failed:', e);
        }
      }

      isRecording = false;
      updateMicUI(false);
      if (globalOnEndCallback) {
        globalOnEndCallback(currentTranscript.trim());
      }
    };

    recognition.onerror = (event) => {
      console.warn('SaathAI Voice Engine Error:', event.error);

      // Handle common non-fatal errors gracefully
      if (event.error === 'no-speech' || event.error === 'network') {
        if (shouldKeepListening && isRecording) {
          console.log('SaathAI Voice Engine: Silence/network pause detected, keeping listener warm...');
          return; // Let onend auto-restart handle it
        }
      }

      if (event.error === 'not-allowed') {
        isRecording = false;
        shouldKeepListening = false;
        updateMicUI(false);
        alert('Microphone access was denied. Please allow microphone permissions in browser settings or type your story below.');
      }
    };

    recognition.start();
    isRecording = true;
    updateMicUI(true);
    return true;

  } catch (err) {
    console.error('SaathAI Voice Engine: Exception starting recognition:', err);
    isRecording = false;
    shouldKeepListening = false;
    updateMicUI(false);
    return false;
  }
}

// ── Stop Voice Recognition Engine ────────────────
function stopVoiceRecognition(triggerCallback = true) {
  shouldKeepListening = false;
  isRecording = false;
  updateMicUI(false);

  if (recognition) {
    try {
      recognition.stop();
    } catch (e) {
      // Ignored if already stopped
    }
  }

  const finalResult = currentTranscript.trim();
  if (triggerCallback && globalOnEndCallback) {
    globalOnEndCallback(finalResult);
  }

  return finalResult;
}

// ── Update Microphone Visual UI ──────────────────
function updateMicUI(active) {
  const micContainer = document.querySelector('.mic-container');
  const micIcon = document.getElementById('mic-icon');

  if (micContainer) {
    if (active) {
      micContainer.classList.add('recording-active');
      micContainer.style.boxShadow = '0 0 45px rgba(239, 68, 68, 0.8)';
    } else {
      micContainer.classList.remove('recording-active');
      micContainer.style.boxShadow = '';
    }
  }

  if (micIcon) {
    micIcon.textContent = active ? '⏹️' : '🎤';
  }
}

// ── Toggle Voice Recording (For Mic Button) ──────
function toggleVoiceRecording() {
  if (isRecording) {
    stopAndAnalyze();
  } else {
    const lang = window.currentLanguage || 'ta-IN';
    restartRecording(lang);
  }
}

// ── Restart Voice Recording ──────────────────────
function restartRecording(language) {
  const transcriptEl = document.getElementById('transcript-text');

  startVoiceRecognition(
    language,
    (text, isFinal) => {
      if (transcriptEl) {
        transcriptEl.innerHTML = text
          ? text
          : 'உங்கள் கதை இங்கே தோன்றும்...<br><small style="opacity:0.6">Your words will appear here...</small>';
        transcriptEl.style.color = isFinal ? '#F8FAFC' : '#94A3B8';
      }
    },
    (finalText) => {
      AppState.userStory = finalText;
    }
  );
}

// ══════════════════════════════════════════
//  TEXT-TO-SPEECH SYNTHESIS ENGINE (TAMIL & ENGLISH)
// ══════════════════════════════════════════

let availableVoices = [];

function loadVoices() {
  if ('speechSynthesis' in window) {
    availableVoices = window.speechSynthesis.getVoices();
  }
}

if ('speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

// Get Best Matched Native Voice for Language
function getBestVoice(lang) {
  if (!availableVoices.length) loadVoices();
  
  const targetLang = (lang || 'ta-IN').toLowerCase();
  
  // 1. Try exact locale match (e.g. ta-IN)
  let best = availableVoices.find(v => v.lang.toLowerCase() === targetLang);
  
  // 2. Try prefix match (e.g. ta)
  if (!best) {
    best = availableVoices.find(v => v.lang.toLowerCase().startsWith('ta'));
  }
  
  // 3. Try name match containing Tamil
  if (!best) {
    best = availableVoices.find(v => v.name.toLowerCase().includes('tamil'));
  }
  
  return best || null;
}

// Speak Text Aloud with Sentence Chunking (Prevents Chrome Cut-off)
function speak(text, lang = 'ta-IN') {
  if (!('speechSynthesis' in window) || !text) return;

  stopSpeaking();

  // Split long text into manageable sentences to prevent TTS timeout
  const chunks = text.match(/[^.!?\n]+[.!?\n]+/g) || [text];
  let chunkIndex = 0;

  const speakNextChunk = () => {
    if (chunkIndex >= chunks.length) return;

    const chunkText = chunks[chunkIndex].trim();
    if (!chunkText) {
      chunkIndex++;
      speakNextChunk();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunkText);
    utterance.lang = lang || 'ta-IN';
    utterance.rate = 0.88;   // Natural clarity rate
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    const matchedVoice = getBestVoice(lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onend = () => {
      chunkIndex++;
      speakNextChunk();
    };

    utterance.onerror = (e) => {
      console.warn('TTS Chunk error:', e);
      chunkIndex++;
      speakNextChunk();
    };

    window.speechSynthesis.speak(utterance);
  };

  speakNextChunk();
}

// Stop Speech Playback Completely
function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
