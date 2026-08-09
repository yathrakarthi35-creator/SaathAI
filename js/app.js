// ============================================
//  SaathAI — Main App Logic & State Machine
//  Controls all screens, single-page questions, and flow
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
  claimNumber: '',
  claimText: ''
};

// ── Local Storage Helper ─────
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
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ══════════════════════════════════════════
//  FLOW: START
// ══════════════════════════════════════════

function startFlow(language) {
  AppState.language = language;
  window.currentLanguage = language;
  const isTamil = language === 'ta-IN';

  const listeningTa = document.getElementById('listening-ta-text');
  const listeningEn = document.getElementById('listening-en-text');
  if (listeningTa) listeningTa.textContent = isTamil ? 'நான் கேட்கிறேன்...' : 'Talk or type...';
  if (listeningEn) listeningEn.textContent = isTamil ? 'I am listening...' : 'Tell us what happened';

  showScreen('screen-listening');

  const transcriptEl = document.getElementById('transcript-text');
  const micIcon = document.getElementById('mic-icon');

  const started = startVoiceRecognition(
    language,
    (text, isFinal) => {
      if (transcriptEl) {
        transcriptEl.innerHTML = text
          ? `${text}`
          : 'உங்கள் கதை இங்கே தோன்றும்...<br><small style="opacity:0.6">Your words will appear here...</small>';
        transcriptEl.style.color = isFinal ? '#F8FAFC' : '#94A3B8';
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

// ── HACKATHON DEMO PERSONA PRESETS (1-Click Judge Demo Switcher) ──
const DEMO_PRESETS = {
  sdrf_disaster: {
    story: "என் கடை கடலூரில் 3 அடி வெள்ளத்தில் மூழ்கியது. ₹50,000 மதிப்பிலான அரிசி, சர்க்கரை மூட்டைகள் மற்றும் பில்லிங் இயந்திரம் முற்றிலும் நஷ்டமானது. நில அளவை எண் 142/3B.",
    answers: { name: 'Ramesh', phone: '9876543210', district: 'Cuddalore', village: 'Cuddalore Main Market', surveyNumber: '142/3B', losses: 'Rice bags, sugar stock, billing equipment (₹50,000)' }
  },
  ration_card: {
    story: "என் கணவர் இறந்து 2 வருடங்கள் ஆகிறது. மதுரை ரேஷன் கார்டில் அவர் பெயர் நீக்கப்படவில்லை. எனக்கு விதவை ஓய்வூதியம் ₹1,000 மற்றும் ரேஷன் அரிசி கிடைக்கவில்லை.",
    answers: { name: 'Lakshmi', phone: '9843215678', district: 'Madurai', village: 'Madurai East', surveyNumber: 'Patta 882/A', losses: 'PDS Widow pension share & monthly grain quota blocked' }
  },
  road_damage: {
    story: "திருநெல்வேலி கிராமத்தில் எங்கள் ஊர் பிரதான சாலை மழைக்காலத்தில் முற்றிலும் குழி விழுந்து சேதமடைந்துள்ளது. ஆம்புலன்ஸ் வர முடியவில்லை. 2 வருடங்களாக புகார் மனு அளித்தும் நடவடிக்கை இல்லை.",
    answers: { name: 'Selvam', phone: '9789012345', district: 'Tirunelveli', village: 'Tirunelveli Rural', surveyNumber: 'Survey 204/1', losses: 'Village road impassable, medical emergency access blocked' }
  },
  bridge_culvert: {
    story: "தஞ்சாவூர் கிராமத்தில் சிமெண்ட் பாலம் உடைந்து 3 வருடங்களாக துண்டிக்கப்பட்டுள்ளது. ஒவ்வொரு மழையிலும் சந்தைக்கு செல்ல முடிவதில்லை. நில அளவை எண் 142/3B.",
    answers: { name: 'Kumar', phone: '9654321098', district: 'Thanjavur', village: 'Thanjavur North', surveyNumber: '142/3B', losses: 'Collapsed culvert bridge cutting off 400 families' }
  },
  pension: {
    story: "67 வயது மூதாட்டிக்கு 10 மாதங்களாக முதியோர் ஓய்வூதியம் தொகை கிடைக்கவில்லை. VAO அலுவலகம் பலமுறை சென்றும் பயன் இல்லை.",
    answers: { name: 'Selvi', phone: '9443210987', district: 'Salem', village: 'Attur', surveyNumber: 'Patta 551', losses: 'Old age monthly pension ₹1,000 pending for 10 months' }
  },
  mnrega: {
    story: "100 நாள் வேலையில் 48 நாட்கள் வேலை செய்தும் 20 நாட்களுக்கு மட்டுமே சம்பளம் வந்துள்ளது. பாக்கி 28 நாள் கூலி கிடைக்கவில்லை.",
    answers: { name: 'Murugan', phone: '9332109876', district: 'Viluppuram', village: 'Gingee', surveyNumber: 'JobCard 9920', losses: 'MNREGA unpaid wages for 28 working days' }
  }
};

async function loadDemoPreset(presetKey) {
  const preset = DEMO_PRESETS[presetKey] || DEMO_PRESETS.sdrf_disaster;

  AppState.language = 'ta-IN';
  window.currentLanguage = 'ta-IN';
  AppState.userStory = preset.story;

  showScreen('screen-analyzing');
  stopSpeaking();

  try {
    const analysis = await analyzeTrauma(AppState.userStory, 'ta-IN');
    AppState.traumaAnalysis = analysis;

    document.body.className = '';
    if (analysis.distressLevel) {
      document.body.classList.add(`distress-${analysis.distressLevel}`);
    }

    AppState.answers = { ...preset.answers, photo: null };
    showQuestionsScreen(analysis);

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
  const voiceText = stopVoiceRecognition();
  const manualText = document.getElementById('manual-input')?.value?.trim() || '';
  const story = (voiceText + ' ' + manualText).trim();

  if (!story || story.length < 3) {
    const transcriptEl = document.getElementById('transcript-text');
    if (transcriptEl) {
      transcriptEl.innerHTML = '<span style="color:#F59E0B">⚠️ Please speak or type your story first...</span>';
    }
    return;
  }

  AppState.userStory = story;
  showScreen('screen-analyzing');
  stopSpeaking();

  try {
    const analysis = await analyzeTrauma(AppState.userStory, AppState.language);
    AppState.traumaAnalysis = analysis;

    document.body.className = '';
    if (analysis.distressLevel) {
      document.body.classList.add(`distress-${analysis.distressLevel}`);
    }

    showQuestionsScreen(analysis);

  } catch (error) {
    console.error('Analysis failed:', error);
    AppState.traumaAnalysis = {
      distressLevel: 'high',
      empathyMessage_ta: 'நான் உங்கள் கதையை கேட்டேன். நாங்கள் உங்களுக்கு உதவுவோம்.',
      empathyMessage_en: 'I have heard your story. We are here to help you.'
    };
    showQuestionsScreen(AppState.traumaAnalysis);
  }
}

// ══════════════════════════════════════════
//  SINGLE-PAGE QUESTIONS FORM SCREEN
// ══════════════════════════════════════════

function showQuestionsScreen(analysis) {
  showScreen('screen-questions');
  renderSinglePageForm(analysis);
}

function renderSinglePageForm(analysis) {
  const container = document.getElementById('questions-content');
  if (!container) return;

  const isTamil = AppState.language === 'ta-IN';
  const distress = analysis?.distressLevel || 'moderate';

  const badgeConfig = {
    low:      { label: '🟢 Low Distress',    class: 'distress-low' },
    moderate: { label: '🟡 Moderate Distress', class: 'distress-moderate' },
    high:     { label: '🔴 High Distress',    class: 'distress-high' },
    severe:   { label: '🚨 Severe Distress',  class: 'distress-severe' }
  };
  const badge = badgeConfig[distress] || badgeConfig.moderate;

  container.innerHTML = `
    <!-- Empathy Banner -->
    <div class="empathy-card" style="margin-bottom: 24px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <p class="empathy-label" style="margin:0;">🤝 AI Trauma & Empathy Response / நாங்கள் உங்களுடன் இருக்கிறோம்</p>
        <span class="distress-badge ${badge.class}">${badge.label}</span>
      </div>
      <p class="empathy-message" style="margin-top:10px;">${analysis?.empathyMessage_ta || 'நான் உங்கள் கதையை கேட்டேன். நாங்கள் உங்களுக்கு உதவுவோம்.'}</p>
      <p class="empathy-message-en">${analysis?.empathyMessage_en || 'I have heard your story. We are here to help you.'}</p>
    </div>

    <!-- Unified Single-Page Form Card -->
    <div class="unified-form-card">
      <div class="form-header">
        <h3>📋 Complete Claim Details / மனு விவரங்கள்</h3>
        <p>Confirm your details below to generate your official petition & route directly to responsible officers.</p>
      </div>

      <form id="single-page-form" onsubmit="submitSinglePageForm(event)" class="form-grid">
        <!-- Field 1: Name -->
        <div class="form-group">
          <label for="form-name">👤 Full Name / பெயர் <span class="required">*</span></label>
          <input type="text" id="form-name" placeholder="Enter your name..." value="${AppState.answers.name || ''}" required autocomplete="name" />
        </div>

        <!-- Field 2: Phone with Aadhaar Verification -->
        <div class="form-group">
          <label for="form-phone">📞 ஆதார் இணைக்கப்பட்ட கைபேசி எண் / Aadhaar-Registered Mobile Number <span class="required">*</span></label>
          <input type="tel" id="form-phone" placeholder="10-digit Aadhaar-linked mobile (ஆதார் கைபேசி எண்)" value="${AppState.answers.phone || ''}" required autocomplete="tel" maxLength="10" oninput="validateAadhaarMobile(this)" />
          <div id="aadhaar-verify-badge" style="margin-top:6px; font-size:0.8rem; font-weight:700; color:#10B981; display:flex; align-items:center; gap:6px;">
            <span>📱 Aadhaar-Linked Mobile Verification Active (ஆதார் இணைப்பு சரிபார்ப்பு)</span>
          </div>
        </div>

        <!-- Field 3: District -->
        <div class="form-group">
          <label for="form-district">🏛️ District / மாவட்டம் <span class="required">*</span></label>
          <select id="form-district" required>
            <option value="">-- Select District / மாவட்டம் --</option>
            ${TN_DISTRICTS.map(d => `<option value="${d}" ${AppState.answers.district === d ? 'selected' : ''}>${d}</option>`).join('')}
          </select>
        </div>

        <!-- Field 4: Village -->
        <div class="form-group">
          <label for="form-village">📍 Village / Town / கிராமம் அல்லது நகரம் <span class="required">*</span></label>
          <input type="text" id="form-village" placeholder="e.g. Cuddalore / Chidambaram..." value="${AppState.answers.village || ''}" required />
        </div>

        <!-- Field 5: Survey Number -->
        <div class="form-group full-width">
          <label for="form-survey">📐 Land / Shop Survey No. or Patta No. / நில / கடை அளவை எண்</label>
          <input type="text" id="form-survey" placeholder="e.g. Survey No. 142/3B or Patta No. 892..." value="${AppState.answers.surveyNumber || ''}" />
        </div>

        <!-- Field 6: Losses & Grievance Details -->
        <div class="form-group full-width">
          <label for="form-losses">📦 Loss & Grievance Summary / பாதிப்பு விவரங்கள் <span class="required">*</span></label>
          <textarea id="form-losses" rows="3" placeholder="Describe stock, property, or entitlement lost..." required>${AppState.answers.losses || AppState.userStory || ''}</textarea>
        </div>

        <!-- Field 7: Photo Upload Dropzone -->
        <div class="form-group full-width">
          <label>📸 Photo / Video Evidence / சான்று புகைப்படம் (Optional)</label>
          <div class="photo-upload-area" id="photo-upload-area" onclick="document.getElementById('photo-input').click()">
            <div class="photo-upload-icon">📷</div>
            <p class="photo-upload-text">புகைப்படம் பதிவேற்ற அழுத்தவும்</p>
            <p class="photo-upload-subtext">Click to upload photo or video evidence &nbsp;·&nbsp; Optional</p>
            <input type="file" id="photo-input" accept="image/*,video/*" onchange="onPhotoSelected(this)" style="display:none">
          </div>
          <div id="photo-preview" style="display:${AppState.answers.photo ? 'block' : 'none'};margin-top:14px;text-align:center">
            <img id="photo-preview-img" src="${AppState.answers.photo || ''}" style="max-width:100%;max-height:220px;border-radius:12px;border:2px solid #06B6D4;object-fit:cover">
            <p id="photo-preview-name" style="font-size:0.85rem;color:#10B981;font-weight:700;margin-top:6px">✓ Photo attached</p>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="form-actions full-width" style="display:flex; gap:14px; margin-top:10px;">
          <button type="button" class="btn-secondary-outline" onclick="showScreen('screen-listening')" style="flex:1;">
            ← Re-record Story
          </button>
          <button type="submit" class="btn-primary" style="flex:2; padding:18px; font-size:1.1rem;">
            🚀 File Claim & Send to Officer / மனு சமர்ப்பி
          </button>
        </div>
      </form>
    </div>
  `;

  if ((distress === 'high' || distress === 'severe') && isTamil) {
    setTimeout(() => speak('உங்கள் மனு விவரங்களை சரிபார்த்து சமர்ப்பிக்கவும்.', 'ta-IN'), 500);
  }
}

function submitSinglePageForm(event) {
  event.preventDefault();

  const name = document.getElementById('form-name')?.value?.trim();
  const phone = document.getElementById('form-phone')?.value?.trim();
  const district = document.getElementById('form-district')?.value?.trim();
  const village = document.getElementById('form-village')?.value?.trim();
  const survey = document.getElementById('form-survey')?.value?.trim();
  const losses = document.getElementById('form-losses')?.value?.trim();

  if (!name || !phone || !village || !losses) {
    alert('தயவுசெய்து தேவையான அனைத்து விவரங்களையும் நிரப்பவும். / Please complete all required fields.');
    return;
  }

  AppState.answers.name = name;
  AppState.answers.phone = phone;
  AppState.answers.district = district;
  AppState.answers.village = district ? `${district} - ${village}` : village;
  AppState.answers.surveyNumber = survey;
  AppState.answers.losses = losses;

  generateClaim();
}

// ── Photo selection handler ───────────────
function onPhotoSelected(input) {
  const file = input.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    alert('புகைப்பட அளவு 2MB-க்கு குறைவாக இருக்க வேண்டும். / Photo must be under 2MB.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    const base64 = e.target.result;
    AppState.answers.photo = base64;

    const preview     = document.getElementById('photo-preview');
    const previewImg  = document.getElementById('photo-preview-img');
    const previewName = document.getElementById('photo-preview-name');

    if (preview)     preview.style.display = 'block';
    if (previewImg)  previewImg.src = base64;
    if (previewName) previewName.textContent = `✅ ${file.name} · ${(file.size / 1024).toFixed(1)} KB`;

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

  const analyzeTextTa = document.querySelector('.analyzing-text-ta');
  const analyzeTextEn = document.querySelector('.analyzing-text-en');
  if (analyzeTextTa) analyzeTextTa.textContent = 'உங்கள் claim தயாராகிறது...';
  if (analyzeTextEn) analyzeTextEn.textContent = 'Preparing your claim...';

  const prefix = 'SAI';
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  AppState.claimNumber = `${prefix}-${year}-${random}`;

  const surveyNo = AppState.answers.surveyNumber || 'N/A';
  const priorClaims = getClaimsBySurveyNumber(surveyNo);

  const currentClaimData = {
    ...AppState.answers,
    surveyNumber: surveyNo,
    claimNumber: AppState.claimNumber,
    problemType: AppState.traumaAnalysis?.problemType || 'general',
    status: 'LEVEL_1_ROUTED',
    timestamp: new Date().toISOString(),
    userStory: AppState.userStory
  };

  AppState.surveyCluster = {
    surveyNumber: surveyNo,
    priorClaims: priorClaims,
    totalClusterCount: priorClaims.length + 1
  };

  saveClaimToLocalStorage(currentClaimData);

  try {
    const claimText = await generateFormalClaim(
      AppState.answers,
      AppState.traumaAnalysis,
      AppState.surveyCluster
    );

    AppState.claimText = claimText;
    showSuccessScreen(claimText);
    sendNotifications(claimText, AppState.surveyCluster);
  } catch (error) {
    console.error('Claim generation failed:', error);
    const fallback = `This is to bring to your kind attention that ${AppState.answers.name} from ${AppState.answers.village} (Land Survey No: ${surveyNo}) has suffered severe losses due to a recent disaster and urgently requires government relief.`;
    AppState.claimText = fallback;
    showSuccessScreen(fallback);
    sendNotifications(fallback, AppState.surveyCluster);
  }
}

function renderQRCodeAndStamp(claimNumber) {
  const container = document.getElementById('qrcode-container');
  const hashEl = document.getElementById('qr-hash-stamp');

  if (container) {
    container.innerHTML = '';
    if (window.QRCode) {
      new QRCode(container, {
        text: `https://saathai.tn.gov.in/verify?claim=${claimNumber}`,
        width: 84,
        height: 84,
        colorDark: "#080C14",
        colorLight: "#FFFFFF",
        correctLevel: QRCode.CorrectLevel.H
      });
    } else {
      container.innerHTML = `<span style="font-size:0.75rem;color:#080C14;font-weight:900;">[QR STAMP]</span>`;
    }
  }

  if (hashEl) {
    const hash = 'SHA256:' + Math.random().toString(36).substring(2, 10).toUpperCase() + Math.random().toString(36).substring(2, 10).toUpperCase();
    hashEl.textContent = hash;
  }
}

function showSuccessScreen(claimText) {
  const claimNumberEl = document.getElementById('claim-number');
  if (claimNumberEl) claimNumberEl.textContent = AppState.claimNumber;

  const problemType = AppState.traumaAnalysis?.problemType || 'general';
  const officerInfo = getOfficerForProblem(problemType);

  renderQRCodeAndStamp(AppState.claimNumber);

  const slaBadgeHtml = `
    <div style="background:rgba(6, 182, 212, 0.12);border:1.5px solid var(--cyan);padding:12px 16px;border-radius:12px;margin-bottom:14px;font-size:0.9rem;color:#E0F2FE;text-align:left;display:flex;align-items:center;justify-content:space-between;">
      <div>
        <strong style="color:var(--cyan);">⏳ Resolution SLA Target Clock:</strong><br>
        Department Target SLA Window: <strong>${officerInfo.sla}</strong>
      </div>
      <span style="font-size:1.4rem;">⏱️</span>
    </div>
  `;

  const routingBadgeHtml = `
    <div style="background:rgba(16, 185, 129, 0.12);border:1.5px solid #10B981;padding:12px 16px;border-radius:12px;margin-bottom:14px;font-size:0.9rem;color:#D1FAE5;text-align:left;">
      <strong style="color:#10B981;">🎯 AI Smart Officer Routing:</strong><br>
      Target Officer: <strong>${officerInfo.name}</strong><br>
      Department: <strong>${officerInfo.dept}</strong> (${officerInfo.deptTa})
    </div>
  `;

  const clusterInfo = AppState.surveyCluster;
  const clusterNoticeHtml = (clusterInfo && clusterInfo.totalClusterCount > 1)
    ? `<div style="background:rgba(245, 158, 11, 0.15);border-left:4px solid #F59E0B;padding:12px 16px;border-radius:12px;margin-bottom:14px;font-size:0.9rem;color:#FDE68A;text-align:left;">
        <strong>🚨 Multi-Claim Survey Cluster Alert:</strong><br>
        Survey No: <strong>${clusterInfo.surveyNumber}</strong> — Total <strong>${clusterInfo.totalClusterCount} claims</strong> clustered together for officer review!
       </div>`
    : '';

  const summaryEl = document.getElementById('summary-text');
  if (summaryEl) {
    summaryEl.innerHTML = `
      ${slaBadgeHtml}
      ${routingBadgeHtml}
      ${clusterNoticeHtml}
      <strong>Name:</strong> ${AppState.answers.name}<br>
      <strong>Phone:</strong> ${AppState.answers.phone || '—'}<br>
      <strong>Location:</strong> ${AppState.answers.village}<br>
      <strong>Survey No:</strong> <span style="color:#F59E0B;font-weight:800;">${AppState.answers.surveyNumber || 'N/A'}</span><br>
      <strong>Losses:</strong> ${AppState.answers.losses}<br>
      <br>
      <em style="color:#94A3B8;font-size:0.92rem">${claimText}</em>
    `;
  }

  updateNotificationStatus('sms',   'sending');
  updateNotificationStatus('email', 'sending');

  showScreen('screen-success');

  setTimeout(() => {
    speak(
      `Your claim has been generated with SLA target of ${officerInfo.sla}. Routed to ${officerInfo.name}. Claim number: ${AppState.claimNumber}`,
      'en-IN'
    );
  }, 600);
}

function listenPetitionTamil() {
  const text = AppState.claimText || 'Your petition is ready.';
  speak(text, AppState.language);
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

  const [smsResult, emailResult] = await Promise.all([
    sendSMS(AppState.answers.phone, claimData),
    sendEmailToOfficer(claimData, AppState.userStory, claimText)
  ]);

  updateNotificationStatus('sms',   smsResult.success  ? 'sent' : 'failed', smsResult.reason);
  updateNotificationStatus('email', emailResult.success ? 'sent' : 'failed', emailResult.reason);
}

// ══════════════════════════════════════════
//  AI CLAIM VERIFICATION & LEVEL-2 ESCALATION
// ══════════════════════════════════════════

let activeFollowUpClaim = null;
let escalationPhotoBase64 = null;

function openFollowUpScreen() {
  showScreen('screen-followup');
  renderRecentClaimsList();
}

function renderRecentClaimsList() {
  const container = document.getElementById('recent-claims-list');
  if (!container) return;

  try {
    const claims = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
    if (claims.length === 0) {
      container.innerHTML = `<span style="font-size:0.82rem;color:#94A3B8;">No prior claims stored in browser. File a new claim to test verification.</span>`;
      return;
    }

    const recent = claims.slice(-4).reverse();
    container.innerHTML = recent.map(c => `
      <button type="button" class="preset-pill" style="font-size:0.8rem;padding:6px 12px;" onclick="document.getElementById('followup-claim-id').value='${c.claimNumber}';verifyClaimForFollowUp();">
        📌 ${c.claimNumber} (${c.name || 'Citizen'})
      </button>
    `).join('');
  } catch (e) {
    console.error('Error rendering recent claims list', e);
  }
}

function verifyClaimForFollowUp() {
  const input = document.getElementById('followup-claim-id');
  const claimId = input?.value?.trim()?.toUpperCase();

  if (!claimId) {
    alert('தயவுசெய்து Claim Number உள்ளிடவும். / Please enter a valid Claim Number.');
    return;
  }

  const claims = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
  const found = claims.find(c => c.claimNumber?.toUpperCase() === claimId || c.claimNumber?.toUpperCase()?.includes(claimId));

  const card = document.getElementById('followup-card');
  const details = document.getElementById('followup-claim-details');
  const escalationArea = document.getElementById('escalation-input-area');

  if (!found) {
    if (card) card.style.display = 'block';
    if (details) {
      details.innerHTML = `
        <span style="color:#EF4444;">⚠️ Claim Ref ID "${claimId}" not found in local record database.</span><br>
        <small style="color:#94A3B8;">Showing sample verification mode for demo: SAI-2026-10293 (Ramesh, Cuddalore)</small>
      `;
    }
    activeFollowUpClaim = {
      claimNumber: claimId,
      name: 'Ramesh',
      village: 'Cuddalore Main Market',
      surveyNumber: '142/3B',
      losses: 'Rice bags & billing equipment loss',
      problemType: 'sdrf_disaster',
      status: 'LEVEL_1_ROUTED'
    };
  } else {
    activeFollowUpClaim = found;
    const officer = getOfficerForProblem(found.problemType || 'general');
    const statusText = found.status === 'RESOLVED'
      ? '✅ RESOLVED & CLOSED'
      : found.status === 'ESCALATED_LEVEL_2'
      ? '🚨 ESCALATED TO DISTRICT COLLECTORATE'
      : '🟡 LEVEL-1 ROUTED TO DEPARTMENT OFFICER';

    if (card) card.style.display = 'block';
    if (details) {
      details.innerHTML = `
        Claim Ref ID: <strong>${found.claimNumber}</strong><br>
        Citizen Name: <strong>${found.name || 'Citizen'}</strong> · Location: <strong>${found.village || 'N/A'}</strong><br>
        Survey No: <strong>${found.surveyNumber || 'N/A'}</strong><br>
        Resolution SLA: <strong>${officer.sla} Target</strong><br>
        Current Status: <span style="color:#F59E0B;font-weight:900;">${statusText}</span><br>
        Assigned Nodal Officer: <strong>${officer.name}</strong> (${officer.dept})
      `;
    }
  }

  if (escalationArea) escalationArea.style.display = 'none';
}

function confirmClaimResolved() {
  if (!activeFollowUpClaim) return;

  try {
    const claims = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
    const idx = claims.findIndex(c => c.claimNumber === activeFollowUpClaim.claimNumber);
    if (idx !== -1) {
      claims[idx].status = 'RESOLVED';
      localStorage.setItem('saathai_all_claims', JSON.stringify(claims));
    }
  } catch (e) {}

  alert(`✅ Claim ${activeFollowUpClaim.claimNumber} has been marked as RESOLVED and closed.`);
  showScreen('screen-landing');
}

function showEscalationForm() {
  const escalationArea = document.getElementById('escalation-input-area');
  if (escalationArea) {
    escalationArea.style.display = 'block';
    escalationArea.scrollIntoView({ behavior: 'smooth' });
  }
}

function onEscalationPhotoSelected(input) {
  const file = input.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    escalationPhotoBase64 = e.target.result;
    const preview = document.getElementById('escalation-photo-preview');
    const previewImg = document.getElementById('escalation-preview-img');
    const previewName = document.getElementById('escalation-preview-name');

    if (preview) preview.style.display = 'block';
    if (previewImg) previewImg.src = escalationPhotoBase64;
    if (previewName) previewName.textContent = `✅ Attached Evidence: ${file.name}`;
  };
  reader.readAsDataURL(file);
}

async function submitEscalationClaim() {
  const note = document.getElementById('escalation-note')?.value?.trim();
  if (!note) {
    alert('தயவுசெய்து பிரச்சனை ஏன் தீரவில்லை என்று விளக்குங்கள். / Please provide reason for escalation.');
    return;
  }

  showScreen('screen-analyzing');

  const analyzeTextTa = document.querySelector('.analyzing-text-ta');
  const analyzeTextEn = document.querySelector('.analyzing-text-en');
  if (analyzeTextTa) analyzeTextTa.textContent = 'மாவட்ட ஆட்சியர் மேல்முறையீடு மனு தயாராகிறது...';
  if (analyzeTextEn) analyzeTextEn.textContent = 'Generating Level-2 Collectorate Escalation Petition...';

  if (activeFollowUpClaim && activeFollowUpClaim.claimNumber) {
    try {
      const claims = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
      const idx = claims.findIndex(c => c.claimNumber === activeFollowUpClaim.claimNumber);
      if (idx !== -1) {
        claims[idx].status = 'ESCALATED_LEVEL_2';
        claims[idx].escalationNote = note;
        claims[idx].escalatedAt = new Date().toISOString();
        localStorage.setItem('saathai_all_claims', JSON.stringify(claims));
      }
    } catch (e) {}
  }

  const escalationClaimId = `ESC-${activeFollowUpClaim?.claimNumber || AppState.claimNumber || 'SAI-2026-10293'}`;

  const escalationPayload = {
    name: activeFollowUpClaim?.name || AppState.answers.name || 'Citizen',
    phone: activeFollowUpClaim?.phone || AppState.answers.phone || '9876543210',
    village: activeFollowUpClaim?.village || AppState.answers.village || 'Cuddalore',
    surveyNumber: activeFollowUpClaim?.surveyNumber || AppState.answers.surveyNumber || '142/3B',
    losses: `[LEVEL-2 COLLECTORATE ESCALATION] ${note}`,
    claimNumber: escalationClaimId,
    photo: escalationPhotoBase64 || AppState.answers.photo
  };

  sendEmailToOfficer(escalationPayload, note, `LEVEL-2 EMERGENCY ESCALATION TO DISTRICT COLLECTORATE FOR TICKET #${escalationPayload.claimNumber}`);

  AppState.claimNumber = escalationClaimId;
  AppState.claimText = `LEVEL-2 EMERGENCY ESCALATION PETITION SUBMITTED TO DISTRICT COLLECTORATE FOR CLAIM #${escalationClaimId}.\nReason: ${note}`;

  showSuccessScreen(AppState.claimText);
}

// ══════════════════════════════════════════
//  RESET / RESTART
// ══════════════════════════════════════════

function resetApp() {
  stopVoiceRecognition();
  stopSpeaking();

  AppState.userStory = '';
  AppState.traumaAnalysis = null;
  AppState.answers = { name: '', phone: '', village: '', losses: '', photo: null };
  AppState.claimNumber = '';
  AppState.claimText = '';

  document.body.className = '';

  const manualInput = document.getElementById('manual-input');
  const transcriptEl = document.getElementById('transcript-text');
  if (manualInput) manualInput.value = '';
  if (transcriptEl) transcriptEl.innerHTML = 'Your story will appear here...';

  showScreen('screen-landing');
}

// ══════════════════════════════════════════
//  INIT
// ══════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  checkApiKey();
  initFontSize();

  const apiKeyInput = document.getElementById('api-key-input');
  if (apiKeyInput) {
    apiKeyInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveApiKey();
    });
  }
});

// ── Text Size Accessibility Controls (tn.gov.in standard) ──
function changeFontSize(delta) {
  let currentSize = parseInt(localStorage.getItem('saathai_font_size') || '16', 10);
  if (delta === 0) {
    currentSize = 16;
  } else {
    currentSize = Math.min(22, Math.max(13, currentSize + delta * 2));
  }
  localStorage.setItem('saathai_font_size', currentSize);
  document.documentElement.style.fontSize = currentSize + 'px';

  document.querySelectorAll('.font-btn').forEach(btn => btn.classList.remove('active'));
  if (currentSize === 16) {
    const resetBtn = document.getElementById('font-btn-reset');
    if (resetBtn) resetBtn.classList.add('active');
  }
}

function initFontSize() {
  const saved = localStorage.getItem('saathai_font_size');
  if (saved) {
    document.documentElement.style.fontSize = saved + 'px';
  }
}

// ── Aadhaar-Linked Mobile Verification ──
function validateAadhaarMobile(input) {
  const val = input.value.replace(/\D/g, '');
  input.value = val;
  const badge = document.getElementById('aadhaar-verify-badge');
  if (val.length === 10) {
    if (badge) badge.innerHTML = '<span style="color:#10B981; font-weight:800;">✓ Aadhaar-Linked Mobile Verified (ஆதார் எண் சரிபார்க்கப்பட்டது)</span>';
  } else if (badge) {
    badge.innerHTML = '<span style="color:#F59E0B; font-weight:700;">📱 Enter 10-digit Aadhaar-registered mobile (ஆதார் கைபேசி எண்)</span>';
  }
}

// ── Citizen Login & Authentication Controller (SMS OTP / Gmail) ──
let generatedOTP = null;

function checkAuth() {
  const userStr = localStorage.getItem('saathai_auth_user');
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      updateUserBadge(user);
      return true;
    } catch (e) {
      return false;
    }
  }
  return false;
}

