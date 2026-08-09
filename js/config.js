// ============================================
//  SaathAI — Config & API Key Management
//  Stores Gemini API key in localStorage
// ============================================

const CONFIG = {
  // Gemini model to use (defaults to latest high-speed Gemini Flash engine)
  GEMINI_MODEL: 'gemini-2.0-flash',

  // Dynamic Gemini API endpoint builder
  get GEMINI_ENDPOINT() {
    return `https://generativelanguage.googleapis.com/v1beta/models/${this.GEMINI_MODEL}:generateContent`;
  },

  // LocalStorage key for API key
  API_KEY_STORAGE: 'saathai_gemini_key',

  // App version
  VERSION: '1.0.0',

  // ── MSG91 SMS Config ─────────────────────
  MSG91_API_KEY: '555796AsWa7tgRiK8D6a6b5cbdP1',  // Your MSG91 Auth Key
  MSG91_SENDER_ID: 'SAATHI',                   // 6-char approved Sender ID
  MSG91_TEMPLATE_ID: '6a6b5fbc14281c1a590c5c73', // Template ID from MSG91 dashboard

  // ── EmailJS Config (Gmail) ───────────────
  EMAILJS_SERVICE_ID: 'service_ruis8gi',              // e.g. 'service_xxxxxx'
  EMAILJS_TEMPLATE_ID: 'template_3qpbr6g',            // e.g. 'template_xxxxxx'
  EMAILJS_PUBLIC_KEY: 'QCB48MYxZnSBrObFE',           // e.g. 'xxxxxxxxxxxxxx'

  // ── Officer Email ────────────────────────
  OFFICER_EMAIL: 'yathrakarthi35@gmail.com',

  // ── Smart Officer Routing & SLA Targets ────
  OFFICER_ROUTING: {
    sdrf_disaster:    { name: 'Revenue Inspector / Tahsildar',               dept: 'Revenue & Disaster Management Dept (SDRF)',      deptTa: 'வருவாய் மற்றும் பேரிடர் மேலாண்மைத் துறை', sla: '72 Hours' },
    ration_card:      { name: 'PDS Officer',                                 dept: 'Public Distribution System (PDS)',                deptTa: 'பொது விநியோக முறை', sla: '7 Days' },
    pension:          { name: 'District Social Welfare Officer',             dept: 'Social Welfare & Women Empowerment Dept',         deptTa: 'சமூக நலத்துறை', sla: '15 Days' },
    mnrega:           { name: 'Block Development Officer (BDO)',             dept: 'MNREGA / Rural Development Dept',                 deptTa: 'கிராம வளர்ச்சித் துறை', sla: '7 Days' },
    electricity:      { name: 'TANGEDCO Section Engineer',                   dept: 'Tamil Nadu Generation & Distribution Corp',       deptTa: 'தமிழ்நாடு மின் உற்பத்தி மற்றும் வினியோக கழகம்', sla: '24 Hours' },
    patta_land:       { name: 'Tahsildar',                                   dept: 'Revenue Dept — Land Records & Patta',             deptTa: 'வருவாய்த் துறை — நில பதிவேடு', sla: '15 Days' },
    certificate:      { name: 'Village Administrative Officer (VAO)',         dept: 'Revenue Dept — Community Certificate',            deptTa: 'கிராம நிர்வாக அலுவலர்', sla: '5 Days' },
    hospital:         { name: 'District Health Officer (DHO)',                dept: 'Health & Family Welfare Dept',                    deptTa: 'மாவட்ட சுகாதார அலுவலர்', sla: '48 Hours' },
    school_education: { name: 'District Education Officer (DEO)',            dept: 'School Education Dept',                           deptTa: 'மாவட்ட கல்வி அலுவலர்', sla: '7 Days' },
    water_supply:     { name: 'TWAD Board Engineer / Panchayat President',   dept: 'Water Resources / TWAD Board',                    deptTa: 'நீர் வளத்துறை', sla: '24 Hours' },
    road_damage:      { name: 'PWD Sub-Division Engineer',                   dept: 'Public Works Dept (PWD) — Roads',                 deptTa: 'பொதுப்பணித் துறை — சாலை', sla: '10 Days' },
    bridge_culvert:   { name: 'PWD Executive Engineer',                      dept: 'Public Works Dept (PWD) — Bridges & Culverts',    deptTa: 'பொதுப்பணித் துறை — பாலங்கள்', sla: '14 Days' },
    street_lighting:  { name: 'TNEB Section Engineer',                       dept: 'Tamil Nadu Electricity Board — Street Lights',    deptTa: 'தமிழ்நாடு மின்சாரக் கழகம் — தெரு விளக்கு', sla: '48 Hours' },
    bus_route:        { name: 'TNSTC Regional Manager',                      dept: 'Tamil Nadu State Transport Corporation (TNSTC)',  deptTa: 'தமிழ்நாடு அரசு போக்குவரத்து கழகம்', sla: '10 Days' },
    village_pond:     { name: 'WRD / Panchayat Union Commissioner',          dept: 'Water Resources Dept — Tank & Pond Maintenance',  deptTa: 'நீர் வளத்துறை — குளம் / ஏரி', sla: '15 Days' },
    community_hall:   { name: 'Block Development Officer (BDO)',             dept: 'District Rural Development Agency (DRDA)',         deptTa: 'மாவட்ட கிராம வளர்ச்சி முகமை', sla: '14 Days' },
    general:          { name: 'District Collector',                           dept: 'District Collectorate',                           deptTa: 'மாவட்ட ஆட்சியர் அலுவலகம்', sla: '7 Days' }
  }
};

// Get the stored API key
function getApiKey() {
  return localStorage.getItem(CONFIG.API_KEY_STORAGE) || '';
}

// Save API key and proceed to app
function saveApiKey() {
  const input = document.getElementById('api-key-input');
  const key = input ? input.value.trim() : '';

  if (!key || key.length < 20) {
    input.style.borderColor = '#FB7185';
    input.placeholder = '⚠️ Please enter a valid API key';
    return;
  }

  localStorage.setItem(CONFIG.API_KEY_STORAGE, key);
  if (typeof checkAuth === 'function' && !checkAuth()) {
    showScreen('screen-auth');
  } else {
    showScreen('screen-landing');
  }
}

// Check if API key & authentication exist on load
function checkApiKey() {
  const key = getApiKey();
  if (!key) {
    showScreen('screen-setup');
  } else if (typeof checkAuth === 'function' && !checkAuth()) {
    showScreen('screen-auth');
  } else {
    showScreen('screen-landing');
  }
}

// Smart Officer Routing Helper
function getOfficerForProblem(problemType) {
  const route = CONFIG.OFFICER_ROUTING[problemType] || CONFIG.OFFICER_ROUTING.general;
  return {
    email: route.email || CONFIG.OFFICER_EMAIL,
    name:   route.name,
    dept:   route.dept,
    deptTa: route.deptTa,
    sla:    route.sla || '7 Days'
  };
}
