// ============================================
//  SaathAI — Main App Logic & State Machine
//  Controls all screens, questions, and flow
// ============================================

// ── All 38 Districts of Tamil Nadu ──────────────
const TN_DISTRICTS = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram",
  "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
  "Ramanathapuram", "Ranipet", "Salem", "Sivagangai", "Tenkasi",
  "Thanjavur", "Theni", "Thoothukudi (Tuticorin)", "Tiruchirappalli (Trichy)",
  "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai",
  "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"
];

// ── App State ─────────────────────────────
const AppState = {
  currentScreen: 'screen-setup',
  language: 'ta-IN',
  userStory: '',
  traumaAnalysis: null,
  answers: { name: '', phone: '', district: '', village: '', surveyNumber: '', losses: '', photo: null },
  currentQuestion: 0,
  claimNumber: '',
  claimText: '' // stored for email sending
};

// ── Survey Number Claim Clustering Helpers ─────
function saveClaimToLocalStorage(claimData) {
  try {
    const existing = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
    existing.push(claimData);
    localStorage.setItem('saathai_all_claims', JSON.stringify(existing));
  } catch (e) {
    console.error('Error saving claim to localStorage', e);
  }
}

function getClaimsBySurveyNumber(surveyNumber) {
  if (!surveyNumber || surveyNumber.trim() === '') return [];
  try {
    const cleanNo = surveyNumber.trim().toLowerCase();
    const existing = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
    return existing.filter(c => c.surveyNumber && c.surveyNumber.trim().toLowerCase() === cleanNo);
  } catch (e) {
    return [];
  }
}

// ── Questions Definition ──────────────────
const QUESTIONS = [
  {
    step: 'கேள்வி 1 / 6',
    text_ta: 'உங்கள் பெயர் என்ன?',
    text_en: 'What is your name?',
    placeholder_ta: 'உங்கள் பெயரை இங்கே தட்டச்சு செய்யுங்கள்...',
    placeholder_en: 'Type your name here...',
    key: 'name',
    inputType: 'text',
    voice_prompt_ta: 'உங்கள் பெயர் என்ன?',
    voice_prompt_en: 'What is your name?'
  },
  {
    step: 'கேள்வி 2 / 6',
    text_ta: 'உங்கள் தொலைபேசி எண் என்ன?',
    text_en: 'What is your mobile number? (for SMS updates)',
    placeholder_ta: 'உங்கள் 10 இலக்க மொபைல் எண்...',
    placeholder_en: 'Your 10-digit mobile number...',
    key: 'phone',
    inputType: 'tel',
    voice_prompt_ta: 'உங்கள் தொலைபேசி எண் என்ன?',
    voice_prompt_en: 'What is your phone number?'
  },
  {
    step: 'கேள்வி 3 / 6',
    text_ta: 'உங்கள் மாவட்டம் மற்றும் கிராமம் / நகரம் எது?',
    text_en: 'Which District & Village/Town in Tamil Nadu are you from?',
    placeholder_ta: 'கிராமம் / நகரம் பெயர் (எ.கா: கடலூர், சிதம்பரம்)...',
    placeholder_en: 'Village or Town name...',
    key: 'village',
    inputType: 'district_select',
    voice_prompt_ta: 'நீங்கள் தமிழ்நாட்டில் எந்த மாவட்டம் மற்றும் கிராமத்தில் இருந்தீர்கள்?',
    voice_prompt_en: 'Which district and village in Tamil Nadu are you from?'
  },
  {
    step: 'கேள்வி 4 / 6',
    text_ta: 'உங்கள் நில / கடை அளவை எண் (Land / Shop Survey No. / Patta No.) என்ன?',
    text_en: 'What is your Land / Shop Survey Number or Patta No.?',
    placeholder_ta: 'எ.கா: Survey No. 142/3B அல்லது பட்டா எண்...',
    placeholder_en: 'e.g. Survey No. 142/3B or Patta No...',
    key: 'surveyNumber',
    inputType: 'text',
    voice_prompt_ta: 'உங்கள் நில அல்லது கடை சர்வே எண் என்ன?',
    voice_prompt_en: 'What is your land or shop survey number?'
  },
  {
    step: 'கேள்வி 5 / 6',
    text_ta: 'நீங்கள் என்ன இழந்தீர்கள்?',
    text_en: 'What did you lose? (home, belongings, stock, equipment...)',
    placeholder_ta: 'கடை சரக்குகள், பொருட்கள், வீடு... என்னென்ன இழந்தீர்கள்?',
    placeholder_en: 'Describe what you lost...',
    key: 'losses',
    inputType: 'text',
    voice_prompt_ta: 'நீங்கள் என்ன இழந்தீர்கள்?',
    voice_prompt_en: 'What did you lose?'
  },
  {
    step: 'கேள்வி 6 / 6',
    text_ta: 'இழந்தவற்றின் புகைப்படம் உள்ளதா?',
    text_en: 'Upload a photo of what you lost (optional)',
    key: 'photo',
    inputType: 'file',
    optional: true,
    voice_prompt_ta: 'இழந்தவற்றின் புகைப்படம் இருந்தால் upload செய்யுங்கள்.',
    voice_prompt_en: 'You can upload a photo of what you lost. This is optional.'
  }
];

