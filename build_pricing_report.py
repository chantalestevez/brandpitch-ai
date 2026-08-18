from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_BREAK
from docx.enum.table import WD_ROW_HEIGHT_RULE
from datetime import date

OUT = "BrandPitch_International_Pricing_Strategy.docx"
NAVY = "0F1B2D"; PURPLE = "B25EE3"; LILAC = "F4EAF9"; PALE = "F3F5F8"
INK = "172033"; MUTED = "5E6878"; WHITE = "FFFFFF"; GREEN = "167C5A"; GOLD = "A66A00"

SOURCES = {
  "beacons": ("Beacons pricing", "https://help.beacons.ai/en/articles/4695681"),
  "beacons_live": ("Beacons live pricing page", "https://beacons.dev/i/pricing"),
  "stan": ("Stan Store pricing", "https://stan.store/blog/stan-store-pricing/"),
  "canva": ("Canva pricing", "https://www.canva.com/pricing/"),
  "jasper": ("Jasper pricing and trial FAQ", "https://www.jasper.ai/free-trial"),
  "mailshake": ("Mailshake pricing", "https://mailshake.com/pricing/"),
  "lemlist": ("lemlist pricing", "https://www.lemlist.com/pricing"),
  "stripe_saas": ("Stripe: SaaS pricing strategies", "https://stripe.com/resources/more/software-pricing-models-and-strategies-for-saas-businesses"),
  "stripe_geo": ("Stripe: geographic pricing", "https://stripe.com/resources/more/geographic-pricing-in-practice"),
  "stripe_local": ("Stripe: local-currency payments", "https://docs.stripe.com/payments/checkout/localize-prices"),
  "stripe_adaptive": ("Stripe: Adaptive Pricing", "https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing"),
  "paddle": ("Paddle: localized pricing", "https://developer.paddle.com/build/products/offer-localized-pricing/"),
}

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr(); shd = tcPr.find(qn('w:shd'))
    if shd is None: shd = OxmlElement('w:shd'); tcPr.append(shd)
    shd.set(qn('w:fill'), fill)

def margins(cell, top=100, start=130, bottom=100, end=130):
    tc = cell._tc; tcPr = tc.get_or_add_tcPr(); tcMar = tcPr.first_child_found_in('w:tcMar')
    if tcMar is None: tcMar = OxmlElement('w:tcMar'); tcPr.append(tcMar)
    for tag, val in [('top',top),('start',start),('bottom',bottom),('end',end)]:
        el = tcMar.find(qn('w:'+tag))
        if el is None: el=OxmlElement('w:'+tag); tcMar.append(el)
        el.set(qn('w:w'), str(val)); el.set(qn('w:type'),'dxa')

def borders(table, color="D8DEE8", size="6"):
    tblPr=table._tbl.tblPr; b=tblPr.find(qn('w:tblBorders'))
    if b is None: b=OxmlElement('w:tblBorders'); tblPr.append(b)
    for edge in ('top','left','bottom','right','insideH','insideV'):
        el=OxmlElement('w:'+edge); el.set(qn('w:val'),'single'); el.set(qn('w:sz'),size); el.set(qn('w:color'),color); b.append(el)

def set_table_widths(table, widths):
    table.autofit=False
    tblPr=table._tbl.tblPr
    tblW=tblPr.find(qn('w:tblW'))
    if tblW is None:
        tblW=OxmlElement('w:tblW'); tblPr.append(tblW)
    tblW.set(qn('w:w'), str(sum(widths))); tblW.set(qn('w:type'),'dxa')
    grid=table._tbl.tblGrid
    for x in list(grid): grid.remove(x)
    for w in widths:
        gc=OxmlElement('w:gridCol'); gc.set(qn('w:w'),str(w)); grid.append(gc)
    for row in table.rows:
        for i,c in enumerate(row.cells):
            tcPr=c._tc.get_or_add_tcPr(); tcW=tcPr.find(qn('w:tcW'))
            if tcW is None: tcW=OxmlElement('w:tcW'); tcPr.append(tcW)
            tcW.set(qn('w:w'),str(widths[i])); tcW.set(qn('w:type'),'dxa')
            margins(c); c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER

def hyperlink(paragraph, text, url, color=PURPLE):
    part=paragraph.part; rid=part.relate_to(url,'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink',is_external=True)
    h=OxmlElement('w:hyperlink'); h.set(qn('r:id'),rid)
    r=OxmlElement('w:r'); rPr=OxmlElement('w:rPr')
    c=OxmlElement('w:color'); c.set(qn('w:val'),color); rPr.append(c)
    u=OxmlElement('w:u'); u.set(qn('w:val'),'single'); rPr.append(u); r.append(rPr)
    t=OxmlElement('w:t'); t.text=text; r.append(t); h.append(r); paragraph._p.append(h)

def source_note(doc, keys):
    p=doc.add_paragraph(style='Source Note'); p.add_run('Sources: ').bold=True
    for i,k in enumerate(keys):
        if i: p.add_run(' · ')
        hyperlink(p, SOURCES[k][0], SOURCES[k][1], MUTED)

def add_bullet(doc, text, bold_lead=None):
    p=doc.add_paragraph(style='List Bullet')
    if bold_lead and text.startswith(bold_lead):
        p.add_run(bold_lead).bold=True; p.add_run(text[len(bold_lead):])
    else: p.add_run(text)
    return p

def callout(doc, label, text, fill=LILAC):
    t=doc.add_table(rows=1, cols=1); t.alignment=WD_TABLE_ALIGNMENT.CENTER; set_table_widths(t,[9360]); borders(t, fill, '4'); shade(t.cell(0,0),fill)
    p=t.cell(0,0).paragraphs[0]; p.paragraph_format.space_after=Pt(0)
    r=p.add_run(label.upper()+"  "); r.bold=True; r.font.color.rgb=RGBColor.from_string(PURPLE)
    p.add_run(text)
    doc.add_paragraph().paragraph_format.space_after=Pt(0)

def table(doc, headers, rows, widths, font=9):
    t=doc.add_table(rows=1, cols=len(headers)); t.alignment=WD_TABLE_ALIGNMENT.CENTER
    for i,h in enumerate(headers):
        shade(t.rows[0].cells[i],NAVY); p=t.rows[0].cells[i].paragraphs[0]; p.alignment=WD_ALIGN_PARAGRAPH.LEFT; p.paragraph_format.left_indent=Pt(0); p.paragraph_format.first_line_indent=Pt(0)
        r=p.add_run(h); r.bold=True; r.font.color.rgb=RGBColor.from_string(WHITE); r.font.size=Pt(font)
    for ri,row in enumerate(rows):
        cells=t.add_row().cells
        if ri%2: [shade(c,'F8F9FB') for c in cells]
        for i,val in enumerate(row):
            p=cells[i].paragraphs[0]; p.paragraph_format.space_after=Pt(0); p.paragraph_format.left_indent=Pt(0); p.paragraph_format.first_line_indent=Pt(0); r=p.add_run(str(val)); r.font.size=Pt(font)
    set_table_widths(t,widths); borders(t)
    t.rows[0]._tr.get_or_add_trPr().append(OxmlElement('w:tblHeader'))
    doc.add_paragraph().paragraph_format.space_after=Pt(0)
    return t