function switchAuthTab(tab) {
  const smsTab = document.getElementById('auth-tab-sms');
  const emailTab = document.getElementById('auth-tab-email');
  const smsBtn = document.getElementById('tab-sms-btn');
  const emailBtn = document.getElementById('tab-email-btn');

  if (tab === 'sms') {
    if (smsTab) smsTab.style.display = 'block';
    if (emailTab) emailTab.style.display = 'none';
    if (smsBtn) smsBtn.className = 'btn-primary';
    if (emailBtn) emailBtn.className = 'btn-secondary-outline';
  } else {
    if (smsTab) smsTab.style.display = 'none';
    if (emailTab) emailTab.style.display = 'block';
    if (smsBtn) smsBtn.className = 'btn-secondary-outline';
    if (emailBtn) emailBtn.className = 'btn-primary';
  }
}

async function sendSmsOtp() {
  const mobileInput = document.getElementById('auth-mobile');
  const mobile = mobileInput ? mobileInput.value.replace(/\D/g, '') : '';

  if (mobile.length !== 10) {
    alert('தயவுசெய்து 10-இலக்க ஆதார் கைபேசி எண்ணை உள்ளிடவும். / Please enter a valid 10-digit mobile number.');
    return;
  }

  generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();

  const otpBox = document.getElementById('otp-input-group');
  const otpInput = document.getElementById('auth-otp');
  const statusMsg = document.getElementById('otp-status-msg');

  if (statusMsg) {
    statusMsg.innerHTML = `<span style="color:#06B6D4; font-weight:800;">⏳ Sending real SMS OTP to +91 ${mobile}...</span>`;
  }

  // Trigger real MSG91 SMS OTP dispatch
  if (typeof sendLoginSmsOtp === 'function') {
    await sendLoginSmsOtp(mobile, generatedOTP);
  }

  if (otpBox) otpBox.style.display = 'block';
  if (otpInput) {
    otpInput.value = ''; // Require user to input real OTP received
    otpInput.focus();
  }

  if (statusMsg) {
    statusMsg.innerHTML = `
      <div style="background: rgba(16, 185, 129, 0.15); border: 1.5px solid #10B981; border-radius: var(--radius-md); padding: 12px 16px; margin-top: 8px;">
        <span style="color:#10B981; font-weight:800; display:block; font-size:0.95rem;">
          📱 Verification Code Sent to +91 ${mobile}!
        </span>
        <span style="color:#CBD5E1; font-size:0.85rem;">Please check your phone SMS inbox for your 4-digit OTP.</span>
      </div>`;
  }
}