// ══════════════════════════════════════════
//  SCREEN MANAGEMENT
// ══════════════════════════════════════════

function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
  });
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    AppState.currentScreen = screenId;
  }
}

// ══════════════════════════════════════════
//  FLOW: START
// ══════════════════════════════════════════

function startFlow(language) {
  AppState.language = language;
  window.currentLanguage = language;
  const isTamil = language === 'ta-IN';

  // Update listening screen text for language
  const listeningTa = document.getElementById('listening-ta-text');
  const listeningEn = document.getElementById('listening-en-text');
  if (listeningTa) listeningTa.textContent = isTamil ? 'நான் கேக்கிறேன்...' : 'Talk or type...';
  if (listeningEn) listeningEn.textContent = isTamil ? 'I am listening...' : 'Tell us what happened';

  showScreen('screen-listening');

  // Start voice recognition
  const transcriptEl = document.getElementById('transcript-text');
  const micIcon = document.getElementById('mic-icon');

  const started = startVoiceRecognition(
    language,
    (text, isFinal) => {
      if (transcriptEl) {
        transcriptEl.innerHTML = text
          ? `${text}`
          : 'உங்கள் கதை இங்கே தோன்றும்...<br><small style="opacity:0.5">Your words will appear here...</small>';
        transcriptEl.style.color = isFinal ? '#1C1917' : '#A8A29E';
      }
    },
    (finalText) => {
      AppState.userStory = finalText;
    }
  );

  if (started && micIcon) {
    micIcon.textContent = '⏹️';
  }
}

// ── DEMO PERSONA PRESETS (1-Click Judge Demo Switcher) ──
const DEMO_PRESETS = {
  ramesh: {
    story: "என் கடை கடலூரில் 3 அடி வெள்ளத்தில் மூழ்கியது. ₹50,000 மதிப்பிலான அரிசி, சர்க்கரை மூட்டைகள் மற்றும் பில்லிங் இயந்திரம் முற்றிலும் நஷ்டமானது. நில அளவை எண் 142/3B.",
    answers: { name: 'Ramesh', phone: '9876543210', village: 'Cuddalore', surveyNumber: '142/3B', losses: 'Rice bags, sugar stock, billing equipment (₹50,000)' }
  },
  lakshmi: {
    story: "என் கணவர் இறந்து 2 வருடங்கள் ஆகிறது. மதுரை ரேஷன் கார்டில் அவர் பெயர் நீக்கப்படவில்லை. எனக்கு விதவை ஓய்வூதியம் ₹1,000 மற்றும் ரேஷன் அரிசி கிடைக்கவில்லை.",
    answers: { name: 'Lakshmi', phone: '9843215678', village: 'Madurai', surveyNumber: 'Patta 882/A', losses: 'PDS Widow pension share & monthly grain quota blocked' }
  },
  selvam: {
    story: "திருநெல்வேலி கிராமத்தில் எங்கள் ஊர் பிரதான சாலை மழைக்காலத்தில் முற்றிலும் குழி விழுந்து சேதமடைந்துள்ளது. ஆம்புலன்ஸ் வர முடியவில்லை. 2 வருடங்களாக புகார் மனு அளித்தும் நடவடிக்கை இல்லை.",
    answers: { name: 'Selvam', phone: '9789012345', village: 'Tirunelveli', surveyNumber: 'Survey 204/1', losses: 'Village road impassable, medical emergency access blocked' }
  },
  kumar: {
    story: "தஞ்சாவூர் கிராமத்தில் சிமெண்ட் பாலம் உடைந்து 3 வருடங்களாக துண்டிக்கப்பட்டுள்ளது. ஒவ்வொரு மழையிலும் சந்தைக்கு செல்ல முடிவதில்லை. நில அளவை எண் 142/3B.",
    answers: { name: 'Kumar', phone: '9654321098', village: 'Thanjavur', surveyNumber: '142/3B', losses: 'Collapsed culvert bridge cutting off 400 families' }
  }
};