doc=Document(); sec=doc.sections[0]
sec.page_width=Inches(8.5); sec.page_height=Inches(11); sec.top_margin=Inches(0.82); sec.bottom_margin=Inches(0.78); sec.left_margin=Inches(1); sec.right_margin=Inches(1); sec.header_distance=Inches(.38); sec.footer_distance=Inches(.4)
styles=doc.styles
normal=styles['Normal']; normal.font.name='Aptos'; normal.font.size=Pt(10.5); normal.font.color.rgb=RGBColor.from_string(INK); normal.paragraph_format.space_after=Pt(6); normal.paragraph_format.line_spacing=1.1
for name,size,before,after,color in [('Title',30,0,8,NAVY),('Subtitle',13,0,8,MUTED),('Heading 1',18,16,8,NAVY),('Heading 2',13.5,12,5,PURPLE),('Heading 3',11.5,8,4,NAVY)]:
    s=styles[name]; s.font.name='Aptos Display' if name!='Normal' else 'Aptos'; s.font.size=Pt(size); s.font.bold=name!='Subtitle'; s.font.color.rgb=RGBColor.from_string(color); s.paragraph_format.space_before=Pt(before); s.paragraph_format.space_after=Pt(after); s.paragraph_format.keep_with_next=True
for n in ['List Bullet','List Number']:
    s=styles[n]; s.font.name='Aptos'; s.font.size=Pt(10.5); s.paragraph_format.left_indent=Inches(.3); s.paragraph_format.first_line_indent=Inches(-.18); s.paragraph_format.space_after=Pt(4); s.paragraph_format.line_spacing=1.1
cb=styles.add_style('Compact Bullet',WD_STYLE_TYPE.PARAGRAPH); cb.base_style=styles['List Bullet']; cb.font.name='Aptos'; cb.font.size=Pt(9.4); cb.paragraph_format.left_indent=Inches(.28); cb.paragraph_format.first_line_indent=Inches(-.16); cb.paragraph_format.space_after=Pt(2); cb.paragraph_format.line_spacing=1.02
sn=styles.add_style('Source Note',WD_STYLE_TYPE.PARAGRAPH); sn.font.name='Aptos'; sn.font.size=Pt(8); sn.font.color.rgb=RGBColor.from_string(MUTED); sn.paragraph_format.space_before=Pt(3); sn.paragraph_format.space_after=Pt(8)

# Header/footer
hp=sec.header.paragraphs[0]; hp.text='BRANDPITCH  /  PRICING STRATEGY'; hp.style=styles['Source Note']
hp.paragraph_format.space_after=Pt(0)
fp=sec.footer.paragraphs[0]; fp.alignment=WD_ALIGN_PARAGRAPH.RIGHT
fp.add_run('BrandPitch confidential  •  August 2026  •  ')
fld=OxmlElement('w:fldSimple'); fld.set(qn('w:instr'),'PAGE'); fp._p.append(fld)
for r in fp.runs: r.font.size=Pt(8); r.font.color.rgb=RGBColor.from_string(MUTED)

# Cover
doc.add_paragraph().paragraph_format.space_after=Pt(88)
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=p.add_run('PRICING & PACKAGING RESEARCH'); r.bold=True; r.font.size=Pt(10); r.font.color.rgb=RGBColor.from_string(PURPLE)
p=doc.add_paragraph(style='Title'); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run('BrandPitch International\nPricing Strategy')
p=doc.add_paragraph(style='Subtitle'); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.add_run('A launch-ready freemium model for independent creators—built to travel beyond Switzerland')
doc.add_paragraph().paragraph_format.space_after=Pt(26)
callout(doc,'Recommendation','Launch with Free, Creator, and Pro. Price at US$0 / US$12 / US$24 monthly, offer a 20% annual discount, localize currencies at checkout, and test purchasing-power adjustments only after country-level conversion data is reliable.')
p=doc.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(42)
r=p.add_run('Prepared 18 August 2026  |  Research reflects public pricing observed in August 2026'); r.font.size=Pt(9); r.font.color.rgb=RGBColor.from_string(MUTED)
doc.add_page_break()

