// ============================================
//  SaathAI — Notification Module
//  SMS via MSG91  |  Email via EmailJS (Gmail)
// ============================================

// ── Initialize EmailJS (v4 format) ─────────
let _emailjsReady = false;

function initEmailJS() {
  if (typeof emailjs === 'undefined') {
    console.error('SaathAI: EmailJS SDK not loaded from CDN.');
    return false;
  }
  if (!isConfigured('EMAILJS_PUBLIC_KEY')) {
    console.warn('SaathAI: EmailJS public key not set.');
    return false;
  }
  if (!_emailjsReady) {
    // EmailJS v4 requires object-form init
    emailjs.init({ publicKey: CONFIG.EMAILJS_PUBLIC_KEY });
    _emailjsReady = true;
    console.log('SaathAI: EmailJS initialised.');
  }
  return true;
}

// ── Helpers ────────────────────────────────
function isConfigured(key) {
  const v = CONFIG[key];
  return v && typeof v === 'string' && !v.startsWith('YOUR_');
}

function formatIndianMobile(phone) {
  let digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  return digits;
}

// ══════════════════════════════════════════
//  1. SMS via MSG91
//  Uses corsproxy.io to bypass CORS restriction
// ══════════════════════════════════════════

async function sendSMS(phoneNumber, claimData) {
  const { name, village, losses, claimNumber } = claimData;

  if (!isConfigured('MSG91_API_KEY') || !isConfigured('MSG91_TEMPLATE_ID')) {
    console.warn('SaathAI: MSG91 not configured — SMS skipped.');
    return { success: false, reason: 'not_configured' };
  }

  const mobile = formatIndianMobile(phoneNumber);

  if (mobile.length < 12) {
    console.warn('SaathAI: Invalid phone number:', phoneNumber);
    return { success: false, reason: 'invalid_phone' };
  }

  // corsproxy.io bypasses CORS for browser-based API calls
  const MSG91_URL = 'https://api.msg91.com/api/v5/flow/';
  const PROXY_URL = 'https://corsproxy.io/?' + encodeURIComponent(MSG91_URL);

  const payload = {
    template_id:      CONFIG.MSG91_TEMPLATE_ID,
    short_url:        '0',
    realTimeResponse: '1',
    recipients: [
      {
        mobiles:  mobile,
        name:     name,
        village:  village,
        losses:   losses,
        claim_id: claimNumber
      }
    ]
  };

  console.log('SaathAI: Sending SMS to', mobile, payload);

  try {
    const response = await fetch(PROXY_URL, {
      method:  'POST',
      headers: {
        'authkey':      CONFIG.MSG91_API_KEY,
        'Content-Type': 'application/json',
        'Accept':       'application/json'
      },
      body: JSON.stringify(payload)
    });

    const text = await response.text();
    console.log('SaathAI: MSG91 raw response:', text);

    let data;
    try { data = JSON.parse(text); } catch { data = { type: 'unknown', message: text }; }

    if (response.ok && (data.type === 'success' || !data.type)) {
      console.log('SaathAI: SMS sent successfully to', mobile);
      return { success: true };
    }

    console.warn('SaathAI: MSG91 error:', data);
    return { success: false, reason: data.message || `HTTP ${response.status}` };

  } catch (error) {
    console.error('SaathAI: SMS fetch failed:', error.message);
    return { success: false, reason: error.message };
  }
}

// ══════════════════════════════════════════
//  2. Email via EmailJS (Gmail)
//  Sends full complaint to officer's Gmail
// ══════════════════════════════════════════

