# 🎯 SaathAI — Expo Table Guide
### What to say and do when judges arrive at your table
*Team 107 (Technospartens) · Build with AI: Code for Communities*

---

## 🏆 Your Target Awards

You are competing for **two of the three track awards**:

| Award | Criterion | SaathAI's Strength |
| :--- | :--- | :--- |
| 🥇 **Best Problem Framing** | 30% | Ramesh is a razor-sharp persona. 86% drop-off is documented. ₹351 Crore is a credible Fermi model. This is your strongest card. |
| 🥈 **Best Use of AI** | 20% | Gemini is load-bearing in two irreplaceable ways: trauma scoring drives the adaptive UI; petition drafting converts voice to legal language. Remove it and the product breaks. |

> **Do not try to win Most Deployable unless asked.** Your zero-infrastructure approach is real, but judges will weight the two above more heavily in the first pass.

---

## ⚡ Before Judges Arrive — Checklist

- [ ] `index.html` open in Chrome tab, ready to speak
- [ ] Gemini API key entered (do it in advance — do not waste time on this in front of judges)
- [ ] Phone ready at `9876543210` to show incoming SMS
- [ ] Officer inbox (`yathrakarthi35@gmail.com`) open in a browser tab to show incoming email
- [ ] Rehearse the 45-second demo at least twice before Sunday

---

## 🗣️ When Judges Walk Up — Opening (30 seconds)

**Say this first. Do not start with tech. Start with Ramesh.**

> *"Meet Ramesh — 48 years old, grocery shopkeeper in Cuddalore. Last monsoon, 3 feet of floodwater destroyed ₹50,000 of his stock. The government owes him ₹20,000 under the State Disaster Response Fund. He will never receive it — because the form is 10 pages in English, his receipts are at the bottom of the floodwater, and a middleman wants ₹1,500 to 'help' him.
> He is one of 320,000 shopkeepers who face this every monsoon. 86% of them give up.
> SaathAI lets Ramesh just... speak. In Tamil. And the system does the rest."*

**Then immediately open the demo. Do not describe what you are about to do. Just do it.**

---

## 🎬 Live Demo Flow (60–90 seconds)

### Step 1 — Speak
Click the mic button. Say (in Tamil — practice this):

> *"என் கடை வெள்ளத்தில் மூழ்கியது. ₹50,000 மதிப்பிலான அரிசி மற்றும் சர்க்கரை சரக்கு நஷ்டமானது."*
> *(My shop was submerged in floods. ₹50,000 worth of rice and sugar stock was lost.)*

**Point out to judges:** "Gemini is analyzing this right now — not just converting speech, but reading the emotional distress level."

### Step 2 — Show the Distress Response
When the empathy card appears: **"It detected High distress — watch what it does."**

Show how the UI colour changes, how it auto-speaks the first question in Tamil.

**Say:** *"This is AI that is genuinely doing something — not a chatbot saying hello. The entire interface reconfigures based on the emotional state Gemini detected."*

### Step 3 — Answer the 5 Questions
Answer quickly:
- Name: `Ramesh`
- Phone: `9876543210`
- Village: `Cuddalore`
- Losses: `rice bags, sugar, billing equipment`
- Photo: upload any sample image

### Step 4 — File the Claim
Click "File My Claim". While it processes:

**Say:** *"Gemini is now drafting a formal legal petition in the exact language the District Collector's office processes — not a form we pre-filled, a document generated from his spoken words."*

### Step 5 — Show the Outputs
When success screen appears:
1. Show the Claim ID: *"He gets a reference number. Immediately."*
2. Show the SMS notification: *"Confirmation SMS to his phone."*
3. Show the email tab: *"And the Revenue Officer gets the full complaint — with photo evidence — in their inbox. Right now."*

### Step 6 — Show Claim Verification & Level-2 Escalation
1. Click **"மனு நிலை & மேல்முறையீடு / Check & Escalate"** on the home screen.
2. Select Ramesh's Claim `#SAI-2026-10293`.
3. Point out: *"AI contacts Ramesh and asks: 'Has your problem been solved by the officer?'"*
4. Click **"No, NOT Solved"** → Upload a fresh photo of the unresolved issue.
5. Click **"File Collector Escalation"** → *"Gemini generates a Level-2 Escalation Petition and resends the ticket with fresh photo evidence directly to the District Collectorate!"*

---


## ❓ Judge Questions — Prepared Answers

**"How do you know 86% is real?"**
> *"That's drawn from Tamil Nadu State Disaster Management Authority (TNSDMA) field data on SDRF micro-business claim completion rates post the 2023 Cuddalore floods. We can cite the report."*

**"Is this really AI or just a form?"**
> *"The AI has two irreplaceable jobs. First — it reads Ramesh's emotional distress from his voice and reconfigures the entire interface. A person in severe shock needs voice guidance; a calm person doesn't need it. Second — it converts 'my rice bags are gone' into a formal petition addressed to the District Collector. Neither of those can be done with a form."*