doc.add_heading('Executive decision',0)
doc.add_heading('The recommended model',1)
doc.add_paragraph('BrandPitch should monetize the creator’s progression from “help me write this pitch” to “help me run a repeatable outreach system.” The free plan must deliver a complete first success; paid plans should unlock frequency, workflow, learning, and professional control—not basic dignity or data portability.')
table(doc,['Plan','Who it is for','Monthly','Annual equivalent','Primary upgrade logic'],[
 ('Free','New or occasional creator','$0','$0','Prove the workflow'),
 ('Creator','Consistent solo outreach','$12','$9.60/mo ($115.20/yr)','More volume + organization'),
 ('Pro','Creators treating partnerships as a business','$24','$19.20/mo ($230.40/yr)','Automation + performance + control'),
 ('Studio (later)','Managers / small creator teams','$59','$47.20/mo ($566.40/yr)','Seats, shared assets, oversight'),
],[1250,1800,1050,1800,3460])
doc.add_heading('Why this shape fits BrandPitch',1)
add_bullet(doc,'The US$12 entry tier sits near Beacons Creator ($10/month) and far below broad outbound systems, while reflecting BrandPitch’s specialized creator workflow.')
add_bullet(doc,'The US$24 Pro tier remains below Stan Creator ($29/month) and rewards serious outreach behavior without pretending BrandPitch already replaces a full sales-engagement platform.')
add_bullet(doc,'A permanent free tier is a distribution engine for an international creator audience, but its limits must create a natural “I’m doing this regularly now” upgrade moment.')
add_bullet(doc,'Usage should be expressed as “AI pitches” and “emails sent,” not opaque credits. Simple limits are easier to understand across languages and markets.')
source_note(doc,['beacons','stan','mailshake','lemlist','stripe_saas'])
callout(doc,'Important product constraint','The present V1 sends through one centrally configured BrandPitch Gmail identity. Before monetized scale, move toward user-connected mailboxes or a dedicated, reputation-managed sending architecture. This is a deliverability, trust, attribution, and abuse-control prerequisite—not merely a premium feature.')

doc.add_page_break(); doc.add_heading('What BrandPitch is pricing',0)
doc.add_paragraph('The current product combines five jobs in one creator-specific workflow: capture creator context, generate a tailored pitch, edit and attach proof, send the message, and track sent mail and attributable replies. It also supports reusable templates. V1 does not yet include discovery, sequences, deal pipelines, analytics, teams, or user-owned sending identities.')
doc.add_heading('Value metric: successful outreach capacity',1)
doc.add_paragraph('The best initial pricing metric is a hybrid subscription with transparent monthly allowances. AI generations approximate variable cost; outbound sends approximate delivered workflow value and operational risk. Feature access then separates maturity levels.')
table(doc,['Candidate metric','Strength','Weakness','Decision'],[
 ('AI generations','Predictable cost guardrail','Regeneration does not equal customer value','Use as a visible allowance'),
 ('Emails sent','Close to workflow value','Reply rates vary; abuse risk','Use as a visible allowance'),
 ('Contacts / brands','Easy to count','Punishes careful research and repeats','Do not lead with it'),
 ('Seats','Works for managers and agencies','Irrelevant to solo users','Use only for Studio'),
 ('Replies / deals won','Strong value signal','Attribution and gaming complexity','Measure, do not bill on it'),
],[1500,2200,2600,3060])
doc.add_heading('Packaging principles',1)
for x in [
 'Free must complete the core job: profile → generate → edit → copy or send → see history.',
 'Do not gate language quality, core privacy, unsubscribe/suppression safeguards, or export of the user’s own data.',
 'Gate scale and leverage: higher allowances, multiple profiles/voices, scheduled follow-ups, analytics, integrations, and team workflows.',
 'Use soft-limit warnings at 70%, 90%, and 100%; preserve drafts and history when limits are reached.',
 'Allow occasional users to buy a small, non-expiring generation pack later, but do not launch with add-ons until plan conversion is understood.'
]: add_bullet(doc,x)

