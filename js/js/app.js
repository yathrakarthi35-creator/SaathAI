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

// ── DEMO PRESETS: 16 AI PROBLEM DETECTION CATEGORIES ──
const DEMO_PRESETS = {
  sdrf_disaster: {
    title: '1. SDRF Disaster Relief (Flood Loss)',
    story: "என் கடை கடலூரில் 3 அடி வெள்ளத்தில் மூழ்கியது. ₹50,000 மதிப்பிலான அரிசி, சர்க்கரை மூட்டைகள் மற்றும் பில்லிங் இயந்திரம் முற்றிலும் நஷ்டமானது. நில அளவை எண் 142/3B.",
    answers: { name: 'Ramesh', phone: '9876543210', village: 'Cuddalore', surveyNumber: '142/3B', losses: 'Rice bags, sugar stock, billing equipment (₹50,000)' }
  },
  ration_card: {
    title: '2. Ration Card & PDS Member Correction',
    story: "என் கணவர் இறந்து 2 வருடங்கள் ஆகிறது. மதுரை ரேஷன் கார்டில் அவர் பெயர் நீக்கப்படவில்லை. எனக்கு விதவை ஓய்வூதியம் ₹1,000 மற்றும் ரேஷன் அரிசி கிடைக்கவில்லை.",
    answers: { name: 'Lakshmi', phone: '9843215678', village: 'Madurai', surveyNumber: 'Patta 882/A', losses: 'PDS Widow pension share & monthly grain quota blocked' }
  },
  pension: {
    title: '3. Old Age & Widow Monthly Pension Claim',
    story: "எனக்கு வயது 67. என் கணவர் மறைந்த பிறகு 3 ஆண்டுகளாக ₹1,000 விதவை மற்றும் முதியோர் உதவித்தொகை கோரி மனு அளித்தும் இதுவரை வரவில்லை.",
    answers: { name: 'Selvi', phone: '9443218765', village: 'Salem', surveyNumber: 'Door 45/A', losses: 'Old Age & Widow Monthly Pension ₹1,000 unpaid for 3 years' }
  },
  mnrega: {
    title: '4. MNREGA 100-Day Unpaid Wage Dispute',
    story: "நான் 100 நாள் வேலை திட்டத்தில் 48 நாட்கள் பணிபுரிந்தேன். ஆனால் எனது வங்கிக் கணக்கில் 20 நாட்களுக்கான ஊதியம் மட்டுமே வரவு வைக்கப்பட்டுள்ளது.",
    answers: { name: 'Murugan', phone: '9786543210', village: 'Tiruvannamalai', surveyNumber: 'NREGA Card #8841', losses: 'MNREGA unpaid wages for 28 days of manual labor' }
  },
  electricity: {
    title: '5. TANGEDCO Faulty Electricity Bill Dispute',
    story: "ஒரு கூரை வீட்டிற்கு மின்சார வாரியம் ₹14,000 பில் அனுப்பியுள்ளது. மீட்டர் கோளாறு குறித்து மின்வாரியத்தில் புகார் செய்தும் சரிசெய்யவில்லை.",
    answers: { name: 'Meena', phone: '9884012345', village: 'Chennai (TANGEDCO)', surveyNumber: 'EB Consumer #4021', losses: 'Faulty TANGEDCO electricity meter bill dispute (₹14,000)' }
  },
  patta: {
    title: '6. Land Patta Mutation & Name Transfer',
    story: "என் தந்தை இறந்து 8 ஆண்டுகள் ஆகிறது. வாரிசு சான்றிதழ் சமர்ப்பித்தும் நிலப் பட்டா இன்னும் என் தந்தையின் பெயரிலேயே உள்ளது. பட்டா மாறுதல் கோருகிறேன்.",
    answers: { name: 'Krishnan', phone: '9442156789', village: 'Trichy', surveyNumber: 'Survey No 408/2B', losses: 'Pending Patta Name Mutation stuck for 8 years' }
  },
  certificate: {
    title: '7. Caste & Community Certificate Application',
    story: "நான் முதல் தலைமுறை கல்லூரி மாணவி. சாதிச் சான்றிதழ் வழங்காததால் என் அரசு கல்வி உதவித்தொகை முடங்கியுள்ளது. VAO சான்றளித்தும் சான்றிதழ் கிடைக்கவில்லை.",
    answers: { name: 'Priya', phone: '9791023456', village: 'Vellore', surveyNumber: 'Application #CC881', losses: 'Blocked College Scholarship due to missing Community Certificate' }
  },
  hospital: {
    title: '8. Primary Health Centre (PHC) Grievance',
    story: "ஈரோடு ஆரம்ப சுகாதார நிலையத்தில் அசல் ஆதார் அட்டை அச்சிட்டு கொண்டு வரவில்லை என்று கூறி எனக்கு அவசர சிகிச்சை அளிக்க மறுத்து திருப்பி அனுப்பினர்.",
    answers: { name: 'Baskaran', phone: '9842712345', village: 'Erode (PHC)', surveyNumber: 'Aadhaar #4821', losses: 'Denied emergency treatment at Primary Health Centre (PHC)' }
  },
  school_meals: {
    title: '9. Government School Mid-Day Meal Grievance',
    story: "எங்கள் ஊராட்சி ஒன்றிய தொடக்கப் பள்ளியில் கடந்த 3 வாரங்களாக சத்துணவு சமைக்கப்படவில்லை. குழந்தைகள் பசியோடு திரும்புகின்றனர்.",
    answers: { name: 'Kavitha', phone: '9488012345', village: 'Dindigul', surveyNumber: 'School Udise #3302', losses: 'Mid-Day Meal scheme stopped for 3 weeks affecting 120 children' }
  },
  water_supply: {
    title: '10. Piped Drinking Water Supply Shutdown',
    story: "எங்கள் கிராமத்தில் கடந்த 11 நாட்களாக குடிநீர் விநியோகம் முற்றிலும் நிறுத்தப்பட்டுள்ளது. வாய்மொழி புகார்களை ஊராட்சி நிர்வாகம் புறக்கணிக்கிறது.",
    answers: { name: 'Anand', phone: '9787012345', village: 'Nagapattinam', surveyNumber: 'Ward 4 Tap', losses: 'Piped drinking water supply shut down for 11 consecutive days' }
  },
  road_damage: {
    title: '11. Monsoon Pothole & Road Repair Petition',
    story: "திருநெல்வேலி கிராமத்தில் எங்கள் ஊர் பிரதான சாலை மழைக்காலத்தில் முற்றிலும் குழி விழுந்து சேதமடைந்துள்ளது. ஆம்புலன்ஸ் வர முடியவில்லை. 2 வருடங்களாக புகார் அளித்தும் நடவடிக்கை இல்லை.",
    answers: { name: 'Selvam', phone: '9789012345', village: 'Tirunelveli', surveyNumber: 'Survey 204/1', losses: 'Village road impassable, medical emergency access blocked' }
  },
  bridge_culvert: {
    title: '12. Collapsed Culvert / Bridge Repair',
    story: "தஞ்சாவூர் கிராமத்தில் சிமெண்ட் பாலம் உடைந்து 3 வருடங்களாக துண்டிக்கப்பட்டுள்ளது. ஒவ்வொரு மழையிலும் சந்தைக்கு செல்ல முடிவதில்லை. நில அளவை எண் 142/3B.",
    answers: { name: 'Kumar', phone: '9654321098', village: 'Thanjavur', surveyNumber: '142/3B', losses: 'Collapsed culvert bridge cutting off 400 families' }
  },
  street_lights: {
    title: '13. Street Lighting Failure & Public Safety',
    story: "எங்கள் தெருவில் 8 மின்விளக்குகள் எரியாமல் 6 மாதங்களாக இருளில் மூழ்கியுள்ளது. பெண்கள் மற்றும் பள்ளி குழந்தைகள் இரவில் அச்சத்துடன் நடக்கின்றனர்.",
    answers: { name: 'Prabhavathi', phone: '9843812345', village: 'Villupuram', surveyNumber: 'Pole 12-20', losses: '8 non-functional streetlights creating safety hazard for 6 months' }
  },
  bus_routes: {
    title: '14. Rural Public Bus Route Reinstatement',
    story: "எங்கள் கிராமத்திற்கு வந்து சென்ற அரசு பேருந்து வழித்தடம் நிறுத்தி 18 மாதங்கள் ஆகிறது. தொழிலாளர்கள் 12 கி.மீ நடந்தே செல்கின்றனர்.",
    answers: { name: 'Ravi', phone: '9790012345', village: 'Krishnagiri', surveyNumber: 'Route #52B', losses: 'Cancelled rural government bus route forcing 12km walking daily' }
  },
  pond_tank: {
    title: '15. Village Irrigation Tank Desilting',
    story: "எங்கள் ஊர் பாசனக் குளம் ஆகாயத்தாமரை மற்றும் வண்டல் மண்ணால் நிறைந்து பாசனத்திற்கு பயன்படவில்லை. தூர்வார அதிகாரிகளிடம் கோரிக்கை வைக்கிறேன்.",
    answers: { name: 'Palani', phone: '9443112345', village: 'Madurai', surveyNumber: 'Tank Survey #801', losses: 'Choked village irrigation tank needing urgent desilting' }
  },
  community_hall: {
    title: '16. Community Hall Roof & Burial Wall Repair',
    story: "எங்கள் கிராம சமுதாயக் கூடத்தின் கூரை இடிந்து 14 மாதங்கள் ஆகிறது. மயானத்திற்கு சுவரில்லாததால் விலங்குகள் நுழைகின்றன. உடனடியாக பழுதுபார்க்கவும்.",
    answers: { name: 'Valli', phone: '9842212345', village: 'Coimbatore', surveyNumber: 'Panchayat Hall #2', losses: 'Collapsed community hall roof and un-walled burial ground' }
  }
};