async function loadDemoPreset(presetKey) {
  const preset = DEMO_PRESETS[presetKey];
  if (!preset) return;

  AppState.language = 'ta-IN';
  window.currentLanguage = 'ta-IN';
  AppState.userStory = preset.story;

  // Show analyzing screen
  showScreen('screen-analyzing');
  stopSpeaking();

  try {
    const analysis = await analyzeTrauma(AppState.userStory, 'ta-IN');
    AppState.traumaAnalysis = analysis;

    document.body.className = '';
    if (analysis.distressLevel) {
      document.body.classList.add(`distress-${analysis.distressLevel}`);
    }

    // Pre-populate preset answers for quick demo
    AppState.answers = { ...preset.answers, photo: null };
    showQuestionsScreen(analysis);

    // Auto fill first question input if present
    setTimeout(() => {
      const input = document.getElementById('answer-input');
      if (input && preset.answers.name) {
        input.value = preset.answers.name;
        onAnswerInput(preset.answers.name);
      }
    }, 200);

  } catch (error) {
    console.error('Demo preset error:', error);
    AppState.traumaAnalysis = {
      distressLevel: 'high',
      empathyMessage_ta: 'நான் உங்கள் கதையை கேட்டேன். நாங்கள் உங்களுக்கு உதவுவோம்.',
      empathyMessage_en: 'I have heard your story. We are here to help you.'
    };
    AppState.answers = { ...preset.answers, photo: null };
    showQuestionsScreen(AppState.traumaAnalysis);
  }
}

// ══════════════════════════════════════════
//  FLOW: STOP & ANALYZE
// ══════════════════════════════════════════

async function stopAndAnalyze() {
  // Get transcript from voice OR manual input
  const voiceText = stopVoiceRecognition();
  const manualText = document.getElementById('manual-input')?.value?.trim() || '';
  const story = (voiceText + ' ' + manualText).trim();

  if (!story || story.length < 3) {
    // Show gentle prompt if nothing entered
    const transcriptEl = document.getElementById('transcript-text');
    if (transcriptEl) {
      transcriptEl.innerHTML = '<span style="color:#F59E0B">⚠️ Please speak or type your story first...</span>';
    }
    return;
  }

  AppState.userStory = story;

  // Show analyzing screen
  showScreen('screen-analyzing');
  stopSpeaking();

  try {
    // Call Gemini to analyze trauma
    const analysis = await analyzeTrauma(AppState.userStory, AppState.language);
    AppState.traumaAnalysis = analysis;

    // Apply adaptive distress class to body
    document.body.className = '';
    if (analysis.distressLevel) {
      document.body.classList.add(`distress-${analysis.distressLevel}`);
    }

    // Show questions screen
    showQuestionsScreen(analysis);

  } catch (error) {
    console.error('Analysis failed:', error);
    // Fallback — show questions without analysis
    AppState.traumaAnalysis = {
      distressLevel: 'high',
      empathyMessage_ta: 'நான் உங்கள் கதையை கேட்டேன். நாங்கள் உங்களுக்கு உதவுவோம்.',
      empathyMessage_en: 'I have heard your story. We are here to help you.'
    };
    showQuestionsScreen(AppState.traumaAnalysis);
  }
}

// ══════════════════════════════════════════
//  QUESTIONS SCREEN
// ══════════════════════════════════════════

function showQuestionsScreen(analysis) {
  AppState.currentQuestion = 0;
  AppState.answers = { name: '', phone: '', village: '', losses: '', photo: null };

  showScreen('screen-questions');
  renderCurrentQuestion(analysis);
}