doc.add_page_break(); doc.add_heading('Recommended feature entitlements',0)
doc.add_paragraph('The table is a target-state package. Items marked “roadmap” are appropriate tier boundaries but should not be sold until implemented and reliable.')
table(doc,['Capability','Free','Creator — $12','Pro — $24','Studio — later'],[
 ('AI pitch generations','5 / month','40 / month','150 / month','500 pooled'),
 ('Regenerations','Count toward limit','Count toward limit','Count toward limit','Count toward pool'),
 ('Outbound sends','5 / month¹','50 / month','250 / month','1,000 pooled'),
 ('Creator profiles / voices','1','1','3','10'),
 ('Templates','3','Unlimited','Unlimited + folders','Shared library'),
 ('Attachments','Yes; sensible size cap','Yes','Yes','Yes'),
 ('Sent history','30 days','Unlimited','Unlimited','Unlimited'),
 ('Reply inbox','30 days','Unlimited','Unlimited','Unified by creator'),
 ('Languages / localized tone','All supported','All supported','All + saved variants','All'),
 ('Brand/contact discovery','Preview / none','25 lookups/mo (roadmap)','150/mo (roadmap)','Pooled (roadmap)'),
 ('Follow-up reminders','—','Manual reminders (roadmap)','Sequences + scheduling (roadmap)','Team sequences (roadmap)'),
 ('Performance analytics','Personal baseline','Basic reply metrics','Advanced by template/tone','Portfolio dashboard'),
 ('Sending identity','Copy/export or verified send','1 connected mailbox²','3 mailboxes²','Pooled mailboxes²'),
 ('Data export','Yes','Yes','Yes','Admin export'),
 ('Support','Help center','Email','Priority','Onboarding + priority'),
],[2100,1400,1700,1700,2460],8.2)
p=doc.add_paragraph(style='Source Note'); p.add_run('¹ Consider copy/export only until abuse controls and sender architecture are production-ready. ² Target state: creator-owned or properly provisioned sending identity.')
doc.add_heading('What should remain free',1)
doc.add_paragraph('Free should include the complete editor, all three current tones, basic profile personalization, attachments, copy/export, a small template allowance, and short history. These are part of experiencing the product—not premium luxuries. Avoid a free trial that expires before a creator has a real brand opportunity; creator pitching is episodic.')
doc.add_heading('What earns payment',1)
doc.add_paragraph('Creator sells consistency: enough monthly volume, unlimited templates/history, a connected mailbox, and basic reply learning. Pro sells commercial leverage: multiple voices, follow-up automation, higher volume, advanced analytics, and prioritized support. Studio should wait until multi-creator management exists and demand is evidenced.')

doc.add_heading('Competitive evidence',0)
doc.add_paragraph('Comparable products span three different categories. Creator platforms establish consumer willingness to pay; AI writing tools show the premium for broad content generation; outbound tools show the price ceiling once automation, deliverability, and integrations become substantial.')
table(doc,['Product / category','Public price observed','Packaging signal for BrandPitch'],[
 ('Beacons / creator suite','Free; Creator $10; Plus $30; Max $90 monthly','Freemium and a $10 entry point are normalized; AI outreach appears in Creator.'),
 ('Stan / creator commerce','Creator $29; Creator Pro $99 monthly','Established creator businesses will pay more when revenue tooling is broad.'),
 ('Canva / creative SaaS','Free; Pro $144/year; Business $250/year per person','Large free allowance plus clear professional upgrade; annual savings are normal.'),
 ('Jasper / AI marketing','Creator $49 monthly or $39 monthly billed yearly; Pro higher','General-purpose AI content supports a much higher price than a focused pitch utility.'),
 ('Mailshake / outbound','Starter $29; Email Outreach $49; Sales Engagement $99 monthly','Automation, integrations, and send infrastructure justify higher B2B pricing.'),
 ('lemlist / outbound','Email $69 monthly or $55 monthly billed yearly','High-volume outreach is a different market; avoid benchmarking BrandPitch directly to it.'),
],[1800,2700,4860],8.8)
source_note(doc,['beacons','beacons_live','stan','canva','jasper','mailshake','lemlist'])
doc.add_heading('Interpretation',1)
add_bullet(doc,'BrandPitch’s launch price should be anchored to creator tools, not enterprise outbound software.')
add_bullet(doc,'The product can move upmarket only as it adds measurable deal workflow: discovery, follow-up, deliverability controls, analytics, and team management.')
add_bullet(doc,'Competitor limits are not a substitute for unit economics. BrandPitch must instrument actual AI, email, attachment, support, and payment costs per active user.')
add_bullet(doc,'“Unlimited AI” is a marketing claim some competitors can support at scale; BrandPitch should avoid it initially. A generous, explicit allowance is safer and more credible.')