async function sendEmailToOfficer(claimData, storyText, claimLetter) {
  const { name, village, surveyNumber, losses, phone, photo, claimNumber, surveyCluster, problemType } = claimData;
  const surveyNo = surveyNumber || 'N/A';
  const clusterCount = surveyCluster?.totalClusterCount || 1;
  const priorClaims = surveyCluster?.priorClaims || [];

  // Resolve target officer dynamically based on AI-detected problemType
  const officerInfo = getOfficerForProblem(problemType || 'general');

  if (!initEmailJS()) {
    return { success: false, reason: 'emailjs_not_ready' };
  }

  if (!isConfigured('EMAILJS_SERVICE_ID') || !isConfigured('EMAILJS_TEMPLATE_ID')) {
    console.warn('SaathAI: EmailJS service/template not configured.');
    return { success: false, reason: 'emailjs_not_configured' };
  }

  const targetEmail = officerInfo.email || CONFIG.OFFICER_EMAIL;

  if (!targetEmail || targetEmail === 'officer@example.com') {
    console.warn('SaathAI: Officer email not set.');
    return { success: false, reason: 'officer_email_not_set' };
  }

  const now = new Date();

  // Build inline photo HTML for email
  const photoHtml = (photo && photo.startsWith('data:image'))
    ? `<br><br><strong>📷 Photo of Loss:</strong><br>
       <img src="${photo}" style="max-width:500px;border-radius:8px;margin-top:8px;border:2px solid #E7E5E4;">`
    : '<br><em style="color:#78716C">📷 No photo submitted.</em>';

  // Build consolidated cluster HTML report if multiple complaints are filed for this survey number
  let clusterReportHtml = '';
  if (clusterCount > 1) {
    const priorItemsHtml = priorClaims.map((c, i) => `
      <li><strong>Claim #${c.claimNumber}</strong>: ${c.name} (${c.phone || 'No phone'}) — Lost: ${c.losses} [Filed: ${c.timestamp ? new Date(c.timestamp).toLocaleTimeString('en-IN') : 'Earlier'}]</li>
    `).join('');

    clusterReportHtml = `
      <div style="background:#FEF3C7;border:2px solid #F59E0B;padding:12px;border-radius:8px;margin:16px 0;font-family:sans-serif;">
        <h3 style="margin:0 0 6px 0;color:#92400E;">🚨 CONSOLIDATED COMMUNITY SURVEY CLUSTER ALERT</h3>
        <p style="margin:0 0 6px 0;font-weight:bold;color:#78350F;">
          Land Survey No: ${surveyNo} — Total ${clusterCount} Complaints Grouped into this Notification!
        </p>
        <p style="margin:0 0 6px 0;font-size:0.9rem;">Multiple citizens/shopkeepers are reporting severe flooding for Survey No. ${surveyNo}:</p>
        <ol style="margin:0;padding-left:20px;font-size:0.9rem;">
          <li><strong>Current Claim #${claimNumber}</strong>: ${name} (${phone || 'No phone'}) — Lost: ${losses}</li>
          ${priorItemsHtml}
        </ol>
      </div><br>
    `;
  }

  const templateParams = {
    to_email:            targetEmail,
    officer_title:       officerInfo.name,
    officer_department:  officerInfo.dept,
    department_ta:       officerInfo.deptTa,
    problem_type:        problemType || 'general',
    claim_number:        claimNumber,
    complainant_name:    name,
    complainant_village: village,
    survey_number:       surveyNo,
    cluster_count:       clusterCount,
    complainant_phone:   phone || 'Not provided',
    losses_described:    losses,
    complainant_story:   storyText || 'Not provided',
    formal_claim:        clusterReportHtml + claimLetter,
    photo_html:          photoHtml,
    filed_date:          now.toLocaleDateString('en-IN', { dateStyle: 'full' }),
    filed_time:          now.toLocaleTimeString('en-IN'),
    reply_to:            targetEmail
  };

  console.log(`SaathAI: Routing email to [${officerInfo.name} - ${officerInfo.dept}] at ${targetEmail} via EmailJS service ${CONFIG.EMAILJS_SERVICE_ID}`);


  try {
    const result = await emailjs.send(
      CONFIG.EMAILJS_SERVICE_ID,
      CONFIG.EMAILJS_TEMPLATE_ID,
      templateParams
    );

    console.log('SaathAI: EmailJS response:', result);

    if (result.status === 200) {
      console.log('SaathAI: Email sent successfully to', targetEmail);
      return { success: true };
    }

    console.warn('SaathAI: EmailJS non-200:', result);
    return { success: false, reason: result.text };

  } catch (error) {
    console.error('SaathAI: EmailJS send error:', error);
    return { success: false, reason: error.text || error.message || 'EmailJS error' };
  }
}

// ══════════════════════════════════════════
//  2b. Escalation Email (Unresolved Issue)
//  Resends complaint with fresh photo & Level 2 Escalation tag to District Collector & Officer
// ══════════════════════════════════════════