function renderCurrentQuestion(analysis) {
  const container = document.getElementById('questions-content');
  if (!container) return;

  const isTamil = AppState.language === 'ta-IN';
  const distress = analysis?.distressLevel || 'moderate';
  const q = QUESTIONS[AppState.currentQuestion];

  // Distress level badge info
  const badgeConfig = {
    low:      { label: '🟢 Low Distress',    class: 'distress-low' },
    moderate: { label: '🟡 Moderate Distress', class: 'distress-moderate' },
    high:     { label: '🔴 High Distress',    class: 'distress-high' },
    severe:   { label: '💔 Severe Distress',  class: 'distress-severe' }
  };
  const badge = badgeConfig[distress] || badgeConfig.moderate;

  // Progress dots
  const dots = QUESTIONS.map((_, i) => {
    let cls = 'progress-dot';
    if (i < AppState.currentQuestion) cls += ' done';
    if (i === AppState.currentQuestion) cls += ' active';
    return `<div class="${cls}"></div>`;
  }).join('');

  container.innerHTML = `
    <!-- Empathy Card (shown only on first question) -->
    ${AppState.currentQuestion === 0 ? `
    <div class="empathy-card">
      <p class="empathy-label">💚 நாங்கள் உங்களுடன் இருக்கிறோம் / We are with you</p>
      <p class="empathy-message">${analysis?.empathyMessage_ta || 'நான் உங்கள் கதையை கேட்டேன்.'}</p>
      <p class="empathy-message-en">${analysis?.empathyMessage_en || 'I have heard your story.'}</p>
      <span class="distress-badge ${badge.class}">${badge.label}</span>
    </div>
    ` : ''}

    <!-- Question Card -->
    <div class="question-card">
      <p class="question-step">${q.step}</p>
      <p class="question-text-ta">${q.text_ta}</p>
      <p class="question-text-en">${q.text_en}</p>

      <div class="answer-area">
        ${q.inputType === 'file' ? `
          <!-- Photo Upload -->
          <div class="photo-upload-area" id="photo-upload-area" onclick="document.getElementById('photo-input').click()">
            <div class="photo-upload-icon">📷</div>
            <p class="photo-upload-text">இழந்தவற்றின் புகைப்படம் எடுங்கள்</p>
            <p class="photo-upload-subtext">Upload photo of loss &nbsp;·&nbsp; <em>Optional — skip if none</em></p>
            <input type="file" id="photo-input" accept="image/*" onchange="onPhotoSelected(this)" style="display:none">
          </div>
          <div id="photo-preview" style="display:none;margin-top:14px;text-align:center">
            <img id="photo-preview-img" style="max-width:100%;max-height:220px;border-radius:10px;border:2px solid #E7E5E4;object-fit:cover">
            <p id="photo-preview-name" style="font-size:0.8rem;color:#78716C;margin-top:6px"></p>
          </div>
        ` : q.inputType === 'district_select' ? `
          <div class="district-select-wrapper" style="margin-bottom:12px;text-align:left;">
            <label style="font-weight:700;font-size:0.85rem;color:#444;display:block;margin-bottom:6px;">
              🏛️ மாவட்டம் தேர்ந்தெடுக்கவும் / Select TN District:
            </label>
            <select id="district-select-input" class="answer-input" onchange="if(this.value){ const inp = document.getElementById('answer-input'); const currentTown = inp.value.includes(' - ') ? inp.value.split(' - ')[1] : inp.value; inp.value = this.value + (currentTown ? ' - ' + currentTown : ''); onAnswerInput(inp.value); }" style="margin-bottom:10px;padding:10px;border-radius:10px;border:2px solid #E7E5E4;width:100%;font-size:0.95rem;background:#fff;font-weight:600;">
              <option value="">-- தமிழ்நாடு 38 மாவட்டங்கள் / Select TN District --</option>
              ${TN_DISTRICTS.map(d => `<option value="${d}">${d}</option>`).join('')}
            </select>
          </div>
          <!-- Voice answer button -->
          <button class="answer-voice-btn" id="voice-answer-btn" onclick="startAnswerRecording()">
            🎤 &nbsp; பேசி சொல்லுங்கள் / Speak district & town
          </button>
          <!-- Text input fallback -->
          <input
            type="text"
            class="answer-input"
            id="answer-input"
            placeholder="${isTamil ? q.placeholder_ta : q.placeholder_en}"
            oninput="onAnswerInput(this.value)"
            autocomplete="off"
          />
        ` : `
          <!-- Voice answer button -->
          <button class="answer-voice-btn" id="voice-answer-btn" onclick="startAnswerRecording()">
            🎤 &nbsp; பேசி சொல்லுங்கள் / Speak your answer
          </button>
          <!-- Text input fallback -->
          <input
            type="${q.inputType || 'text'}"
            class="answer-input"
            id="answer-input"
            placeholder="${isTamil ? q.placeholder_ta : q.placeholder_en}"
            oninput="onAnswerInput(this.value)"
            autocomplete="off"
            inputmode="${q.inputType === 'tel' ? 'numeric' : 'text'}"
          />
        `}

        <!-- Next button -->
        <button class="btn-next" id="btn-next" onclick="nextQuestion()" ${q.optional ? '' : 'disabled'}>
          ${AppState.currentQuestion < QUESTIONS.length - 1
            ? '→ அடுத்தது / Next'
            : '✓ Claim பதிவு செய்யுங்கள் / File My Claim'}
        </button>
      </div>
    </div>

    <!-- Progress -->
    <div class="progress-dots">${dots}</div>
  `;

  // Auto-speak the question if high/severe distress
  if ((distress === 'high' || distress === 'severe') && isTamil) {
    setTimeout(() => speak(q.voice_prompt_ta, 'ta-IN'), 500);
  }
}