doc.add_page_break(); doc.add_heading('International pricing architecture',0)
doc.add_heading('One product ladder, localized presentation',1)
doc.add_paragraph('Launch with a single base price ladder and show/charge in local currency where the payment platform supports it. This removes foreign-exchange friction without prematurely creating dozens of country price books. Stripe documents support for more than 100 presentment currencies; its Adaptive Pricing can localize checkout in more than 150 countries, subject to product, merchant-location, and subscription restrictions.')
source_note(doc,['stripe_local','stripe_adaptive'])
table(doc,['Phase','Markets','Price treatment','Operational rule'],[
 ('1 — launch','USD, EUR, CHF, GBP, CAD, AUD and supported checkout markets','Base US$12 / $24, currency-localized at checkout','Review FX, authorization, refunds and tax display monthly'),
 ('2 — evidence','Countries with ≥200 qualified pricing visits or ≥30 paid starts','Test psychological rounding and local willingness to pay','Hold product and acquisition channel constant'),
 ('3 — access','Selected lower-purchasing-power markets','Country bands, initially 20–40% below base','Lock to billing country; publish a fair-pricing explanation'),
],[1250,2400,3150,2560])
doc.add_heading('Do not equate currency conversion with affordability',1)
doc.add_paragraph('Automatic FX conversion solves familiarity, not purchasing power. Stripe and Paddle both describe country-specific or geographic pricing as a separate decision. Start without broad PPP discounts; introduce them only where conversion, retention, fraud, and unit economics show a durable access problem.')
source_note(doc,['stripe_geo','paddle','stripe_saas'])
doc.add_heading('International launch requirements',1)
for x in [
 'Show the billing currency, billing period, renewal amount, annual total, discount, and whether tax is included before purchase.',
 'Support tax-inclusive display where expected and obtain specialist advice on VAT/GST/sales-tax registration and invoicing; payment-provider tooling does not remove BrandPitch’s legal responsibility unless a merchant-of-record structure is used.',
 'Prioritize cards plus relevant local methods supported for recurring payments. Availability differs by country and subscription configuration.',
 'Localize product and generated pitches separately: UI translation, date/number formats, consent language, tone norms, and email conventions are distinct workstreams.',
 'Use billing country and payment instrument—not IP alone—to reduce VPN arbitrage if country discounts are introduced.',
 'Publish a transparent refund/cancellation policy and let customers self-serve cancellation. Preserve access through the paid term.'
]:
    p=doc.add_paragraph(style='Compact Bullet'); p.add_run(x)

