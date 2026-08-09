// ============================================
//  SaathAI — Gemini API Integration
//  Handles trauma detection & claim generation
// ============================================

// ── Core API call (with multi-model fallback) ──────────
async function callGemini(prompt) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('No API key found');

  const modelsToTry = [
    CONFIG.GEMINI_MODEL,
    'gemini-2.5-flash',
    'gemini-2.0-flash',
    'gemini-1.5-flash'
  ];

  // Remove duplicates while keeping order
  const uniqueModels = [...new Set(modelsToTry)];
  let lastError = null;

  for (const modelName of uniqueModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1024
          }
        })
      });

      if (response.ok) {
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          console.log(`SaathAI: Successfully executed using model '${modelName}'`);
          return text;
        }
      } else {
        const err = await response.json().catch(() => ({}));
        lastError = new Error(err?.error?.message || `API error (${modelName}): ${response.status}`);
        console.warn(`SaathAI: Model ${modelName} returned status ${response.status}, trying fallback...`);
      }
    } catch (e) {
      lastError = e;
      console.warn(`SaathAI: Call to ${modelName} failed:`, e.message);
    }
  }

  throw lastError || new Error('All Gemini API models failed');
}

// ── Safely parse JSON from Gemini response ──
function parseGeminiJSON(text) {
  try {
    // Strip markdown code fences if present
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

// ── 1. Trauma Detection Engine ───────────────
async function analyzeTrauma(userStory, language = 'ta-IN') {
  const isTamil = language === 'ta-IN';

  const prompt = `You are a compassionate AI helping citizens across all 38 districts of Tamil Nadu, India to access government services and file complaints with the correct government department.

Understand regional Tamil dialects across Tamil Nadu (Kongu Tamil, Madras Baashai, Nellai Tamil, Delta Tamil, Kumari Tamil).

Analyze this citizen's message and return ONLY a valid JSON object — no explanation, no markdown codeblocks.

Message: "${userStory}"

Return this exact JSON structure:
{
  "distressLevel": "low" or "moderate" or "high" or "severe",
  "emotions": ["grief", "fear", "helplessness", "shock", "loss"],
  "traumaType": "flood" or "cyclone" or "fire" or "displacement" or "loss" or "other",
  "urgency": "low" or "medium" or "high" or "critical",
  "simplify": true or false,
  "detectedDistrict": "Detected Tamil Nadu District if mentioned (or empty string)",
  "problemType": one of exactly these strings: "sdrf_disaster" | "ration_card" | "pension" | "mnrega" | "electricity" | "patta_land" | "certificate" | "hospital" | "school_education" | "water_supply" | "road_damage" | "bridge_culvert" | "street_lighting" | "bus_route" | "village_pond" | "community_hall" | "general",
  "empathyMessage_ta": "A warm, compassionate 2-sentence empathy response in Tamil script",
  "empathyMessage_en": "A warm, 2-sentence empathy response in English"
}

Rules:
- distressLevel "severe" = person is in shock, grief, or extreme distress
- simplify = true if distressLevel is "high" or "severe"
- Tamil empathy must be in native Tamil script (not transliterated)
- Recognize slang words like 'மழை', 'வெள்ளம்', 'கடை', 'பாழாயிடுச்சு', 'ஒன்னும் இல்லை', 'கலிக்குது'

problemType detection rules — choose the BEST match:
- "sdrf_disaster"    → flood/வெள்ளம், cyclone/புயல், fire/தீ, disaster relief, SDRF, shop/business damage
- "road_damage"      → சாலை குழி, road/pothole/tar, road repair, village road broken
- "bridge_culvert"   → பாலம், culvert/bridge collapsed or missing
- "water_supply"     → தண்ணீர் இல்லை, pipe/குழாய், water supply, drinking water
- "electricity"      → மின்சாரம், electricity bill, meter, TANGEDCO, power cut
- "ration_card"      → ரேஷன் கார்டு, ration card, PDS, grain/அரிசி allocation
- "pension"          → ஓய்வூதியம், pension, widow/விதவை, old age benefit
- "mnrega"           → MNREGA, job card, daily wage/கூலி not paid, employment
- "patta_land"       → பட்டா, land record, survey mutation, property ownership
- "certificate"      → சாதி சான்று, community/caste certificate, income certificate, VAO
- "hospital"         → hospital/மருத்துவமனை, PHC, doctor, medicine, health complaint
- "school_education" → school/பள்ளி, mid-day meal/மதிய உணவு, teacher absent, education
- "street_lighting"  → தெரு விளக்கு, street light, lamp post broken
- "bus_route"        → bus/பேருந்து, route cancelled, transport, TNSTC
- "village_pond"     → ஊர் குளம், pond/tank, water body, desilting
- "community_hall"   → பொது மண்டபம், community hall, burial ground/சுடுகாடு, Panchayat building
- "general"          → anything else that doesn't match above`;

  try {
    const raw = await callGemini(prompt);
    const parsed = parseGeminiJSON(raw);

    if (!parsed) {
      return {
        distressLevel: 'high',
        emotions: ['distress'],
        traumaType: 'flood',
        urgency: 'high',
        simplify: true,
        detectedDistrict: '',
        problemType: 'general',
        empathyMessage_ta: 'நான் உங்கள் கதையை கேட்டேன். நாங்கள் உங்களுக்கு தமிழ்நாடு அரசு நிவாரணம் பெற உதவுவோம்.',
        empathyMessage_en: 'I have heard your story. We are here to help you get official TN government relief.'
      };
    }

    // Ensure problemType is always present with a valid fallback
    if (!parsed.problemType || !CONFIG.OFFICER_ROUTING[parsed.problemType]) {
      parsed.problemType = 'general';
    }

    return parsed;
  } catch (error) {
    console.error('Trauma analysis error:', error);
    return {
      distressLevel: 'high',
      emotions: ['distress'],
      traumaType: 'flood',
      urgency: 'high',
      simplify: true,
      detectedDistrict: '',
      problemType: 'general',
      empathyMessage_ta: 'நான் உங்கள் கதையை கேட்டேன். நீங்கள் தனியாக இல்லை — நாங்கள் உதவுகிறோம்.',
      empathyMessage_en: 'I have heard your story. You are not alone — we are here to help.'
    };
  }
}


// ── 2. Formal Claim Generation ────────────────
async function generateFormalClaim(answers, traumaAnalysis, surveyCluster) {
  const { name, village, surveyNumber, losses } = answers;
  const traumaType = traumaAnalysis?.traumaType || 'disaster';
  const detectedDist = traumaAnalysis?.detectedDistrict || '';
  const surveyNoStr = surveyNumber || 'N/A';
  const clusterCount = surveyCluster?.totalClusterCount || 1;

  const prompt = `Generate an official Tamil Nadu Government Disaster Relief Petition (தமிழ்நாடு அரசு - வருவாய் மற்றும் பேரிடர் மேலாண்மைத் துறை - சேத நிவாரண மனு) under SDRF/NDRF Guidelines.

Citizen Details:
- Citizen Name: ${name}
- District & Location: ${village} ${detectedDist ? `(District: ${detectedDist})` : ''}
- Land / Shop Survey Number / Patta No: ${surveyNoStr}
- Community Survey Cluster Petitions Count: ${clusterCount} complaint(s) filed for Survey No. ${surveyNoStr}
- Losses & Damage Sustained: ${losses}
- Disaster Type: ${traumaType}

Format requirements:
1. Formally addressed to: "மாவட்ட ஆட்சியர் மற்றும் வருவாய் கோட்டாட்சியர் / District Collector & Revenue Divisional Officer"
2. Subject: "தமிழ்நாடு அரசு SDRF நிவாரண உதவி மற்றும் நில அளவை எண்: ${surveyNoStr} சொத்து சேத இழப்பீடு கோரும் மனு"
3. Body: A clear 3-4 sentence official claim petition in Tamil and English explicitly citing Land Survey No. ${surveyNoStr}, summarizing loss of enterprise stock/property, and requesting immediate inspection by the Revenue Inspector (RI) and Village Administrative Officer (VAO).
${clusterCount > 1 ? `4. Include a special community alert sentence: "Note: This is petition #${clusterCount} filed for Land Survey No. ${surveyNoStr}, indicating severe cluster inundation requiring urgent block inspection."` : ''}
4. Tone: Fact-based, official, administrative yet accessible.`;

  try {
    const claimText = await callGemini(prompt);
    return claimText.trim();
  } catch (error) {
    console.error('Claim generation error:', error);
    return `தமிழ்நாடு அரசு வருவாய் மற்றும் பேரிடர் மேலாண்மைத் துறை மனு:
(நில அளவை எண் / Survey No: ${surveyNoStr})
This is to bring to your kind attention that ${name} residing at ${village} (Land Survey No: ${surveyNoStr}) has suffered severe property/inventory damage due to ${traumaType}. The affected citizen sustained heavy loss of ${losses}. ${clusterCount > 1 ? `[Cluster Notice: Total ${clusterCount} petitions filed for Survey No. ${surveyNoStr}]` : ''} This petition is submitted to the District Collectorate for urgent Revenue Inspector (RI) inspection and SDRF relief disbursement.`;
  }
}

// ── 3. Escalation Claim Generation (Unresolved Issue) ────────
async function generateEscalationClaim(claimData, followUpNote = '') {
  const { name, village, surveyNumber, losses, claimNumber } = claimData;
  const surveyNoStr = surveyNumber || 'N/A';

  const prompt = `Generate an URGENT LEVEL-2 ESCALATION PETITION (தமிழ்நாடு அரசு - மாவட்ட ஆட்சியர் நேரடி மேல்முறையீட்டு மனு) addressed to the District Collector & Head of Department for an UNRESOLVED CITIZEN GRIEVANCE.

Details:
- Original Claim Ref ID: ${claimNumber}
- Citizen Name: ${name}
- Location / Village: ${village}
- Land / Shop Survey No: ${surveyNoStr}
- Original Loss / Problem: ${losses}
- Follow-Up Citizen Note: ${followUpNote || 'Problem remains unresolved despite prior filing. Urgent spot action requested.'}

Requirements:
1. Address to: "மாவட்ட ஆட்சியர் மற்றும் முதன்மை துறை தலைமை அதிகாரி / District Collector & Head of Department"
2. Subject: "🚨 [அவசர மேல்முறையீடு / URGENT ESCALATION] தீர்க்கப்படாத மனு ID: ${claimNumber} - உடனடி நடவடிக்கை கோரிக்கை"
3. Body: A strong 3-4 sentence official escalation petition in Tamil and English stating that initial complaint #${claimNumber} filed for ${name} (Survey No: ${surveyNoStr}) remains UNRESOLVED, fresh photo evidence has been attached, and requesting direct intervention from the District Collectorate / Nodal Officer.
4. Tone: Formal, urgent, clear, legal register.`;

  try {
    const text = await callGemini(prompt);
    return text.trim();
  } catch (error) {
    console.error('Escalation claim generation error:', error);
    return `[🚨 LEVEL-2 URGENT ESCALATION PETITION / அவசர மேல்முறையீட்டு மனு]
Re: Unresolved Complaint Ref ID: ${claimNumber} (Survey No: ${surveyNoStr})
Addressed to: District Collectorate & Head of Department

This is an urgent escalation submitted on behalf of ${name} from ${village}. The initial complaint regarding ${losses} (Survey No: ${surveyNoStr}) has NOT been resolved. New photo evidence of the unresolved issue has been submitted. Immediate spot inspection and intervention by the District Collectorate is urgently requested.`;
  }
}

// ── 4. AI Evidence Verification & Anti-Fraud Engine ──────────────
async function verifyEscalationEvidence(claimData, reason, photoAttached = false) {
  const prompt = `You are an AI Governance Officer verifying an unresolved claim escalation in Tamil Nadu.
  
Original Complaint Context:
- Claim Ref ID: ${claimData.claimNumber}
- Complainant: ${claimData.name} (${claimData.village}, Survey No: ${claimData.surveyNumber || 'N/A'})
- Initial Problem Filed: ${claimData.losses}
- Previous Officer Status: Marked as Resolved ✅

Citizen Reopening Input:
- Reason Provided by Citizen: "${reason}"
- New Photo Evidence Uploaded: ${photoAttached ? 'YES (Fresh Photo Attached)' : 'NO (No new photo)'}

Task: Analyze the validity of this reopening request to prevent false complaints, duplicate filings, or accidental clicks while allowing genuine unresolved issues.

Return ONLY a JSON object with this exact structure (no markdown codeblocks):
{
  "result": "GENUINE" or "UNCLEAR" or "DUPLICATE_OR_INVALID",
  "confidenceScore": number (0 to 100),
  "reasoning_ta": "Short 1-2 sentence explanation in Tamil",
  "reasoning_en": "Short 1-2 sentence explanation in English",
  "actionRecommended": "REOPEN_AND_ESCALATE" or "HUMAN_VERIFICATION_QUEUE" or "REJECT_AUTOMATIC_REOPEN"
}

Rules:
- "GENUINE" (🟢): Citizen gave a clear specific reason AND/OR uploaded new photo evidence. Recommend REOPEN_AND_ESCALATE.
- "UNCLEAR" (🟡): Reason is vague or photo missing when reason alone is ambiguous. Recommend HUMAN_VERIFICATION_QUEUE.
- "DUPLICATE_OR_INVALID" (🔴): Reason is empty, gibberish, or accidental click. Recommend REJECT_AUTOMATIC_REOPEN.`;

  try {
    const raw = await callGemini(prompt);
    const parsed = parseGeminiJSON(raw);
    if (parsed && parsed.result) return parsed;
  } catch (e) {
    console.error('Evidence verification error:', e);
  }

  // Graceful fallback rules: if reason exists & photo attached -> GENUINE; if reason exists -> UNCLEAR; else DUPLICATE_OR_INVALID
  if (reason && reason.length > 5 && photoAttached) {
    return {
      result: 'GENUINE',
      confidenceScore: 92,
      reasoning_ta: 'புதிய புகைப்பட சான்று மற்றும் தெளிவான காரணம் சமர்ப்பிக்கப்பட்டுள்ளது. மனு மேல்முறையீட்டிற்கு அனுப்பப்படுகிறது.',
      reasoning_en: 'Clear reason and fresh photo evidence provided. Sending for Level-2 Escalation.',
      actionRecommended: 'REOPEN_AND_ESCALATE'
    };
  } else if (reason && reason.length > 3) {
    return {
      result: 'UNCLEAR',
      confidenceScore: 65,
      reasoning_ta: 'சான்று மேலாய்வுக்கு உட்படுத்தப்பட்டு மனித சரிபார்ப்பிற்கு (Human Verification) அனுப்பப்படுகிறது.',
      reasoning_en: 'Evidence requires human verification by Collectorate Grievance Officer before field visit.',
      actionRecommended: 'HUMAN_VERIFICATION_QUEUE'
    };
  } else {
    return {
      result: 'DUPLICATE_OR_INVALID',
      confidenceScore: 25,
      reasoning_ta: 'தெளிவான காரணம் அல்லது புதிய சான்று இல்லை. தானியங்கி மேல்முறையீடு செய்ய முடியாது.',
      reasoning_en: 'Insufficient new evidence. Automatic reopening prevented to avoid redundant field visits.',
      actionRecommended: 'REJECT_AUTOMATIC_REOPEN'
    };
  }
}