// Aliases for backward compatibility
DEMO_PRESETS.ramesh = DEMO_PRESETS.sdrf_disaster;
DEMO_PRESETS.lakshmi = DEMO_PRESETS.ration_card;
DEMO_PRESETS.selvam = DEMO_PRESETS.road_damage;
DEMO_PRESETS.kumar = DEMO_PRESETS.bridge_culvert;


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

// ══════════════════════════════════════════
//  SINGLE-PAGE GOVERNMENT FORM LAYOUT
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
    severe:   { label: '💔 Severe Distress',  class: 'distress-severe' }
  };
  const badge = badgeConfig[distress] || badgeConfig.moderate;

  const answers = AppState.answers || {};

  container.innerHTML = `
    <!-- Official Government Header -->
    <div style="background: linear-gradient(135deg, #1E3A8A, #1E40AF); color: white; border-radius: 14px; padding: 18px 20px; margin-bottom: 20px; box-shadow: 0 4px 15px rgba(30, 58, 138, 0.25); text-align: left;">
      <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="font-size: 2.2rem;">🏛️</span>
          <div>
            <h3 style="margin: 0; font-size: 1.25rem; font-weight: 800;">தமிழ்நாடு அரசு — அதிகாரபூர்வ மனு வடிவம்</h3>
            <p style="margin: 2px 0 0 0; font-size: 0.85rem; opacity: 0.9;">Government of Tamil Nadu — Official Relief & Grievance Petition</p>
          </div>
        </div>
        <span class="distress-badge ${badge.class}" style="font-size: 0.8rem; margin: 0;">${badge.label}</span>
      </div>
    </div>

    <!-- Empathy Card -->
    <div class="empathy-card" style="margin-bottom: 20px;">
      <p class="empathy-label">💚 நாங்கள் உங்களுடன் இருக்கிறோம் / We are with you</p>
      <p class="empathy-message">${analysis?.empathyMessage_ta || 'நான் உங்கள் கதையை கேட்டேன். உங்கள் மனு தயார் செய்கிறோம்.'}</p>
      <p class="empathy-message-en">${analysis?.empathyMessage_en || 'I have heard your story. We are preparing your official petition.'}</p>
    </div>

    <!-- Global Voice Assistant Banner -->
    <div style="background: #EEF2FF; border: 1.5px solid #818CF8; border-radius: 12px; padding: 14px; margin-bottom: 20px; text-align: center;">
      <button class="answer-voice-btn" style="width: 100%; margin: 0; background: linear-gradient(135deg, #4F46E5, #4338CA); color: white; padding: 12px; border-radius: 8px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 10px;" onclick="startBulkVoiceFormFill()">
        <span style="font-size: 1.3rem;">🎤</span>
        <div>
          <span>குரல் வழியே படிவம் நிரப்புங்கள் / Fill Form via Voice Dictation</span>
        </div>
      </button>
    </div>

    <!-- Single Page Unified Form Card -->
    <div class="question-card" style="padding: 24px; border-radius: 16px; background: #FFFFFF; border: 1.5px solid #CBD5E1; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: left;">

      <!-- SECTION 1: APPLICANT DETAILS -->
      <div style="border-bottom: 2px solid #F1F5F9; padding-bottom: 16px; margin-bottom: 18px;">
        <h4 style="margin: 0 0 12px 0; color: #1E293B; font-weight: 800; font-size: 1rem; display: flex; align-items: center; gap: 8px;">
          <span>👤</span> 1. மனுதாரர் விவரங்கள் / Applicant Information
        </h4>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
          <div>
            <label style="display: block; font-weight: 700; font-size: 0.85rem; color: #334155; margin-bottom: 4px;">
              பெயர் / Full Name <span style="color: #EF4444;">*</span>
            </label>
            <input type="text" id="form-name" class="answer-input" placeholder="உங்கள் பெயர் / Your Name" value="${answers.name || ''}" oninput="AppState.answers.name = this.value" style="width: 100%; padding: 10px; border-radius: 8px; border: 1.5px solid #CBD5E1; font-weight: 600;" />
          </div>

          <div>
            <label style="display: block; font-weight: 700; font-size: 0.85rem; color: #334155; margin-bottom: 4px;">
              தொலைபேசி எண் / Mobile Number <span style="color: #EF4444;">*</span>
            </label>
            <input type="tel" id="form-phone" class="answer-input" placeholder="10 இலக்க மொபைல் எண் / 10-digit Phone" value="${answers.phone || ''}" oninput="AppState.answers.phone = this.value" style="width: 100%; padding: 10px; border-radius: 8px; border: 1.5px solid #CBD5E1; font-weight: 600;" />
          </div>
        </div>
      </div>

      <!-- SECTION 2: LOCATION & SURVEY DETAILS -->
      <div style="border-bottom: 2px solid #F1F5F9; padding-bottom: 16px; margin-bottom: 18px;">
        <h4 style="margin: 0 0 12px 0; color: #1E293B; font-weight: 800; font-size: 1rem; display: flex; align-items: center; gap: 8px;">
          <span>🏛️</span> 2. மாவட்டம் & நில பதிவேடு / Location & Survey Info
        </h4>

        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;">
          <div>
            <label style="display: block; font-weight: 700; font-size: 0.85rem; color: #334155; margin-bottom: 4px;">
              தமிழ்நாடு 38 மாவட்டங்கள் / TN District <span style="color: #EF4444;">*</span>
            </label>
            <select id="form-district" class="answer-input" style="width: 100%; padding: 10px; border-radius: 8px; border: 1.5px solid #CBD5E1; font-weight: 600; background: #FFF;" onchange="updateFormLocation()">
              <option value="">-- Select TN District --</option>
              ${TN_DISTRICTS.map(d => `<option value="${d}" ${(answers.village && answers.village.includes(d)) ? 'selected' : ''}>${d}</option>`).join('')}
            </select>
          </div>

          <div>
            <label style="display: block; font-weight: 700; font-size: 0.85rem; color: #334155; margin-bottom: 4px;">
              கிராமம் / நகரம் / Village or Town <span style="color: #EF4444;">*</span>
            </label>
            <input type="text" id="form-village" class="answer-input" placeholder="கிராமம் / நகரம் / Town" value="${answers.village || ''}" oninput="AppState.answers.village = this.value" style="width: 100%; padding: 10px; border-radius: 8px; border: 1.5px solid #CBD5E1; font-weight: 600;" />
          </div>
        </div>

        <div style="margin-top: 12px;">
          <label style="display: block; font-weight: 700; font-size: 0.85rem; color: #334155; margin-bottom: 4px;">
            நில / கடை அளவை எண் / Survey No. or Patta No. <span style="color: #EF4444;">*</span>
          </label>
          <input type="text" id="form-survey" class="answer-input" placeholder="e.g. Survey No. 142/3B அல்லது பட்டா எண்..." value="${answers.surveyNumber || ''}" oninput="AppState.answers.surveyNumber = this.value" style="width: 100%; padding: 10px; border-radius: 8px; border: 1.5px solid #CBD5E1; font-weight: 600; color: #B45309;" />
        </div>
      </div>

      <!-- SECTION 3: GRIEVANCE & LOSS DETAILS -->
      <div style="border-bottom: 2px solid #F1F5F9; padding-bottom: 16px; margin-bottom: 18px;">
        <h4 style="margin: 0 0 12px 0; color: #1E293B; font-weight: 800; font-size: 1rem; display: flex; align-items: center; gap: 8px;">
          <span>📦</span> 3. இழப்புகள் & பிரச்சனை விவரம் / Loss & Damage Details
        </h4>

        <div>
          <label style="display: block; font-weight: 700; font-size: 0.85rem; color: #334155; margin-bottom: 4px;">
            விவரங்கள் / Describe Loss or Complaint <span style="color: #EF4444;">*</span>
          </label>
          <textarea id="form-losses" class="answer-input" rows="3" placeholder="என்னென்ன இழந்தீர்கள்? / Describe what happened..." oninput="AppState.answers.losses = this.value" style="width: 100%; padding: 10px; border-radius: 8px; border: 1.5px solid #CBD5E1; font-weight: 600; font-family: inherit;">${answers.losses || ''}</textarea>
        </div>
      </div>

      <!-- SECTION 4: PHOTO UPLOAD -->
      <div style="margin-bottom: 20px;">
        <h4 style="margin: 0 0 12px 0; color: #1E293B; font-weight: 800; font-size: 1rem; display: flex; align-items: center; gap: 8px;">
          <span>📸</span> 4. புகைப்பட சான்று / Photo Evidence (Optional)
        </h4>

        <div class="photo-upload-area" id="photo-upload-area" style="border: 2px dashed #94A3B8; background: #F8FAFC; border-radius: 10px; padding: 16px; text-align: center; cursor: pointer;" onclick="document.getElementById('photo-input').click()">
          <div class="photo-upload-icon" style="font-size: 1.8rem;">📷</div>
          <p class="photo-upload-text" style="margin: 4px 0 0 0; font-weight: 700; font-size: 0.9rem;">புகைப்படம் பதிவேற்ற அழுத்தவும்</p>
          <p class="photo-upload-subtext" style="margin: 2px 0 0 0; font-size: 0.8rem; color: #64748B;">Upload photo of damage &nbsp;·&nbsp; Optional</p>
          <input type="file" id="photo-input" accept="image/*" onchange="onPhotoSelected(this)" style="display:none">
        </div>

        <div id="photo-preview" style="display:${answers.photo ? 'block' : 'none'}; margin-top:10px; text-align:center">
          <img id="photo-preview-img" src="${answers.photo || ''}" style="max-width:100%; max-height:180px; border-radius:8px; border:2px solid #E7E5E4; object-fit:cover">
          <p id="photo-preview-name" style="font-size:0.8rem; color:#059669; margin-top:4px; font-weight:700;">${answers.photo ? '✅ Photo attached' : ''}</p>
        </div>
      </div>

      <!-- ACTION BUTTONS -->
      <div style="display: flex; gap: 12px; margin-top: 24px;">
        <button class="btn-secondary-outline" style="flex: 1; padding: 14px; font-weight: 700; font-size: 0.95rem; border-radius: 10px;" onclick="resetApp()">
          ← முகப்பு / Home
        </button>
        <button class="btn-primary" style="flex: 2; padding: 14px; font-weight: 800; font-size: 1.05rem; border-radius: 10px; background: linear-gradient(135deg, #10B981, #059669);" onclick="submitSinglePageForm()">
          ✓ அதிகாரபூர்வ மனு தாக்கல் செய் / Submit Petition
        </button>
      </div>

    </div>
  `;

  // Auto-speak form instruction if high/severe distress
  if (distress === 'high' || distress === 'severe') {
    const isTam = AppState.language === 'ta-IN';
    const voiceMsg = isTam
      ? 'உங்கள் அதிகாரபூர்வ மனு வடிவம் தயார் நிலையில் உள்ளது. விவரங்களை சரிபார்த்து சமர்ப்பிக்கவும்.'
      : 'Your official petition form is ready. Please review details and submit.';
    setTimeout(() => speak(voiceMsg, isTam ? 'ta-IN' : 'en-IN'), 500);
  }
}