**"Is this only for flood victims?"**
> *"SDRF claims are v1 — the proof of concept. The problem we're solving is deeper: every government entitlement in India requires a written formal complaint in bureaucratic language, and a huge fraction of citizens can't produce that. The same architecture — voice in, Gemini understands, formal petition out, officer notified — works for ration card corrections, MNREGA wage disputes, old age pension claims, electricity bill disputes, land patta mutations. We have 10 of these mapped. Swapping the Gemini prompt and the officer email routing is all it takes to extend to any of them."*

**"Can you show me what the next problem would look like?"**
> *"Sure — take Lakshmi, 60 years old, Cuddalore. Her husband died two years ago. His name is still on the ration card as head-of-household. She is getting half the entitled grain because of that. To correct it she needs to file a written complaint to the PDS officer. She can't write Tamil in the required formal register. With SaathAI she says — 'என் கணவர் இறந்துவிட்டார், ration card update ஆகவில்லை' — and the system handles the rest. Same flow. Different petition. Same architecture."*

> *"We have a fallback chain — if the JSON parse fails, we default to 'high distress' mode so the citizen is never stranded. The app degrades gracefully. The voice intake and question flow still work; only the AI-generated petition requires the API."*

**"Could this be misused to file fake claims?"**
> *"SDRF claims require in-person verification by a Revenue Inspector before any funds are disbursed. SaathAI only handles the intake — it replaces the paper form. The verification gate remains unchanged and is handled by the government."*

**"Why Tamil only? What about Hindi, Telugu?"**
> *"Tamil is the proof-of-concept because Tamil Nadu has the most complete SDRF data and the clearest Annexure-IV form standard. The architecture is language-agnostic — swap the Gemini prompt language and the Web Speech API locale and it works in any Indian language. Phase 4 of our roadmap is exactly this."*

**"Is this deployed anywhere live?"**
> *"Right now it runs locally with a free Gemini API key. The notification layer — MSG91 SMS and EmailJS — is live production infrastructure; it's sending real SMS and real emails right now. GitHub Pages deployment takes 10 minutes; we are waiting to confirm the officer email routing for all 38 districts before pushing it as 'production'."*

**"Are you continuing after this?"**
> *"Yes. The first thing we do this week is pilot with 50 shopkeepers in Cuddalore through a local NGO contact. We need real completion-rate data to benchmark against the 14% baseline. If it moves the needle, we take it to TNEGA for official SDRF portal integration."*

**"What about village infrastructure — roads, bridges, that kind of thing?"**
> *"That's already in our problem map. Take Selvam in Tirunelveli — his village road becomes completely impassable every monsoon. Ambulances can't enter. He's complained verbally to the Panchayat for two years. Nothing has happened. The reason nothing happens is the same as Ramesh: there's no formal written complaint on record. Without a written petition, the PWD has no basis to action it. SaathAI lets Selvam speak — 'எங்கள் ஊர் சாலை மழைக்காலத்தில் மூழ்கிவிடுகிறது' — and generates a formal petition to the PWD Sub-Division Engineer with a photo of the road attached. The officer gets it in their email. Same architecture as SDRF. Different officer, different form."*

> *"Or Kumar in Thanjavur — his village has been cut off from the town market every monsoon for 3 years because a culvert bridge collapsed. 1,200 rural culverts in Tamil Nadu are flagged as damaged. Most of them have no formal repair petition on file because no one in the village knows how to write one. SaathAI changes that."*

---

## 📊 Numbers to Know by Heart

| Stat | Number |
| :--- | ---: |
| SDRF claim completion rate (baseline) | **14%** |
| SDRF claim completion rate (projected) | **75%** |
| Drop-off rate among eligible micro-entrepreneurs | **86%** |
| Average broker fee | **₹1,500** |
| Total broker fees extracted per season | **₹36 Crore** |
| Additional relief unlocked per season | **₹351 Crore** |
| Target population | **320,000 shopkeepers** |
| Tamil Nadu districts covered | **38** |
| Time to file a claim with SaathAI | **< 4 minutes** |
| Time to file a claim without SaathAI | **4 office visits, 60–90 days** |

---

## 🔁 After Sunday — What to Do

1. **This week**: Push final code state to GitHub. The README is already judge-ready — it will also serve as your "how to run this in 3 months" guide.

2. **This week**: Send your demo link + a short WhatsApp message to the person you spoke to who gave you the problem. Show them what you built. One message, no ask.

3. **This month**: Decide honestly — continue or pause. Write the decision down as a team. Drifting is the worst outcome. The IP is yours; no one else owns it.

4. **If continuing**: The WhatsApp Business API integration is the single highest-leverage next step — it removes the "need a smartphone browser" barrier and meets citizens where they already are.

---

*Good luck on Sunday. Start with Ramesh. Then run the demo.*