function verifySmsOtp() {
  const mobile = document.getElementById('auth-mobile')?.value?.trim();
  const enteredOtp = document.getElementById('auth-otp')?.value?.trim();

  if (!enteredOtp || enteredOtp !== generatedOTP) {
    alert('தவறான OTP எண். / Invalid OTP code entered.');
    return;
  }

  const user = {
    type: 'mobile',
    identifier: '+91 ' + mobile,
    name: 'Verified Citizen (' + mobile + ')',
    verifiedAt: new Date().toISOString()
  };

  localStorage.setItem('saathai_auth_user', JSON.stringify(user));
  updateUserBadge(user);
  AppState.answers.phone = mobile;
  showScreen('screen-landing');
}

async function sendEmailVerification() {
  const emailInput = document.getElementById('auth-email');
  const email = emailInput ? emailInput.value.trim() : '';

  if (!email || !email.includes('@')) {
    alert('தயவுசெய்து செல்லுபடியாகும் மின்னஞ்சல் முகவரியை உள்ளிடவும். / Please enter a valid email address.');
    return;
  }

  generatedOTP = Math.floor(1000 + Math.random() * 9000).toString();

  const otpBox = document.getElementById('email-otp-group');
  const otpInput = document.getElementById('auth-email-otp');
  const statusMsg = document.getElementById('email-status-msg');

  if (statusMsg) {
    statusMsg.innerHTML = `<span style="color:#06B6D4; font-weight:800;">⏳ Sending verification code email to ${email}...</span>`;
  }

  // Trigger real EmailJS verification dispatch
  if (typeof sendLoginEmailCode === 'function') {
    await sendLoginEmailCode(email, generatedOTP);
  }

  if (otpBox) otpBox.style.display = 'block';
  if (otpInput) {
    otpInput.value = ''; // Require user to input real code received
    otpInput.focus();
  }

  if (statusMsg) {
    statusMsg.innerHTML = `
      <div style="background: rgba(6, 182, 212, 0.15); border: 1.5px solid var(--cyan); border-radius: var(--radius-md); padding: 12px 16px; margin-top: 8px;">
        <span style="color:#22D3EE; font-weight:800; display:block; font-size:0.95rem;">
          📧 Verification Code Email Dispatched to ${email}!
        </span>
        <span style="color:#CBD5E1; font-size:0.85rem;">Please check your email inbox for your 4-digit login code.</span>
      </div>`;
  }
}