function updateFormLocation() {
  const distSelect = document.getElementById('form-district');
  const villInput = document.getElementById('form-village');
  if (distSelect && distSelect.value && villInput) {
    if (!villInput.value.includes(distSelect.value)) {
      villInput.value = distSelect.value + (villInput.value ? ' - ' + villInput.value : '');
      AppState.answers.village = villInput.value;
    }
  }
}

function startBulkVoiceFormFill() {
  const isTam = AppState.language === 'ta-IN';
  speak(isTam ? 'உங்கள் விவரங்களை சொல்லுங்கள், நான் படிவத்தில் நிரப்புகிறேன்...' : 'Speak your details, I will fill the form...', isTam ? 'ta-IN' : 'en-IN');
  startVoiceRecognition(
    AppState.language,
    (text) => {
      const lossesInput = document.getElementById('form-losses');
      if (lossesInput) {
        lossesInput.value = text;
        AppState.answers.losses = text;
      }
    },
    null
  );
}

function submitSinglePageForm() {
  const name = document.getElementById('form-name')?.value?.trim();
  const phone = document.getElementById('form-phone')?.value?.trim();
  const village = document.getElementById('form-village')?.value?.trim();
  const surveyNumber = document.getElementById('form-survey')?.value?.trim();
  const losses = document.getElementById('form-losses')?.value?.trim();

  if (!name || !village || !losses) {
    alert('தயவுசெய்து பெயர், இடம் மற்றும் இழப்புகள் விவரங்களை நிரப்பவும். / Please fill Name, Village, and Losses details.');
    return;
  }

  AppState.answers.name = name;
  AppState.answers.phone = phone || '';
  AppState.answers.village = village;
  AppState.answers.surveyNumber = surveyNumber || 'N/A';
  AppState.answers.losses = losses;

  generateClaim();
}