doc.add_page_break(); doc.add_heading('Economics and guardrails',0)
doc.add_heading('Target unit economics',1)
doc.add_paragraph('Pricing should be value-led, but allowances must be tested against contribution margin. Use a plan-level cost model before launch and update it with real data.')
table(doc,['Metric','Launch guardrail','Why it matters'],[
 ('Gross margin after variable costs','≥80% Creator; ≥75% Pro','Protects room for support, acquisition and product development'),
 ('Free-to-paid conversion','3–7% initial hypothesis','Enough monetization without starving top-of-funnel learning'),
 ('Paid monthly churn','<5% early target; improve toward <3%','Creator needs are episodic, so retention must be designed'),
 ('Allowance utilization','Median 25–50%; P95 below hard cap','Tests whether limits are useful without being punitive'),
 ('Support cost / paid account','<10% of net revenue','Avoids making a low-price plan service-heavy'),
 ('Refund / chargeback rate','Monitor by country and payment method','Signals expectation gaps, fraud, or payment friction'),
],[2500,2400,4460])
doc.add_heading('Cost model to instrument',1)
for x in [
 'AI: input/output tokens, retries, failed generations, and model mix per user and plan.',
 'Email: provider/API charges, mailbox or domain cost, storage, attachment transfer, bounce handling, abuse review, and deliverability operations.',
 'Platform: Supabase database/storage/egress, logging, analytics, and support tooling.',
 'Payments: processing, FX/localization fees, tax tooling, refunds, chargebacks, and merchant-of-record fees if used.',
 'Human operations: support time, onboarding, moderation, compliance, and incident response.'
]: add_bullet(doc,x)
doc.add_heading('Overage policy',1)
doc.add_paragraph('At launch, do not auto-bill usage overages. Stop new generations/sends at the allowance, preserve work, and offer an upgrade. After observing demand, test one-time packs—e.g., 20 extra generations for US$5 equivalent—with clear expiry or non-expiry terms. Never allow purchasing extra send volume to bypass anti-abuse and deliverability limits.')
callout(doc,'Pricing integrity','Do not market “unlimited” while enforcing hidden fair-use throttles. Clear, generous caps are easier to trust internationally and easier to translate.')

doc.add_page_break(); doc.add_heading('Validation plan',0)
doc.add_paragraph('Treat US$12 / US$24 as a disciplined starting hypothesis. The objective is to validate willingness to pay and packaging—not merely maximize checkout conversion during beta.')
table(doc,['Test','Method','Primary measure','Decision threshold'],[
 ('Price sensitivity interviews','15–20 creators across 4–6 regions; show concrete workflows','Acceptable / expensive / too expensive reactions','Revise if value language, not price, is the recurring objection'),
 ('Pricing page smoke test','Randomize $10/$20 vs $12/$24 vs $15/$29 for new visitors','Qualified checkout intent','Require adequate sample; do not declare on clicks alone'),
 ('Free-limit cohort','Compare 3 vs 5 monthly generations','Activation, upgrade, retention','Choose the limit with best 60-day paid contribution'),
 ('Annual offer','20% vs two months free equivalent','Annual take rate and refunds','Keep simple 20% unless comprehension suffers'),
 ('Country affordability','Analyze checkout conversion and retention by billing country','Net revenue per qualified visitor','Discount only where gap persists after localization fixes'),
],[1650,3150,2200,2360],8.5)
doc.add_heading('Instrumentation needed before charging',1)
for x in [
 'pricing_viewed → plan_selected → checkout_started → payment_succeeded / failed;',
 'generation_started / succeeded / failed, tokens and latency;',
 'draft_edited, copied, template_saved, send_started / succeeded / bounced;',
 'reply_received, reply_attributed, and time to first reply;',
 'limit_warning_seen, limit_reached, upgrade_clicked, downgrade, cancel reason, refund;',
 'billing country, currency, tax treatment, payment method, and acquisition channel (privacy-safe).'
]: add_bullet(doc,x)
doc.add_heading('North-star and diagnostic metrics',1)
doc.add_paragraph('Use “creators receiving an attributable brand reply per month” as the long-term value metric. Supporting metrics: first pitch generated, first pitch sent/copied, pitches per active creator, reply rate, time to first reply, template reuse, paid conversion, net revenue retention, variable cost per paid user, and abuse/bounce rate. Do not optimize raw AI generations; they can rise while customer outcomes fall.')