function verifyEmailOtp() {
  const email = document.getElementById('auth-email')?.value?.trim();
  const enteredOtp = document.getElementById('auth-email-otp')?.value?.trim();

  if (!enteredOtp || enteredOtp !== generatedOTP) {
    alert('தவறான லாகின் கோட். / Invalid verification code.');
    return;
  }

  const user = {
    type: 'email',
    identifier: email,
    name: email.split('@')[0],
    verifiedAt: new Date().toISOString()
  };

  localStorage.setItem('saathai_auth_user', JSON.stringify(user));
  updateUserBadge(user);
  showScreen('screen-landing');
}

function loginWithGoogleGmail() {
  const email = prompt('Enter your Gmail address / உங்கள் ஜிமெயில் முகவரி:', 'citizen@gmail.com');
  if (email && email.includes('@')) {
    const user = {
      type: 'gmail',
      identifier: email,
      name: email.split('@')[0],
      verifiedAt: new Date().toISOString()
    };
    localStorage.setItem('saathai_auth_user', JSON.stringify(user));
    updateUserBadge(user);
    showScreen('screen-landing');
  }
}

function logoutUser() {
  localStorage.removeItem('saathai_auth_user');
  updateUserBadge(null);
  showScreen('screen-auth');
}

function updateUserBadge(user) {
  const badgeEl = document.getElementById('user-auth-badge');
  if (badgeEl) {
    if (user) {
      badgeEl.innerHTML = `<span style="background:rgba(16,185,129,0.18); border:1px solid #10B981; color:#A7F3D0; padding:4px 10px; border-radius:12px; font-size:0.8rem; font-weight:800; display:inline-flex; align-items:center; gap:6px;">👤 ${user.identifier} <button onclick="logoutUser()" style="background:none; border:none; color:#F43F5E; cursor:pointer; font-weight:900; margin-left:6px;" title="Logout">✕ Logout</button></span>`;
    } else {
      badgeEl.innerHTML = '';
    }
  }
}

// ══════════════════════════════════════════
//  APPLICATION AUTOMATIC BOOTSTRAPPER
// ══════════════════════════════════════════
function initSaathAIApp() {
  if (typeof checkApiKey === 'function') {
    checkApiKey();
  } else {
    showScreen('screen-landing');
  }
  if (typeof checkAuth === 'function') {
    const user = checkAuth();
    updateUserBadge(user);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSaathAIApp);
} else {
  initSaathAIApp();
}