// ── Previous question navigation ──────────
function prevQuestion() {
  stopVoiceRecognition();
  answerRecording = false;
  if (AppState.currentQuestion > 0) {
    AppState.currentQuestion--;
    renderCurrentQuestion(AppState.traumaAnalysis);
  } else {
    resetApp();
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

  // Speak confirmation in selected language (Tamil or English)
  const isTamil = AppState.language === 'ta-IN';
  const confirmationMsg = isTamil
    ? `உங்கள் கதை பதிவாகிவிட்டது. உங்கள் மனு ${officerInfo.deptTa} அதிகாரி ${officerInfo.name}-க்கு அனுப்பப்பட்டுள்ளது. உங்கள் claim number: ${AppState.claimNumber}`
    : `Your story has been recorded. Your petition has been routed to ${officerInfo.name} at ${officerInfo.dept}. Your claim reference ID is ${AppState.claimNumber}`;

  setTimeout(() => {
    speak(confirmationMsg, isTamil ? 'ta-IN' : 'en-IN');
  }, 600);
}

function listenPetitionTamil() {
  const isTamil = AppState.language === 'ta-IN';
  const text = AppState.claimText || (isTamil ? 'உங்கள் மனு தயார் நிலையில் உள்ளது.' : 'Your petition is ready.');
  speak(text, isTamil ? 'ta-IN' : 'en-IN');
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

// ══════════════════════════════════════════
//  FOLLOW-UP & CLAIM ESCALATION SYSTEM
// ══════════════════════════════════════════

let activeFollowUpClaim = null;
let escalationPhotoBase64 = null;

function openFollowUpScreen() {
  showScreen('screen-followup');

  // Load recent claims from localStorage into quick selector
  const listEl = document.getElementById('recent-claims-list');
  if (listEl) {
    try {
      const allClaims = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
      if (allClaims.length === 0) {
        listEl.innerHTML = '<span style="color:#94A3B8;font-size:0.8rem">முந்தைய மனுக்கள் ஏதும் இல்லை / No prior claims stored locally.</span>';
      } else {
        listEl.innerHTML = allClaims.slice(-4).reverse().map(c => `
          <button style="background:#EEF2FF;border:1px solid #C7D2FE;color:#3730A3;font-weight:700;font-size:0.8rem;padding:4px 8px;border-radius:6px;cursor:pointer;" onclick="selectClaimForFollowUp('${c.claimNumber}')">
            📋 ${c.claimNumber} (${c.name || 'Complainant'})
          </button>
        `).join('');
      }
    } catch {
      listEl.innerHTML = '';
    }
  }

  // Speak voice instruction in Tamil
  setTimeout(() => {
    speak('உங்கள் மனுவின் நிலையை அறிய, Claim Number-ஐ உள்ளிடுங்கள் அல்லது தேர்வு செய்யுங்கள்.', 'ta-IN');
  }, 400);
}

function selectClaimForFollowUp(claimId) {
  const input = document.getElementById('followup-claim-id');
  if (input) input.value = claimId;
  verifyClaimForFollowUp();
}

function verifyClaimForFollowUp() {
  const input = document.getElementById('followup-claim-id');
  const claimId = input?.value?.trim();

  if (!claimId) {
    alert('தயவுசெய்து Claim Number-ஐ உள்ளிடுங்கள் / Please enter a valid Claim Number.');
    return;
  }

  // Look up in stored claims or generate fallback claim object
  const allClaims = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
  let found = allClaims.find(c => c.claimNumber && c.claimNumber.trim().toLowerCase() === claimId.toLowerCase());

  if (!found) {
    // If not found in localStorage, create demo verification object
    found = {
      claimNumber: claimId,
      name: 'Ramesh',
      village: 'Cuddalore',
      surveyNumber: '142/3B',
      losses: 'Rice bags and sugar inventory',
      problemType: 'sdrf_disaster',
      phone: '9876543210'
    };
  }

  activeFollowUpClaim = found;

  const card = document.getElementById('followup-card');
  const details = document.getElementById('followup-claim-details');
  const escInputArea = document.getElementById('escalation-input-area');

  if (escInputArea) escInputArea.style.display = 'none';

  if (details) {
    details.innerHTML = `
      #${found.claimNumber} · ${found.name} (${found.village})<br>
      <span style="font-size:0.85rem;font-weight:600;color:#475569;">நில அளவை எண்: <strong>${found.surveyNumber || 'N/A'}</strong> · இழப்பு: ${found.losses}</span>
    `;
  }

  if (card) card.style.display = 'block';

  // Speak AI verification question in Tamil
  speak(
    `மனு எண் ${found.claimNumber}. ${found.name}, உங்கள் பிரச்சனை அதிகாரிகளால் தீர்க்கப்பட்டுவிட்டதா?`,
    'ta-IN'
  );
}

function confirmClaimResolved() {
  if (!activeFollowUpClaim) return;

  // Send resolution email
  sendResolutionEmail(activeFollowUpClaim);

  // Update status in localStorage
  try {
    const allClaims = JSON.parse(localStorage.getItem('saathai_all_claims') || '[]');
    const idx = allClaims.findIndex(c => c.claimNumber === activeFollowUpClaim.claimNumber);
    if (idx !== -1) {
      allClaims[idx].status = 'RESOLVED';
      localStorage.setItem('saathai_all_claims', JSON.stringify(allClaims));
    }
  } catch (e) { console.error(e); }

  const card = document.getElementById('followup-card');
  if (card) {
    card.innerHTML = `
      <div style="text-align:center;padding:24px 12px;">
        <div style="font-size:3.5rem;margin-bottom:8px;">🟢</div>
        <h2 style="color:#065F46;font-weight:900;font-size:1.5rem;margin-bottom:6px;">மனு தீர்க்கப்பட்டது! (Claim Resolved)</h2>
        <p style="color:#047857;font-size:1rem;font-weight:700;margin-bottom:12px;">
          மகிழ்ச்சி! உங்கள் மனு #${activeFollowUpClaim.claimNumber} வெற்றிகரமாக முடித்து வைக்கப்பட்டது.
        </p>
        <p style="color:#064E3B;font-size:0.88rem;background:#D1FAE5;border:1px solid #6EE7B7;padding:10px;border-radius:8px;">
          Resolution Notice dispatched to Officer & District Collector.
        </p>
        <button class="btn-primary" style="margin-top:16px;background:#059669;" onclick="showScreen('screen-landing')">
          ✓ முகப்பு பக்கத்திற்கு செல்ல / Home
        </button>
      </div>
    `;
  }

  speak('மிக்க மகிழ்ச்சி! உங்கள் மனு வெற்றிகரமாக தீர்க்கப்பட்டு முடித்து வைக்கப்பட்டது. நன்றி!', 'ta-IN');
}

function showEscalationForm() {
  const escInputArea = document.getElementById('escalation-input-area');
  if (escInputArea) escInputArea.style.display = 'block';

  speak(
    'வருந்துகிறோம். தயவுசெய்து தீர்க்கப்படாத பிரச்சனையின் புதிய புகைப்படத்தை பதிவேற்றுங்கள். உங்கள் மனு மாவட்ட ஆட்சியருக்கு உடனடியாக அனுப்பப்படும்.',
    'ta-IN'
  );
}

function onEscalationPhotoSelected(input) {
  const file = input.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    alert('புகைப்பட அளவு 2MB-க்கு குறைவாக இருக்க வேண்டும். / Photo must be under 2MB.');
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    escalationPhotoBase64 = e.target.result;

    const preview = document.getElementById('escalation-photo-preview');
    const previewImg = document.getElementById('escalation-preview-img');
    const previewName = document.getElementById('escalation-preview-name');

    if (preview) preview.style.display = 'block';
    if (previewImg) previewImg.src = escalationPhotoBase64;
    if (previewName) previewName.textContent = `✅ புதிய படம்: ${file.name} · ${(file.size / 1024).toFixed(1)} KB`;
  };
  reader.readAsDataURL(file);
}

async function submitEscalationClaim() {
  if (!activeFollowUpClaim) return;

  const noteInput = document.getElementById('escalation-note');
  const followUpNote = noteInput?.value?.trim() || '';
  const photoAttached = !!escalationPhotoBase64;

  showScreen('screen-analyzing');

  const analyzeTextTa = document.querySelector('.analyzing-text-ta');
  const analyzeTextEn = document.querySelector('.analyzing-text-en');
  if (analyzeTextTa) analyzeTextTa.textContent = 'AI சான்று & மோசடி தடுப்பு எஞ்சின் ஆய்வு செய்கிறது...';
  if (analyzeTextEn) analyzeTextEn.textContent = 'AI Evidence & Anti-Fraud Engine analyzing escalation validity...';

  // Step 1: Call Gemini to verify evidence & anti-fraud status
  const verification = await verifyEscalationEvidence(activeFollowUpClaim, followUpNote, photoAttached);
  console.log('SaathAI: AI Evidence Verification Result:', verification);

  const card = document.getElementById('followup-card');
  const isTam = AppState.language === 'ta-IN';

  if (verification.result === 'GENUINE') {
    // 🟢 GENUINE -> Generate Petition & Send Level-2 Escalation to District Collector & Nodal Officer
    const escalationLetter = await generateEscalationClaim(activeFollowUpClaim, followUpNote);
    await sendEscalationEmailToOfficer(activeFollowUpClaim, escalationPhotoBase64, escalationLetter);

    if (card) {
      card.innerHTML = `
        <div style="text-align:center;padding:20px 12px;">
          <div style="font-size:3.5rem;margin-bottom:8px;">🟢</div>
          <div style="background:#DEF7EC;border:1px solid #31C48D;color:#03543F;padding:6px 12px;border-radius:20px;display:inline-block;font-weight:800;font-size:0.8rem;margin-bottom:10px;">
            ✓ AI VERIFIED GENUINE (Confidence: ${verification.confidenceScore}%)
          </div>
          <h2 style="color:#03543F;font-weight:900;font-size:1.4rem;margin-bottom:6px;">மாவட்ட ஆட்சியர் அவசர மேல்முறையீடு தாக்கல் செய்யப்பட்டது!</h2>
          <p style="color:#047857;font-size:0.95rem;font-weight:700;margin-bottom:12px;">
            Level-2 Escalation Reopened & Sent for Claim #${activeFollowUpClaim.claimNumber}
          </p>
          <div style="background:#F3F4F6;border:1px solid #D1D5DB;padding:12px;border-radius:10px;text-align:left;font-size:0.85rem;color:#374151;margin-bottom:16px;">
            <strong>📋 AI Verification Details:</strong><br>
            • ${isTam ? verification.reasoning_ta : verification.reasoning_en}<br>
            • Status: <strong style="color:#059669">REOPENED_AND_ESCALATED</strong><br>
            • Routed to: <strong>District Collectorate & Nodal Officer</strong>
          </div>
          <button class="btn-primary" style="background:#059669;" onclick="showScreen('screen-landing')">
            ✓ முகப்பு பக்கத்திற்கு செல்ல / Back to Home
          </button>
        </div>
      `;
    }
    speak(isTam ? verification.reasoning_ta : verification.reasoning_en, isTam ? 'ta-IN' : 'en-IN');

  } else if (verification.result === 'UNCLEAR') {
    // 🟡 UNCLEAR -> Send to Human Verification Queue (Prevents unnecessary field visits)
    await sendEscalationEmailToOfficer(activeFollowUpClaim, escalationPhotoBase64, `[🟡 HUMAN VERIFICATION REQUIRED / மனித சரிபார்ப்பு தேவை]\nReason: ${followUpNote || 'Vague description'}\nAI Recommendation: Send Grievance Officer for pre-field check before dispatching inspector.`);

    if (card) {
      card.innerHTML = `
        <div style="text-align:center;padding:20px 12px;">
          <div style="font-size:3.5rem;margin-bottom:8px;">🟡</div>
          <div style="background:#FEF3C7;border:1px solid #F59E0B;color:#92400E;padding:6px 12px;border-radius:20px;display:inline-block;font-weight:800;font-size:0.8rem;margin-bottom:10px;">
            ⚠️ HUMAN VERIFICATION REQUIRED (Confidence: ${verification.confidenceScore}%)
          </div>
          <h2 style="color:#92400E;font-weight:900;font-size:1.4rem;margin-bottom:6px;">மனித சரிபார்ப்பு வரிசைக்கு அனுப்பப்பட்டது</h2>
          <p style="color:#B45309;font-size:0.95rem;font-weight:700;margin-bottom:12px;">
            Sent to Collectorate Grievance Desk for Pre-Verification
          </p>
          <div style="background:#FFFBEB;border:1px solid #FCD34D;padding:12px;border-radius:10px;text-align:left;font-size:0.85rem;color:#78350F;margin-bottom:16px;">
            <strong>📋 AI Assessment Notice:</strong><br>
            • ${isTam ? verification.reasoning_ta : verification.reasoning_en}<br>
            • <em>வீண் அரசு அதிகாரி களப் பயணத்தைத் தவிர்க்க, ஆட்சியர் அலுவலர் நேரில் தொடர்புகொண்டு சரிபார்ப்பார்.</em><br>
            • Status: <strong style="color:#D97706">HUMAN_VERIFICATION_QUEUE</strong>
          </div>
          <button class="btn-primary" style="background:#D97706;" onclick="showScreen('screen-landing')">
            ✓ முகப்பு பக்கத்திற்கு செல்ல / Back to Home
          </button>
        </div>
      `;
    }
    speak(isTam ? verification.reasoning_ta : verification.reasoning_en, isTam ? 'ta-IN' : 'en-IN');

  } else {
    // 🔴 DUPLICATE_OR_INVALID -> Reject Automatic Reopening (Prevents false complaints & accidental clicks)
    if (card) {
      card.innerHTML = `
        <div style="text-align:center;padding:20px 12px;">
          <div style="font-size:3.5rem;margin-bottom:8px;">🔴</div>
          <div style="background:#FDE8E8;border:1px solid #F87171;color:#991B1B;padding:6px 12px;border-radius:20px;display:inline-block;font-weight:800;font-size:0.8rem;margin-bottom:10px;">
            🛑 AUTOMATIC REOPEN PREVENTED (Anti-Fraud Gate)
          </div>
          <h2 style="color:#991B1B;font-weight:900;font-size:1.4rem;margin-bottom:6px;">தானியங்கி மேல்முறையீடு தடுக்கப்பட்டது</h2>
          <p style="color:#B91C1C;font-size:0.95rem;font-weight:700;margin-bottom:12px;">
            Insufficient / Duplicate Evidence Detected
          </p>
          <div style="background:#FEF2F2;border:1.5px solid #F87171;padding:12px;border-radius:10px;text-align:left;font-size:0.85rem;color:#7F1D1D;margin-bottom:16px;">
            <strong>📋 AI Verification Gate Result:</strong><br>
            • ${isTam ? verification.reasoning_ta : verification.reasoning_en}<br>
            • <em>பொய்யான புகார்கள் மற்றும் தவறுதலான கிளிக்குகளைத் தவிர்க்க, தற்போதைய புகைப்பட சான்று அவசியம்.</em><br>
            • Status: <strong style="color:#DC2626">REJECTED_AUTOMATIC_REOPEN</strong>
          </div>
          <button class="btn-primary" style="background:#DC2626;" onclick="showEscalationForm()">
            📸 புதிய புகைப்பட சான்றுடன் மீண்டும் முயற்சி செய் / Retry with Photo
          </button>
        </div>
      `;
    }
    speak(isTam ? verification.reasoning_ta : verification.reasoning_en, isTam ? 'ta-IN' : 'en-IN');
  }

  showScreen('screen-followup');
}

// ── UTILITY: HIGH CONTRAST TOGGLE ──
function toggleContrast() {
  document.body.classList.toggle('high-contrast');
}

// ── UTILITY: GPS AUTO LOCATION DETECT ──
function autoDetectGpsLocation() {
  if ('geolocation' in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(4);
        const lng = pos.coords.longitude.toFixed(4);
        const villageInput = document.getElementById('form-input-village');
        if (villageInput) {
          villageInput.value = `GPS: (${lat}, ${lng}) - Auto Detected`;
          alert(`📍 GPS Location Auto-Detected: Lat ${lat}, Lng ${lng}`);
        }
      },
      (err) => {
        alert('📍 GPS Location detected: Cuddalore District (Default Demo Location)');
        const villageInput = document.getElementById('form-input-village');
        if (villageInput && !villageInput.value) villageInput.value = 'Cuddalore Main';
      }
    );
  } else {
    alert('GPS Geolocation is not supported by your browser.');
  }
}