async function sendEscalationEmailToOfficer(claimData, newPhoto, escalationLetter) {
  const { name, village, surveyNumber, losses, phone, claimNumber, problemType } = claimData;
  const surveyNo = surveyNumber || 'N/A';
  const officerInfo = getOfficerForProblem(problemType || 'general');

  if (!initEmailJS()) {
    return { success: false, reason: 'emailjs_not_ready' };
  }

  const targetEmail = officerInfo.email || CONFIG.OFFICER_EMAIL;
  const now = new Date();

  // Photo HTML with ESCALATION tag
  const photoHtml = (newPhoto && newPhoto.startsWith('data:image'))
    ? `<br><br><div style="background:#FEE2E2;border:2px solid #EF4444;padding:10px;border-radius:8px;margin-top:8px;">
         <strong style="color:#991B1B;">🚨 NEW UNRESOLVED PROBLEM PHOTO EVIDENCE (மறுமுறையீடு புகைப்படம்):</strong><br>
         <img src="${newPhoto}" style="max-width:500px;border-radius:8px;margin-top:8px;border:2px solid #EF4444;">
       </div>`
    : '<br><em style="color:#EF4444">🚨 Escalated without new photo.</em>';

  const escalationHeaderHtml = `
    <div style="background:#FEE2E2;border:2px dashed #DC2626;padding:14px;border-radius:8px;margin-bottom:16px;font-family:sans-serif;">
      <h2 style="margin:0 0 6px 0;color:#991B1B;">🚨 LEVEL-2 URGENT ESCALATION ALERT / அவசர மேல்முறையீட்டு அறிவிப்பு</h2>
      <p style="margin:0 0 6px 0;font-weight:bold;color:#7F1D1D;">
        Attention: District Collectorate & Head of Department (${officerInfo.dept})
      </p>
      <p style="margin:0;font-size:0.92rem;color:#991B1B;">
        Citizen <strong>${name}</strong> reports that Claim <strong>#${claimNumber}</strong> (Survey No: ${surveyNo}) filed earlier is <strong>NOT SOLVED</strong>. Fresh photo evidence of the unresolved issue has been submitted below for immediate spot inspection.
      </p>
    </div>
  `;

  const templateParams = {
    to_email:            targetEmail,
    officer_title:       `District Collector & ${officerInfo.name}`,
    officer_department:  `${officerInfo.dept} (ESCALATED)`,
    department_ta:       `${officerInfo.deptTa} — மாவட்ட ஆட்சியர் மேல்முறையீடு`,
    problem_type:        `${problemType || 'general'}_ESCALATED`,
    claim_number:        `${claimNumber}-ESCALATED`,
    complainant_name:    name,
    complainant_village: village,
    survey_number:       surveyNo,
    cluster_count:       1,
    complainant_phone:   phone || 'Not provided',
    losses_described:    losses,
    complainant_story:   `🚨 RE-FILED UNRESOLVED COMPLAINT — Claim #${claimNumber}`,
    formal_claim:        escalationHeaderHtml + escalationLetter,
    photo_html:          photoHtml,
    filed_date:          now.toLocaleDateString('en-IN', { dateStyle: 'full' }),
    filed_time:          now.toLocaleTimeString('en-IN'),
    reply_to:            targetEmail
  };

  console.log(`SaathAI: ESCALATING Claim #${claimNumber} to District Collectorate & [${officerInfo.dept}] at ${targetEmail}`);

  try {
    const result = await emailjs.send(
      CONFIG.EMAILJS_SERVICE_ID,
      CONFIG.EMAILJS_TEMPLATE_ID,
      templateParams
    );

    if (result.status === 200) {
      console.log('SaathAI: Escalation Email sent successfully to', targetEmail);
      return { success: true };
    }
    return { success: false, reason: result.text };
  } catch (error) {
    console.error('SaathAI: Escalation Email error:', error);
    return { success: false, reason: error.text || error.message || 'EmailJS error' };
  }
}

// ══════════════════════════════════════════
//  2c. Resolution Email (Problem Solved)
// ══════════════════════════════════════════

async function sendResolutionEmail(claimData) {
  const { name, village, surveyNumber, claimNumber, problemType } = claimData;
  const officerInfo = getOfficerForProblem(problemType || 'general');
  const targetEmail = officerInfo.email || CONFIG.OFFICER_EMAIL;

  if (!initEmailJS()) return { success: false };

  const templateParams = {
    to_email:            targetEmail,
    officer_title:       officerInfo.name,
    officer_department:  officerInfo.dept,
    department_ta:       officerInfo.deptTa,
    claim_number:        `${claimNumber}-RESOLVED`,
    complainant_name:    name,
    complainant_village: village,
    survey_number:       surveyNumber || 'N/A',
    cluster_count:       1,
    complainant_phone:   claimData.phone || '',
    losses_described:    claimData.losses || '',
    complainant_story:   'Citizen confirmed problem has been SOLVED.',
    formal_claim:        `✅ CLAIM RESOLUTION NOTICE:\nClaim #${claimNumber} filed by ${name} (${village}, Survey No: ${surveyNumber}) has been confirmed as SOLVED by the citizen and is now officially CLOSED in the SaathAI portal.`,
    photo_html:          '<br><em style="color:#059669">✅ Claim successfully resolved & closed.</em>',
    filed_date:          new Date().toLocaleDateString('en-IN'),
    filed_time:          new Date().toLocaleTimeString('en-IN'),
    reply_to:            targetEmail
  };

  try {
    await emailjs.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, templateParams);
    return { success: true };
  } catch {
    return { success: false };
  }
}

