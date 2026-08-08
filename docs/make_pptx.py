import sys
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

def create_presentation():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank_layout = prs.slide_layouts[6]

    # Color Palette
    COLOR_BG_DARK = RGBColor(15, 23, 42)      # Deep Navy Slate
    COLOR_BG_LIGHT = RGBColor(248, 250, 252)  # Soft Light Slate
    COLOR_PRIMARY = RGBColor(217, 119, 6)     # Amber/Gold
    COLOR_TEXT_DARK = RGBColor(15, 23, 42)    # Dark Slate Text
    COLOR_TEXT_LIGHT = RGBColor(255, 255, 255)# White Text
    COLOR_MUTED = RGBColor(100, 116, 139)     # Slate Gray Text
    COLOR_CARD = RGBColor(255, 255, 255)      # White Card Background
    COLOR_ACCENT = RGBColor(13, 148, 136)     # Teal Accent
    COLOR_ALERT_BG = RGBColor(254, 243, 199)  # Light Amber Alert
    COLOR_ALERT_TEXT = RGBColor(146, 64, 14)  # Dark Amber Alert

    def set_slide_background(slide, color):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, Inches(13.333), Inches(7.5))
        bg.fill.solid()
        bg.fill.fore_color.rgb = color
        bg.line.fill.background()
        return bg

    def add_header(slide, title_text, category_text, dark_mode=False):
        # Category / Tracker Tag
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(11.733), Inches(0.4))
        tf_cat = cat_box.text_frame
        tf_cat.word_wrap = True
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category_text.upper()
        p_cat.font.size = Pt(11)
        p_cat.font.bold = True
        p_cat.font.color.rgb = COLOR_PRIMARY if dark_mode else COLOR_ACCENT

        # Main Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.75), Inches(11.733), Inches(0.8))
        tf_title = title_box.text_frame
        tf_title.word_wrap = True
        p_title = tf_title.paragraphs[0]
        p_title.text = title_text
        p_title.font.size = Pt(26)
        p_title.font.bold = True
        p_title.font.color.rgb = COLOR_TEXT_LIGHT if dark_mode else COLOR_TEXT_DARK

    def add_card(slide, left, top, width, height, bg_color=COLOR_CARD, border_color=COLOR_PRIMARY):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
        card.fill.solid()
        card.fill.fore_color.rgb = bg_color
        if border_color:
            card.line.color.rgb = border_color
            card.line.width = Pt(1.5)
        else:
            card.line.fill.background()
        return card

    # =========================================================================
    # SLIDE 1: TITLE SLIDE (Dark Navy Modern)
    # =========================================================================
    slide1 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide1, COLOR_BG_DARK)

    # Main Title Container
    tbox = slide1.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(11.333), Inches(3.5))
    tf = tbox.text_frame
    tf.word_wrap = True

    p0 = tf.paragraphs[0]
    p0.text = "🏛️ SaathAI · தமிழ்நாடு"
    p0.font.size = Pt(44)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_PRIMARY
    p0.space_after = Pt(10)

    p1 = tf.add_paragraph()
    p1.text = "World's First Trauma-Informed Governance AI for Disaster Relief"
    p1.font.size = Pt(24)
    p1.font.bold = True
    p1.font.color.rgb = COLOR_TEXT_LIGHT
    p1.space_after = Pt(16)

    p2 = tf.add_paragraph()
    p2.text = "“No one should face the system alone — 38 Districts of Tamil Nadu.”"
    p2.font.size = Pt(18)
    p2.font.italic = True
    p2.font.color.rgb = COLOR_MUTED

    # Footer Card
    add_card(slide1, 1.0, 5.4, 11.333, 1.2, bg_color=RGBColor(30, 41, 59), border_color=COLOR_ACCENT)
    fbox = slide1.shapes.add_textbox(Inches(1.2), Inches(5.5), Inches(10.933), Inches(1.0))
    ftf = fbox.text_frame
    fp = ftf.paragraphs[0]
    fp.text = "Built for GDG Coimbatore | Tech for Good: Built with AI | Tamil Nadu Statewide Edition v2.1"
    fp.font.size = Pt(13)
    fp.font.color.rgb = COLOR_TEXT_LIGHT

    # =========================================================================
    # SLIDE 2: THE REAL HUMAN PROBLEM (Ramesh's Story)
    # =========================================================================
    slide2 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide2, COLOR_BG_LIGHT)
    add_header(slide2, "The Real Human Problem: Disaster Relief Bottlenecks", "Problem & Evidence")

    # Card 1: Ramesh's Context
    add_card(slide2, 0.8, 1.8, 5.6, 5.0, bg_color=COLOR_CARD, border_color=COLOR_PRIMARY)
    box1 = slide2.shapes.add_textbox(Inches(1.0), Inches(2.0), Inches(5.2), Inches(4.6))
    tf1 = box1.text_frame
    tf1.word_wrap = True

    p = tf1.paragraphs[0]
    p.text = "👤 The Face of the Problem: Ramesh"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_after = Pt(12)

    bullets1 = [
        "• Grocery shopkeeper in flood-hit Cuddalore District.",
        "• Lost ₹50,000 in rice bags, sugar, and billing equipment in 3ft floodwaters.",
        "• Entitled to ₹20,000 SDRF government disaster relief.",
        "• Speaks only Tamil; cannot navigate English/bureaucratic forms.",
        "• Spent 3 days visiting 3 offices; facing ₹1,500 middleman demands."
    ]
    for b in bullets1:
        pb = tf1.add_paragraph()
        pb.text = b
        pb.font.size = Pt(14)
        pb.font.color.rgb = COLOR_TEXT_DARK
        pb.space_after = Pt(8)

    # Card 2: The Statewide System Crisis
    add_card(slide2, 6.8, 1.8, 5.7, 5.0, bg_color=RGBColor(254, 242, 242), border_color=RGBColor(239, 68, 68))
    box2 = slide2.shapes.add_textbox(Inches(7.0), Inches(2.0), Inches(5.3), Inches(4.6))
    tf2 = box2.text_frame
    tf2.word_wrap = True

    p = tf2.paragraphs[0]
    p.text = "⚠️ The Systemic Barrier in Tamil Nadu"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = RGBColor(185, 28, 28)
    p.space_after = Pt(12)

    bullets2 = [
        "• 86% Claim Failure Rate: Over 8 out of 10 affected citizens give up on claims.",
        "• Administrative Jargon Barrier: Complex multi-page Tamil/English PDF forms.",
        "• Lost Stock Records: Invoices destroyed in floodwaters leave citizens helpless.",
        "• Middleman Exploitation: Brokers charge ₹1,000–₹2,000 per application.",
        "• Trauma Blindness: Zero trauma-aware citizen intake anywhere in governance."
    ]
    for b in bullets2:
        pb = tf2.add_paragraph()
        pb.text = b
        pb.font.size = Pt(14)
        pb.font.color.rgb = COLOR_TEXT_DARK
        pb.space_after = Pt(8)

    # =========================================================================
    # SLIDE 3: THE SOLUTION — SaathAI
    # =========================================================================
    slide3 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide3, COLOR_BG_LIGHT)
    add_header(slide3, "SaathAI: Voice-First, Trauma-Informed Governance AI", "The Solution")

    # 3 Pillar Cards
    pillars = [
        ("🎤 1. Voice in Native Tamil", "Citizens speak naturally in any of 4 Tamil regional dialects (Kongu, Madras, Nellai, Delta). Zero typing required.", COLOR_PRIMARY),
        ("❤️ 2. Gemini Trauma Engine", "AI detects grief, fear, & shock. Automatically adapts font size, color palette, and speaks empathetic responses in Tamil.", COLOR_ACCENT),
        ("📄 3. 4-Minute Petition & Email", "Transforms unstructured spoken stories into official TN Revenue SDRF Annexure-IV petitions with Land Survey No. clustering.", COLOR_BG_DARK)
    ]

    for i, (title, desc, border_col) in enumerate(pillars):
        left_pos = 0.8 + i * 3.95
        add_card(slide3, left_pos, 1.8, 3.8, 5.0, bg_color=COLOR_CARD, border_color=border_col)
        cbox = slide3.shapes.add_textbox(Inches(left_pos + 0.2), Inches(2.1), Inches(3.4), Inches(4.4))
        ctf = cbox.text_frame
        ctf.word_wrap = True

        p = ctf.paragraphs[0]
        p.text = title
        p.font.size = Pt(18)
        p.font.bold = True
        p.font.color.rgb = border_col
        p.space_after = Pt(14)

        p_desc = ctf.add_paragraph()
        p_desc.text = desc
        p_desc.font.size = Pt(14)
        p_desc.font.color.rgb = COLOR_TEXT_DARK

    # =========================================================================
    # SLIDE 4: TECHNICAL ARCHITECTURE
    # =========================================================================
    slide4 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide4, COLOR_BG_DARK)
    add_header(slide4, "End-to-End AI Architecture & Government Dispatch", "Technical Pipeline", dark_mode=True)

    layers = [
        ("Layer 1: Voice & Dialect Intake", "Web Speech API + WhatsApp Audio parsing. Supports informal Tamil disaster vocabulary."),
        ("Layer 2: Gemini 1.5 Trauma Engine", "Extracts distress level (Low/Mod/High/Severe), emotions, loss items, and generates native Tamil empathy."),
        ("Layer 3: Land Survey Cluster Engine", "Normalizes Land Survey No. (e.g. 142/3B). Groups multi-merchant complaints for single officer notification."),
        ("Layer 4: Government Dispatch", "Generates official SDRF Annexure-IV PDF + SMS reference code + EmailJS alert to Revenue Inspector.")
    ]

    for i, (title, desc) in enumerate(layers):
        top_pos = 1.8 + i * 1.3
        add_card(slide4, 0.8, top_pos, 11.733, 1.1, bg_color=RGBColor(30, 41, 59), border_color=COLOR_ACCENT)
        box = slide4.shapes.add_textbox(Inches(1.1), Inches(top_pos + 0.15), Inches(11.1), Inches(0.8))
        tf = box.text_frame
        tf.word_wrap = True

        p0 = tf.paragraphs[0]
        p0.text = title
        p0.font.size = Pt(16)
        p0.font.bold = True
        p0.font.color.rgb = COLOR_PRIMARY

        p1 = tf.add_paragraph()
        p1.text = desc
        p1.font.size = Pt(13)
        p1.font.color.rgb = COLOR_TEXT_LIGHT

    # =========================================================================
    # SLIDE 5: STATEWIDE SCALE & IMPACT MODEL
    # =========================================================================
    slide5 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide5, COLOR_BG_LIGHT)
    add_header(slide5, "Statewide Impact: All 38 Districts of Tamil Nadu", "Scale & Fermi Model")

    # 4 Big Metric Stat Boxes
    stats = [
        ("320,000", "Affected Shopkeepers", "Per major monsoon season across 38 TN Districts"),
        ("75%", "Target Completion Rate", "Up from historic 14% completion rate"),
        ("₹351 Crore", "SDRF Relief Unlocked", "$42.1 Million USD injected into micro-businesses"),
        ("₹36 Crore", "Broker Fees Saved", "Direct savings kept in shopkeepers' pockets")
    ]

    for i, (num, label, desc) in enumerate(stats):
        col = i % 2
        row = i // 2
        left_pos = 0.8 + col * 5.95
        top_pos = 1.8 + row * 2.6

        add_card(slide5, left_pos, top_pos, 5.7, 2.3, bg_color=COLOR_CARD, border_color=COLOR_PRIMARY)
        sbox = slide5.shapes.add_textbox(Inches(left_pos + 0.3), Inches(top_pos + 0.2), Inches(5.1), Inches(1.9))
        stf = sbox.text_frame
        stf.word_wrap = True

        p_num = stf.paragraphs[0]
        p_num.text = num
        p_num.font.size = Pt(36)
        p_num.font.bold = True
        p_num.font.color.rgb = COLOR_PRIMARY
        p_num.space_after = Pt(4)

        p_lbl = stf.add_paragraph()
        p_lbl.text = label
        p_lbl.font.size = Pt(16)
        p_lbl.font.bold = True
        p_lbl.font.color.rgb = COLOR_TEXT_DARK

        p_desc = stf.add_paragraph()
        p_desc.text = desc
        p_desc.font.size = Pt(12)
        p_desc.font.color.rgb = COLOR_MUTED

    # =========================================================================
    # SLIDE 6: LAND SURVEY CLUSTER INNOVATION
    # =========================================================================
    slide6 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide6, COLOR_BG_LIGHT)
    add_header(slide6, "Innovation: Land Survey No. & Multi-Claim Email Aggregation", "Key Technical Innovation")

    # Left: The Problem vs Solution
    add_card(slide6, 0.8, 1.8, 5.6, 5.0, bg_color=COLOR_CARD, border_color=COLOR_ACCENT)
    box_l = slide6.shapes.add_textbox(Inches(1.0), Inches(2.0), Inches(5.2), Inches(4.6))
    tfl = box_l.text_frame
    tfl.word_wrap = True

    p = tfl.paragraphs[0]
    p.text = "📌 Land Survey Number (நில அளவை எண்) Intake"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_TEXT_DARK
    p.space_after = Pt(12)

    bullets_l = [
        "• Legal Precision: Captures Survey No. (e.g. 142/3B) / Patta No. for 100% legal alignment with TN Revenue Land Records (land.tn.gov.in).",
        "• Eliminates Verification Delays: Revenue Inspector can immediately locate flooded land parcels without manual field inquiries.",
        "• Voice Capturable: Citizens simply speak their survey number or patta number."
    ]
    for b in bullets_l:
        pb = tfl.add_paragraph()
        pb.text = b
        pb.font.size = Pt(14)
        pb.font.color.rgb = COLOR_TEXT_DARK
        pb.space_after = Pt(8)

    # Right: Cluster Email Banner Box
    add_card(slide6, 6.8, 1.8, 5.7, 5.0, bg_color=COLOR_ALERT_BG, border_color=COLOR_PRIMARY)
    box_r = slide6.shapes.add_textbox(Inches(7.0), Inches(2.0), Inches(5.3), Inches(4.6))
    tfr = box_r.text_frame
    tfr.word_wrap = True

    p = tfr.paragraphs[0]
    p.text = "🚨 Automated Community Survey Cluster Email"
    p.font.size = Pt(18)
    p.font.bold = True
    p.font.color.rgb = COLOR_ALERT_TEXT
    p.space_after = Pt(12)

    bullets_r = [
        "• Multi-Claim Aggregation: Automatically detects when multiple shopkeepers file claims for the SAME Survey Number.",
        "• Single Consolidated Email: Groups all shopkeeper petitions for Survey No. 142/3B into ONE urgent email notification.",
        "• Immediate Spot Inspection Trigger: Forces immediate block-level inspection by the Tahsildar / Revenue Inspector!"
    ]
    for b in bullets_r:
        pb = tfr.add_paragraph()
        pb.text = b
        pb.font.size = Pt(14)
        pb.font.color.rgb = COLOR_TEXT_DARK
        pb.space_after = Pt(8)

    # =========================================================================
    # SLIDE 7: DEPLOYMENT & DISTRIBUTION BLUEPRINT
    # =========================================================================
    slide7 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide7, COLOR_BG_LIGHT)
    add_header(slide7, "Statewide Ground Distribution Blueprint (Post-Hackathon)", "Go-To-Market Strategy")

    channels = [
        ("1. Merchant Guilds", "Partner with Tamil Nadu Vanigar Sangam (1,500+ chapters across 312 Taluks) for WhatsApp broadcasts."),
        ("2. WhatsApp Voice Bot", "Zero-install WhatsApp audio parsing. Ramesh sends a voice note and receives a PDF claim petition."),
        ("3. e-Sevai & Field Volunteers", "12,500 Common Service Centers + NGO volunteers with budget tablets in relief camps."),
        ("4. QR Code Flysheets", "Printed QR posters at Revenue Offices: 'தமிழில் பேசுங்கள் — நிவாரண மனு தயார்!'.")
    ]

    for i, (title, desc) in enumerate(channels):
        col = i % 2
        row = i // 2
        left_pos = 0.8 + col * 5.95
        top_pos = 1.8 + row * 2.6

        add_card(slide7, left_pos, top_pos, 5.7, 2.3, bg_color=COLOR_CARD, border_color=COLOR_ACCENT)
        cbox = slide7.shapes.add_textbox(Inches(left_pos + 0.3), Inches(top_pos + 0.25), Inches(5.1), Inches(1.8))
        ctf = cbox.text_frame
        ctf.word_wrap = True

        p_t = ctf.paragraphs[0]
        p_t.text = title
        p_t.font.size = Pt(17)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_TEXT_DARK
        p_t.space_after = Pt(8)

        p_d = ctf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(13)
        p_d.font.color.rgb = COLOR_MUTED

    # =========================================================================
    # SLIDE 8: RAMESH'S 4-MINUTE USER JOURNEY
    # =========================================================================
    slide8 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide8, COLOR_BG_LIGHT)
    add_header(slide8, "Ramesh's 4-Minute Journey: From Disaster to Claim", "User Flow")

    steps = [
        ("Min 0:00", "Discovery", "Receives WhatsApp voice link from Traders Guild."),
        ("Min 0:30", "Voice Input", "Speaks 45-second loss story in natural Tamil."),
        ("Min 1:30", "AI Empathy", "Gemini detects distress → UI simplifies & speaks empathy."),
        ("Min 2:30", "Quick Details", "Answers 6 quick prompts (Name, District, Survey No 142/3B, Losses)."),
        ("Min 3:45", "Fulfillment", "Gets SDRF Annexure PDF + Ref ID + Consolidated Email sent to RI!")
    ]

    for i, (time_lbl, stage_lbl, desc) in enumerate(steps):
        left_pos = 0.8 + i * 2.35
        add_card(slide8, left_pos, 1.8, 2.2, 5.0, bg_color=COLOR_CARD, border_color=COLOR_PRIMARY)
        sbox = slide8.shapes.add_textbox(Inches(left_pos + 0.15), Inches(2.0), Inches(1.9), Inches(4.5))
        stf = sbox.text_frame
        stf.word_wrap = True

        p_t = stf.paragraphs[0]
        p_t.text = time_lbl
        p_t.font.size = Pt(16)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_PRIMARY
        p_t.space_after = Pt(6)

        p_s = stf.add_paragraph()
        p_s.text = stage_lbl
        p_s.font.size = Pt(14)
        p_s.font.bold = True
        p_s.font.color.rgb = COLOR_TEXT_DARK
        p_s.space_after = Pt(10)

        p_d = stf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(12)
        p_d.font.color.rgb = COLOR_MUTED

    # =========================================================================
    # SLIDE 9: FEASIBILITY, SECURITY & UN SDGs
    # =========================================================================
    slide9 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide9, COLOR_BG_LIGHT)
    add_header(slide9, "Feasibility, Security & UN Sustainable Development Goals", "SDG & Compliance")

    sdg_items = [
        ("🔒 Data Security", "Client-side processing; zero persistent cloud PII storage. Compliant with DPDP Act 2023."),
        ("⚡ 24-Hour Feasibility", "Working core prototype built in 24 hours. Deployable via NGO partner within 7 days."),
        ("⚖️ UN SDG 16.3 & 16.6", "Access to justice & accountable government institutions for vulnerable populations."),
        ("💚 UN SDG 3 & 10", "Good health/wellbeing through trauma-aware design + reduced inequality for illiterate citizens.")
    ]

    for i, (title, desc) in enumerate(sdg_items):
        col = i % 2
        row = i // 2
        left_pos = 0.8 + col * 5.95
        top_pos = 1.8 + row * 2.6

        add_card(slide9, left_pos, top_pos, 5.7, 2.3, bg_color=COLOR_CARD, border_color=COLOR_ACCENT)
        box = slide9.shapes.add_textbox(Inches(left_pos + 0.3), Inches(top_pos + 0.25), Inches(5.1), Inches(1.8))
        tf = box.text_frame
        tf.word_wrap = True

        p_t = tf.paragraphs[0]
        p_t.text = title
        p_t.font.size = Pt(17)
        p_t.font.bold = True
        p_t.font.color.rgb = COLOR_TEXT_DARK
        p_t.space_after = Pt(8)

        p_d = tf.add_paragraph()
        p_d.text = desc
        p_d.font.size = Pt(13)
        p_d.font.color.rgb = COLOR_MUTED

    # =========================================================================
    # SLIDE 10: CONCLUSION & CALL TO ACTION (Dark Navy)
    # =========================================================================
    slide10 = prs.slides.add_slide(blank_layout)
    set_slide_background(slide10, COLOR_BG_DARK)

    tbox10 = slide10.shapes.add_textbox(Inches(1.0), Inches(1.8), Inches(11.333), Inches(4.5))
    tf10 = tbox10.text_frame
    tf10.word_wrap = True

    p0 = tf10.paragraphs[0]
    p0.text = "“Disasters don't ask for paperwork.\nAccessing relief shouldn't require a degree in bureaucracy.”"
    p0.font.size = Pt(30)
    p0.font.bold = True
    p0.font.color.rgb = COLOR_PRIMARY
    p0.space_after = Pt(24)

    p1 = tf10.add_paragraph()
    p1.text = "SaathAI is ready to ensure no citizen in Tamil Nadu faces the system alone."
    p1.font.size = Pt(20)
    p1.font.color.rgb = COLOR_TEXT_LIGHT
    p1.space_after = Pt(20)

    p2 = tf10.add_paragraph()
    p2.text = "Thank You! | Questions & Judges Q&A"
    p2.font.size = Pt(24)
    p2.font.bold = True
    p2.font.color.rgb = COLOR_ACCENT

    # Save presentation
    output_path = os.path.join(os.getcwd(), "SaathAI_Statewide_Pitch_Deck.pptx")
    prs.save(output_path)
    print(f"SUCCESS: PowerPoint presentation saved to {output_path}")

if __name__ == "__main__":
    create_presentation()