doc.add_page_break(); doc.add_heading('Implementation roadmap',0)
table(doc,['Timing','Commercial work','Product / platform prerequisite'],[
 ('0–4 weeks','Confirm names, limits, base prices, annual discount; publish transparent comparison','Usage metering; entitlement service; analytics; billing events; cancellation/refund flow'),
 ('4–8 weeks','Private paid beta with one market price ladder and local-currency checkout','Verified sending architecture; abuse controls; bounce handling; tax and invoice configuration'),
 ('8–12 weeks','Test free allowance and value messaging; interview churned/non-converting users','Plan-aware UI; limit warnings; export; reliable reply attribution'),
 ('3–6 months','Evaluate localized price points in evidence-rich countries','Locale framework; country/currency reporting; payment-method performance'),
 ('6–12 months','Launch Pro automation; validate Studio demand before building it','Follow-ups, analytics, multiple profiles/mailboxes; team permissions for Studio'),
],[1450,3800,4110],8.5)
doc.add_heading('Pricing page copy hierarchy',1)
for x in [
 'Lead with outcome: “Turn creator context into pitches—and pitches into conversations.”',
 'Label Creator “Best for consistent outreach” and Pro “Best for creators running partnerships like a business.”',
 'Show the exact monthly allowances in plain language and define what counts as a generation and a send.',
 'Show annual total next to monthly equivalent; never hide the up-front charge.',
 'Include a global billing FAQ: currencies, taxes, payment methods, cancellation, country pricing, and data handling.',
 'Mark roadmap features as unavailable; do not use future features to justify today’s price.'
]: add_bullet(doc,x)
callout(doc,'Go / no-go','Go live with paid plans only when usage metering, entitlements, billing recovery, self-serve cancellation, abuse controls, and the sending architecture are production-ready. Until then, keep the product beta/free and collect pricing intent.')

doc.add_page_break(); doc.add_heading('Final recommendation',0)
doc.add_paragraph('Launch a simple three-plan ladder: Free, Creator at US$12/month, and Pro at US$24/month, each with a 20% annual discount. Build the free experience to produce a real pitch outcome; monetize recurring use, organized workflow, automation, analytics, and professional sending control. Reserve Studio at US$59/month for a later, evidence-backed team product.')
doc.add_paragraph('For international reach, keep entitlements globally consistent, present local currency at checkout, make tax and renewal terms explicit, and add purchasing-power adjustments only after country-level evidence. The strategic advantage is clarity: BrandPitch should feel like the focused, affordable operating system for creator-to-brand outreach—not a cut-down sales platform and not another generic AI writer.')
doc.add_heading('Decision checklist',1)
for x in [
 'Approve the $0 / $12 / $24 launch hypothesis and 20% annual discount.',
 'Approve the feature boundaries and identify which target-state features are not yet shippable.',
 'Decide whether free sending is permitted or limited to copy/export until sender controls mature.',
 'Build metering and plan entitlements before billing UI.',
 'Choose payment/tax operating model and supported launch countries with qualified advisers.',
 'Run a private paid beta, then revisit price after 8–12 weeks of behavioral data.'
]: add_bullet(doc,x)

doc.add_heading('Research notes and sources',1)
doc.add_paragraph('Public pricing changes frequently and can vary by geography, billing cadence, promotion, tax, and customer status. Figures below were observed from public pages in August 2026 and should be rechecked immediately before launch. Strategic recommendations are BrandPitch-specific inferences from these sources and the current product specification.')
for k in ['beacons','beacons_live','stan','canva','jasper','mailshake','lemlist','stripe_saas','stripe_geo','stripe_local','stripe_adaptive','paddle']:
    p=doc.add_paragraph(style='Source Note'); p.add_run(SOURCES[k][0]+': ').bold=True; hyperlink(p,SOURCES[k][1],SOURCES[k][1],PURPLE)

doc.core_properties.title='BrandPitch International Pricing Strategy'
doc.core_properties.subject='Research and recommendation for free and paid tiers'
doc.core_properties.author='OpenAI Codex for BrandPitch'
doc.core_properties.keywords='BrandPitch, pricing, packaging, international SaaS, creator economy'
doc.save(OUT)
print(OUT)