// ── Answer input handler ──────────────────
function onAnswerInput(value) {
  const btn = document.getElementById('btn-next');
  if (btn) btn.disabled = value.trim().length === 0;
}

// ── Voice answer recording ────────────────
let answerRecording = false;

function startAnswerRecording() {
  const btn = document.getElementById('voice-answer-btn');
  const input = document.getElementById('answer-input');

  if (answerRecording) {
    stopVoiceRecognition();
    answerRecording = false;
    if (btn) {
      btn.textContent = '🎤  பேசி சொல்லுங்கள் / Speak your answer';
      btn.classList.remove('recording');
    }
    return;
  }

  answerRecording = true;
  if (btn) {
    btn.textContent = '⏹️  Recording... tap to stop';
    btn.classList.add('recording');
  }

  startVoiceRecognition(
    AppState.language,
    (text) => {
      if (input) {
        input.value = text;
        onAnswerInput(text);
      }
    },
    (finalText) => {
      answerRecording = false;
      if (btn) {
        btn.textContent = '🎤  பேசி சொல்லுங்கள் / Speak your answer';
        btn.classList.remove('recording');
      }
      if (input && finalText) {
        input.value = finalText.trim();
        onAnswerInput(finalText);
      }
    }
  );
}

// ── Move to next question ─────────────────
function nextQuestion() {
  const q = QUESTIONS[AppState.currentQuestion];

  if (q.inputType === 'file') {
    // Photo is optional — already saved in AppState.answers.photo by onPhotoSelected()
    stopVoiceRecognition();
    answerRecording = false;
    if (AppState.currentQuestion < QUESTIONS.length - 1) {
      AppState.currentQuestion++;
      renderCurrentQuestion(AppState.traumaAnalysis);
    } else {
      generateClaim();
    }
    return;
  }

  const input = document.getElementById('answer-input');
  const value = input?.value?.trim() || '';

  if (!value) return;

  // Save answer
  AppState.answers[q.key] = value;

  // Stop any recording
  stopVoiceRecognition();
  answerRecording = false;

  if (AppState.currentQuestion < QUESTIONS.length - 1) {
    // Next question
    AppState.currentQuestion++;
    renderCurrentQuestion(AppState.traumaAnalysis);
  } else {
    // All questions done — generate claim
    generateClaim();
  }
}