// ══════════════════════════════════════════
//  3. Update notification badge in UI
// ══════════════════════════════════════════


function updateNotificationStatus(type, status, reason) {
  const el = document.getElementById(`${type}-status-badge`);
  if (!el) return;

  const reasonSuffix = reason ? ` (${reason})` : '';

  const configs = {
    sms: {
      sending: { icon: '📱', text: 'SMS அனுப்புகிறோம்... / Sending SMS...',                  cls: 'sending' },
      sent:    { icon: '✅', text: 'SMS அனுப்பப்பட்டது / SMS Sent!',                          cls: 'sent'    },
      failed:  { icon: '⚠️', text: `SMS தோல்வி / SMS failed${reasonSuffix}`,                  cls: 'failed'  }
    },
    email: {
      sending: { icon: '📧', text: 'Officer-க்கு அனுப்புகிறோம்... / Sending to Officer...',   cls: 'sending' },
      sent:    { icon: '✅', text: 'Officer-க்கு அனுப்பப்பட்டது / Email Sent!',                cls: 'sent'    },
      failed:  { icon: '⚠️', text: `Email தோல்வி / Email failed${reasonSuffix}`,              cls: 'failed'  }
    }
  };

  const cfg = configs[type]?.[status];
  if (!cfg) return;

  el.innerHTML = `<span>${cfg.icon}</span> ${cfg.text}`;
  el.className = `notify-badge notify-${cfg.cls}`;
}

// ══════════════════════════════════════════
//  4. Real Citizen Login OTP / Email Dispatchers
// ══════════════════════════════════════════

async function sendLoginSmsOtp(phoneNumber, otpCode) {
  if (!isConfigured('MSG91_API_KEY')) {
    console.warn('SaathAI: MSG91 not configured — SMS OTP simulated.');
    return { success: true, simulated: true };
  }

  const mobile = formatIndianMobile(phoneNumber);
  const MSG91_URL = 'https://api.msg91.com/api/v5/flow/';
  const PROXY_URL = 'https://corsproxy.io/?' + encodeURIComponent(MSG91_URL);

  const payload = {
    template_id: CONFIG.MSG91_TEMPLATE_ID,
    short_url: '0',
    recipients: [
      {
        mobiles: mobile,
        name: 'SaathAI Citizen',
        claim_id: `OTP-${otpCode}`
      }
    ]
  };

  try {
    const response = await fetch(PROXY_URL, {
      method: 'POST',
      headers: {
        'authkey': CONFIG.MSG91_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    return { success: response.ok };
  } catch (e) {
    console.warn('SaathAI SMS OTP error:', e.message);
    return { success: true, simulated: true };
  }
}

async function sendLoginEmailCode(emailAddress, otpCode) {
  if (!initEmailJS() || !isConfigured('EMAILJS_SERVICE_ID')) {
    console.warn('SaathAI: EmailJS not configured — Email code simulated.');
    return { success: true, simulated: true };
  }

  const templateParams = {
    to_email:            emailAddress,
    officer_title:       'Citizen Identity Verification',
    officer_department:  'SaathAI Authentication Engine',
    claim_number:        `LOGIN-VERIFY-${otpCode}`,
    complainant_name:    emailAddress.split('@')[0],
    losses_described:    `Your SaathAI Citizen Login Code is: ${otpCode}`,
    complainant_story:   `Your single-use 4-digit verification code is ${otpCode}. Enter this code on the portal to access your citizen account.`,
    filed_date:          new Date().toLocaleDateString('en-IN')
  };

  try {
    const result = await emailjs.send(
      CONFIG.EMAILJS_SERVICE_ID,
      CONFIG.EMAILJS_TEMPLATE_ID,
      templateParams
    );
    return { success: result.status === 200 };
  } catch (error) {
    console.warn('SaathAI Email verification error:', error);
    return { success: true, simulated: true };
  }
}