// ── Photo selection handler ───────────────
function onPhotoSelected(input) {
  const file = input.files[0];
  if (!file) return;

  // Limit to 2MB to stay within EmailJS limits
  if (file.size > 2 * 1024 * 1024) {
    alert('புகைப்பட அளவு 2MB-க்கு குறைவாக இருக்க வேண்டும். / Photo must be under 2MB.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const base64 = e.target.result;
    AppState.answers.photo = base64; // full data URL

    const preview     = document.getElementById('photo-preview');
    const previewImg  = document.getElementById('photo-preview-img');
    const previewName = document.getElementById('photo-preview-name');

    if (preview)     preview.style.display = 'block';
    if (previewImg)  previewImg.src = base64;
    if (previewName) previewName.textContent =
      `✅ ${file.name} · ${(file.size / 1024).toFixed(1)} KB`;

    // Update upload area to show success
    const area = document.getElementById('photo-upload-area');
    if (area) area.classList.add('photo-selected');
  };
  reader.readAsDataURL(file);
}

// ══════════════════════════════════════════
//  CLAIM GENERATION & SUCCESS
// ══════════════════════════════════════════

async function generateClaim() {
  showScreen('screen-analyzing');

  // Update analyzing text
  const analyzeTextTa = document.querySelector('.analyzing-text-ta');
  const analyzeTextEn = document.querySelector('.analyzing-text-en');
  if (analyzeTextTa) analyzeTextTa.textContent = 'உங்கள் claim தயாராகிறது...';
  if (analyzeTextEn) analyzeTextEn.textContent = 'Preparing your claim...';

  // Generate unique claim number
  const prefix = 'SAI';
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  AppState.claimNumber = `${prefix}-${year}-${random}`;

  // Retrieve prior claims for this exact Land Survey Number to cluster
  const surveyNo = AppState.answers.surveyNumber || 'N/A';
  const priorClaims = getClaimsBySurveyNumber(surveyNo);

  const currentClaimData = {
    ...AppState.answers,
    surveyNumber: surveyNo,
    claimNumber: AppState.claimNumber,
    problemType: AppState.traumaAnalysis?.problemType || 'general',
    timestamp: new Date().toISOString(),
    userStory: AppState.userStory
  };

  AppState.surveyCluster = {
    surveyNumber: surveyNo,
    priorClaims: priorClaims,
    totalClusterCount: priorClaims.length + 1
  };

  // Save current claim into local cluster repository
  saveClaimToLocalStorage(currentClaimData);

  try {
    // Generate formal claim text with Survey Number & Cluster awareness
    const claimText = await generateFormalClaim(
      AppState.answers,
      AppState.traumaAnalysis,
      AppState.surveyCluster
    );

    AppState.claimText = claimText;
    showSuccessScreen(claimText);
    // Fire SMS + Email notifications (non-blocking, sends consolidated cluster report & smart officer routing)
    sendNotifications(claimText, AppState.surveyCluster);
  } catch (error) {
    console.error('Claim generation failed:', error);
    const fallback = `This is to bring to your kind attention that ${AppState.answers.name} from ${AppState.answers.village} (Land Survey No: ${surveyNo}) has suffered severe losses due to a recent disaster and urgently requires government relief.`;
    AppState.claimText = fallback;
    showSuccessScreen(fallback);
    sendNotifications(fallback, AppState.surveyCluster);
  }
}

function showSuccessScreen(claimText) {
  // Set claim number
  const claimNumberEl = document.getElementById('claim-number');
  if (claimNumberEl) claimNumberEl.textContent = AppState.claimNumber;

  // Resolve target officer and department details from AI-detected problemType
  const problemType = AppState.traumaAnalysis?.problemType || 'general';
  const officerInfo = getOfficerForProblem(problemType);

  // Department Routing Badge HTML
  const routingBadgeHtml = `
    <div style="background:#ECFDF5;border:1.5px solid #10B981;padding:10px 14px;border-radius:8px;margin-bottom:12px;font-size:0.88rem;color:#065F46;text-align:left;">
      <strong>🎯 AI அதிகாரபூர்வ துறை ஒதுக்கீடு (AI Smart Department Routing):</strong><br>
      அனுப்பப்படும் அதிகாரி / Routed Officer: <strong>${officerInfo.name}</strong><br>
      துறை / Department: <strong>${officerInfo.deptTa}</strong> (${officerInfo.dept})
    </div>
  `;

  // Survey Cluster Banner if multiple complaints exist for this Survey Number
  const clusterInfo = AppState.surveyCluster;
  const clusterNoticeHtml = (clusterInfo && clusterInfo.totalClusterCount > 1)
    ? `<div style="background:#FEF3C7;border-left:4px solid #F59E0B;padding:10px 14px;border-radius:8px;margin-bottom:12px;font-size:0.88rem;color:#92400E;text-align:left;">
        <strong>🚨 சமுதாய நில அளவை எச்சரிக்கை (Survey Cluster Alert):</strong><br>
        நில அளவை எண் (Survey No.): <strong>${clusterInfo.surveyNumber}</strong> — இந்த குறிப்பிட்ட இடத்தில் மொத்தம் <strong>${clusterInfo.totalClusterCount} மனுக்கள்</strong> பதிவாகி ஒரே தொகுப்பாக அதிகாரிகளுக்கு அனுப்பப்பட்டுள்ளன!
       </div>`
    : '';

  // Set summary
  const summaryEl = document.getElementById('summary-text');
  if (summaryEl) {
    summaryEl.innerHTML = `
      ${routingBadgeHtml}
      ${clusterNoticeHtml}
      <strong>பெயர் / Name:</strong> ${AppState.answers.name}<br>
      <strong>தொலைபேசி / Phone:</strong> ${AppState.answers.phone || '—'}<br>
      <strong>இடம் / Village:</strong> ${AppState.answers.village}<br>
      <strong>நில / கடை அளவை எண் / Survey No:</strong> <span style="color:#B45309;font-weight:700;">${AppState.answers.surveyNumber || 'N/A'}</span><br>
      <strong>இழப்புகள் / Losses:</strong> ${AppState.answers.losses}<br>
      <br>
      <em style="color:#78716C;font-size:0.9rem">${claimText}</em>
    `;
  }

  // Reset notification badges to pending state
  updateNotificationStatus('sms',   'sending');
  updateNotificationStatus('email', 'sending');

  showScreen('screen-success');

  // Speak confirmation in Tamil
  setTimeout(() => {
    speak(
      `உங்கள் கதை பதிவாகிவிட்டது. உங்கள் மனு ${officerInfo.deptTa} அதிகாரி ${officerInfo.name}-க்கு அனுப்பப்பட்டுள்ளது. உங்கள் claim number: ${AppState.claimNumber}`,
      'ta-IN'
    );
  }, 600);
}

function listenPetitionTamil() {
  const text = AppState.claimText || 'உங்கள் மனு தயார் நிலையில் உள்ளது.';
  speak(text, 'ta-IN');
}

function printOfficialSdrfPetition() {
  window.print();
}

// ══════════════════════════════════════════
//  SEND NOTIFICATIONS (SMS + Email)
// ══════════════════════════════════════════

async function sendNotifications(claimText, surveyCluster) {
  const claimData = {
    ...AppState.answers,
    claimNumber: AppState.claimNumber,
    problemType: AppState.traumaAnalysis?.problemType || 'general',
    surveyCluster: surveyCluster
  };

  // Run SMS and Email in parallel
  const [smsResult, emailResult] = await Promise.all([
    sendSMS(AppState.answers.phone, claimData),
    sendEmailToOfficer(claimData, AppState.userStory, claimText)
  ]);

  updateNotificationStatus('sms',   smsResult.success  ? 'sent' : 'failed', smsResult.reason);
  updateNotificationStatus('email', emailResult.success ? 'sent' : 'failed', emailResult.reason);
}


// ══════════════════════════════════════════
//  RESET / RESTART
// ══════════════════════════════════════════

function resetApp() {
  stopVoiceRecognition();
  stopSpeaking();

  AppState.userStory = '';
  AppState.traumaAnalysis = null;
  AppState.answers = { name: '', phone: '', village: '', losses: '' };
  AppState.currentQuestion = 0;
  AppState.claimNumber = '';
  AppState.claimText = '';

  document.body.className = '';

  // Clear inputs
  const manualInput = document.getElementById('manual-input');
  const transcriptEl = document.getElementById('transcript-text');
  if (manualInput) manualInput.value = '';
  if (transcriptEl) transcriptEl.innerHTML = 'உங்கள் கதை இங்கே தோன்றும்...<br><small style="opacity:0.5">Your words will appear here...</small>';

  showScreen('screen-landing');
}

// ══════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  checkApiKey(); // From config.js

  // Allow pressing Enter in API key input
  const apiKeyInput = document.getElementById('api-key-input');
  if (apiKeyInput) {
    apiKeyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveApiKey();
    });
  }

  // Allow pressing Enter on answer input to go next
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && AppState.currentScreen === 'screen-questions') {
      const btn = document.getElementById('btn-next');
      if (btn && !btn.disabled) nextQuestion();
    }
  });
});
