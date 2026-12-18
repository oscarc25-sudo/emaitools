-- Generated from data/seed-entries.json and data/seed-prompts.json.
-- Do not edit seed rows by hand. Change the JSON and run npm run seed-sql
-- before the migration has been applied anywhere.

create table if not exists entries (
  id serial primary key,
  name text not null,
  slug text not null unique,
  url text not null,
  one_line text not null,
  category text not null,
  em_use_cases jsonb not null,
  pricing text not null,
  data_caution text not null,
  em_specific boolean not null default false,
  source_url text not null,
  verified_date date not null,
  kind text not null default 'verified',
  status text not null default 'published',
  created_at timestamptz not null default now(),
  constraint entries_kind_check check (kind in ('verified', 'submitted')),
  constraint entries_status_check check (status in ('published', 'unpublished'))
);

create index if not exists entries_category_idx on entries (category);
create index if not exists entries_status_idx on entries (status);

create table if not exists prompts (
  id serial primary key,
  title text not null,
  slug text not null unique,
  category text not null,
  prompt_text text not null,
  tip text not null,
  created_at timestamptz not null default now()
);

create index if not exists prompts_category_idx on prompts (category);

create table if not exists submissions (
  id serial primary key,
  name text not null,
  url text not null,
  category text not null,
  one_line text not null,
  em_use_case text not null default '',
  pricing text not null default '',
  submitter_email text not null default '',
  note text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint submissions_status_check check (status in ('pending', 'approved', 'rejected'))
);

create index if not exists submissions_status_idx on submissions (status, created_at desc);

create table if not exists signups (
  id serial primary key,
  email text not null unique,
  resend_status text not null default 'skipped',
  created_at timestamptz not null default now(),
  constraint signups_resend_status_check check (resend_status in ('skipped', 'added', 'failed'))
);

create table if not exists zero_result_searches (
  id serial primary key,
  query text not null,
  created_at timestamptz not null default now()
);

create index if not exists zero_result_searches_query_idx on zero_result_searches (query, created_at desc);

create table if not exists pageviews (
  id bigserial primary key,
  path text not null,
  created_at timestamptz not null default now()
);

create index if not exists pageviews_created_idx on pageviews (created_at);

create table if not exists sponsor_weeks (
  id serial primary key,
  week_start date not null unique,
  sponsor_name text,
  slug text,
  destination_url text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  constraint sponsor_weeks_status_check check (status in ('open', 'booked'))
);

create table if not exists sponsor_clicks (
  id bigserial primary key,
  slug text not null,
  referrer text,
  created_at timestamptz not null default now()
);

create index if not exists sponsor_clicks_slug_idx on sponsor_clicks (slug, created_at desc);

create table if not exists sponsor_inquiries (
  id serial primary key,
  name text not null,
  email text not null,
  organization text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists errors (
  id bigserial primary key,
  message text not null,
  path text,
  detail text,
  created_at timestamptz not null default now()
);

create table if not exists usage_events (
  id bigserial primary key,
  name text not null,
  created_at timestamptz not null default now(),
  constraint usage_events_name_check check (name in ('aar_export'))
);

create index if not exists usage_events_name_idx on usage_events (name, created_at desc);

insert into entries (
  name, slug, url, one_line, category, em_use_cases, pricing, data_caution,
  em_specific, source_url, verified_date, kind, status
) values
('EM1', 'em1', 'https://em1.com/', 'Closed-circuit AI assistant for emergency managers that answers from your agency''s plans and vetted EM doctrine.', 'Planning & Plans', '["Review EOPs and hazard mitigation plans against crosswalks like CPG 101, HMP, and Tier II","Draft and streamline after-action reports","Query agency plans, policies, and resources from the field"]'::jsonb, 'Contact sales', 'EM1 says all data is protected from model training and it will never use your data without consent; it markets itself as closed circuit.', true, 'https://em1.com/', '2026-12-18', 'verified', 'published'),
('IEM Resilian.IQ', 'iem-resilian-iq', 'https://iem.com/iem-software-solutions-resilian/', 'AI-powered emergency operations planning platform for planners managing complex, multi-jurisdiction plans.', 'Planning & Plans', '["Generate and update EOP sections using templates grounded in planning doctrine","Track plan projects and tasks across departments and jurisdictions","Keep GIS files, maps, and plan documents in one workspace"]'::jsonb, 'Contact sales', 'IEM says jurisdiction data is never used to train AI models and cites FedRAMP-authorized platforms and NIST AI RMF alignment.', true, 'https://iem.com/iem-software-solutions-resilian/', '2026-12-18', 'verified', 'published'),
('Perimeter Plan', 'perimeter-plan', 'https://perimeterplatform.com/perimeter-plan', 'AI evacuation planning and traffic simulation for pre-event planning, tabletops, and developing incidents.', 'Planning & Plans', '["Check evacuation clearance times and find choke points","Compare phased or staged evacuation strategies by zone","Rehearse evacuation plans in tabletop exercises"]'::jsonb, 'Contact sales', 'No data-training or government compliance statement found on the product page; ask the vendor before uploading local plans.', true, 'https://perimeterplatform.com/perimeter-plan', '2026-12-18', 'verified', 'published'),
('In Case of Crisis Assist', 'in-case-of-crisis-assist', 'https://www.incaseofcrisis.ai/', 'Connector that returns your organization''s approved emergency protocols, as written, inside AI chats like Claude.', 'Planning & Plans', '["Give staff approved emergency procedures instead of AI paraphrases","Keep site-specific protocols in one reviewed library","Cite the protocol and its approval date with each answer"]'::jsonb, 'Paid ($3,500 a year for organizations up to 500 employees, early-adopter price through Dec 31, 2026)', 'Built for organizations; review the vendor''s security posture page before connecting internal protocols.', true, 'https://www.incaseofcrisis.ai/', '2026-12-18', 'verified', 'published'),
('AlertMedia AI Plan Builder', 'alertmedia-ai-plan-builder', 'https://www.alertmedia.com/blog/introducing-ai-plan-builder/', 'Generative AI inside AlertMedia Incident Response that builds and refines incident response plans in minutes.', 'Planning & Plans', '["Start a response plan from sample plans for hurricanes, floods, wildfires, or evacuations","Adapt an existing plan to your organization","Keep response plans current over the planning lifecycle"]'::jsonb, 'Contact sales', 'No data-training statement found on this page; confirm terms before uploading internal plans.', false, 'https://www.alertmedia.com/blog/introducing-ai-plan-builder/', '2026-12-18', 'verified', 'published'),
('Preppr', 'preppr', 'https://preppr.ai/', 'AI preparedness platform that checks your plans, designs and runs HSEEP exercises, and tracks corrective actions.', 'Exercises & Training', '["Design tabletops, drills, and assessments from your own plans","Run live exercises and simulations","Track findings and corrective actions across exercise cycles"]'::jsonb, 'Paid (Basic $3,000/yr for one user; Professional $10,000/yr; Enterprise from $20,000/yr; 14-day trial)', 'Preppr says customer data never trains models and lists SOC 2 Type II and a passed State of California AI Security Review.', true, 'https://preppr.ai/pricing', '2026-12-18', 'verified', 'published'),
('CrisisForge', 'crisisforge', 'https://www.crisisforge.com/', 'AI tabletop exercise simulator and plan builder for emergency managers and continuity teams.', 'Exercises & Training', '["Upload a plan and have AI build exercises that test its procedures","Generate new injects in real time based on team responses","Draft BC/DR plans and run gap analysis"]'::jsonb, 'Contact sales', 'No public data-training statement found; the app lets organizations configure their own OpenAI or Azure OpenAI connection.', true, 'https://www.crisisforge.com/', '2026-12-18', 'verified', 'published'),
('ATSsim', 'atssim', 'https://atssim.com/', 'Cloud exercise platform with AI-aided inject planning and simulated media and misinformation for EM training.', 'Exercises & Training', '["Build tabletop, functional, and full-scale exercises from HSEEP-aligned templates","Train PIO and communications teams against simulated misinformation","Capture observations for post-exercise analysis"]'::jsonb, 'Contact sales', 'No data-training statement found on the site; ask before loading real incident details.', true, 'https://atssim.com/', '2026-12-18', 'verified', 'published'),
('IncidentStudio', 'incidentstudio', 'https://incidentstudio.ai/', 'AI drill builder that turns an incident idea or location photo into scene visuals and drill packets.', 'Exercises & Training', '["Build drill packets with objectives, discussion questions, and AAR prompts","Turn a photo of a local target hazard into a training scene","Support tabletop discussions and command development"]'::jsonb, 'Freemium (4 free credits; 50 credits $29, 200 credits $99, 600 credits $249)', 'Geared to fire and public safety drills; no data-training statement found, so avoid uploading photos showing people or sensitive sites.', false, 'https://incidentstudio.ai/', '2026-12-18', 'verified', 'published'),
('PRATUS AI', 'pratus-ai', 'https://pratus.disastertech.com/pratus_ai', 'Generative AI decision-support tool for emergency managers, combining live situational awareness with lessons learned.', 'Situational Awareness & GIS', '["Pull live insights from social media, news, and field reports during an event","Draft SITREPs and after-action reports","Load past incident data and AARs to guide future responses"]'::jsonb, 'Contact sales', 'PRATUS says it does not use customer data for AI model training; its Microsoft 365 integration keeps data in your organization''s tenant.', true, 'https://pratus.disastertech.com/pratus_ai', '2026-12-18', 'verified', 'published'),
('Juvare AI Assistant (JAI)', 'juvare-ai-assistant-jai', 'https://www.juvare.com/products/add-ons/intelligence-suite/', 'AI assistant inside WebEOC and Crisis Track for plain-language queries, automated records, and damage assessments.', 'Situational Awareness & GIS', '["Ask plain-language questions across WebEOC boards and get summaries","Turn incoming texts and emails into board records automatically","Use field photos to populate damage assessment records in Crisis Track"]'::jsonb, 'Contact sales', 'Juvare says your data is never used for AI model training and JAI follows existing WebEOC permissions.', true, 'https://www.juvare.com/products/add-ons/intelligence-suite/', '2026-12-18', 'verified', 'published'),
('Veoci VIA', 'veoci-via', 'https://veoci.com/via-ai', 'Veoci''s integrated AI teammate that finds data and builds forms and views from plain-language prompts.', 'Situational Awareness & GIS', '["Find key incident data and processes faster inside Veoci","Build forms, print views, or saved views with natural language","Create knowledge spaces that focus AI answers on specific data"]'::jsonb, 'Contact sales', 'Veoci says VIA builds on its data and security practices; no training statement found on the page.', true, 'https://veoci.com/via-ai', '2026-12-18', 'verified', 'published'),
('EmergenCITY AI', 'emergencity-ai', 'https://emergencity.ai/', 'Geospatial AI that turns plain-language planning questions into a map, numbers, and sourced memo.', 'Situational Awareness & GIS', '["Find which areas have the most residents in flood zones","Count hospitals and nursing homes inside hazard areas","Export a sourced PDF assessment for briefings"]'::jsonb, 'Contact sales', 'Security page describes encryption and access controls; no model-training statement found. Outputs are labeled screening-grade.', true, 'https://emergencity.ai/', '2026-12-18', 'verified', 'published'),
('Dataminr', 'dataminr', 'https://www.dataminr.com/use-cases/emergency-management/', 'AI real-time event detection from over 1 million public data sources for emergency management.', 'Situational Awareness & GIS', '["Get early alerts on emerging incidents and disasters","Build a common operating picture for stakeholders","Use Intel Agents to add context to unfolding events"]'::jsonb, 'Contact sales', 'Works from public data sources; no data-training statement found on this page.', false, 'https://www.dataminr.com/use-cases/emergency-management/', '2026-12-18', 'verified', 'published'),
('Everbridge 360 AI', 'everbridge-360-ai', 'https://www.everbridge.com/platform/purpose-built-ai/', 'Critical event management platform using generative AI to summarize alerts and speed communications.', 'Public Alerts & Warnings', '["Get AI-generated summaries of alerts with recommended actions","Speed up mass notifications during critical events","Track risk intelligence across incidents"]'::jsonb, 'Contact sales', 'No data-training statement found on this page; review Everbridge security terms before connecting contact lists.', false, 'https://www.everbridge.com/platform/purpose-built-ai/', '2026-12-18', 'verified', 'published'),
('Zencity', 'zencity', 'https://zencity.io/workflow/incident-response', 'AI workspace for local government that tracks community signals from detection through after-action.', 'Situational Awareness & GIS', '["Spot emerging issues and false narratives on social media and news","Refresh leadership briefings automatically during an incident","Document what happened for after-action review"]'::jsonb, 'Contact sales', 'Works mainly with public community signals; no data-training statement found on this page.', false, 'https://zencity.io/workflow/incident-response', '2026-12-18', 'verified', 'published'),
('Prepared AI (Axon 911)', 'prepared-ai-axon-911', 'https://www.axon.com/products/prepared-ai', 'Assistive AI for 911 call-takers with real-time transcription, call summaries, and translation in 70+ languages.', 'Situational Awareness & GIS', '["Get structured call details pushed to CAD and responders","Translate non-English emergency calls in real time","Support dispatch supervisors with automated summaries"]'::jsonb, 'Contact sales', 'Handles 911 caller information, which is sensitive; ask Axon about data use, retention, and compliance before adoption.', true, 'https://www.axon.com/products/prepared-ai', '2026-12-18', 'verified', 'published'),
('Pano AI', 'pano-ai', 'https://www.pano.ai/solution', 'AI-powered wildfire detection from 360-degree mountaintop cameras, with human review of every detection.', 'Hazard & Weather', '["Get early, verified smoke and wildfire alerts","Monitor camera views for situational awareness during response","Share confirmed incidents with response partners at once"]'::jsonb, 'Contact sales (free access to Pano 360 for first responders in covered regions)', 'Camera and detection data; no data-training statement found on the product page.', true, 'https://www.pano.ai/solution', '2026-12-18', 'verified', 'published'),
('Google Flood Hub', 'google-flood-hub', 'https://sites.research.google/floods/', 'Free map of AI flood forecasts up to 7 days ahead for rivers and 24 hours for urban flash floods.', 'Hazard & Weather', '["Check river flood forecasts ahead of a storm","Watch flash flood risk in urban areas","Share forecast maps with partners and the public"]'::jsonb, 'Free', 'Public forecast data, so no agency data is uploaded; treat forecasts as guidance alongside official NWS products.', true, 'https://sites.research.google/gr/floodforecasting/', '2026-12-18', 'verified', 'published'),
('PublicRisk.ai', 'publicrisk-ai', 'https://publicrisk.ai/', 'AI risk intelligence for public agencies, including wildfire modeling and multi-hazard mapping.', 'Hazard & Weather', '["Model wildfire spread, evacuation timelines, and loss estimates","Map wildfire, flood, hurricane, and earthquake risk from federal datasets","Model chemical facility incidents and cascading failures"]'::jsonb, 'Freemium (free risk tool offered; platform pricing not listed)', 'PublicRisk.ai says agency data is never used to train models and never shared.', true, 'https://publicrisk.ai/', '2026-12-18', 'verified', 'published'),
('CLARKE (CRASAR)', 'clarke-crasar', 'https://clarke.crasar.org/', 'AI that assesses building and road damage from drone imagery, free to responding agencies.', 'Recovery & Damage Assessment', '["Classify building damage structure by structure after a disaster","Find road damage and blocked routes for access planning","Export KML, GeoJSON, CSV, reports, and slides"]'::jsonb, 'Free (provided free of charge to responding agencies with team oversight)', 'Runs in the field with no wireless transmission needed; data is used for model training only with the responding agency''s permission.', true, 'https://clarke.crasar.org/', '2026-12-18', 'verified', 'published'),
('Avila', 'avila', 'https://www.getavila.ai/ai-grant-writing-software', 'AI grant writing software for local government that reads the NOFO and drafts proposals, budgets, and forms.', 'Grants & Funding', '["Summarize eligibility, budget rules, and review criteria in a NOFO","Draft grant narratives tied to scoring criteria","Build SF-424A-aligned budgets and fill federal forms"]'::jsonb, 'Contact sales', 'Drafts from your uploaded documents and past proposals; no data-training statement found, so check terms first.', false, 'https://www.getavila.ai/ai-grant-writing-software', '2026-12-18', 'verified', 'published'),
('GrantWell', 'grantwell', 'https://www.mass.gov/info-details/grantwell-ai-grant-assistant', 'Free AI grant assistant from Massachusetts for municipalities and community groups applying for federal funds.', 'Grants & Funding', '["Help small towns without grant writers prepare federal applications","Support grant drafting for community groups"]'::jsonb, 'Free', 'Built for Massachusetts communities; no data-training statement on the Mass.gov page.', false, 'https://www.mass.gov/info-details/grantwell-ai-grant-assistant', '2026-12-18', 'verified', 'published'),
('Vellarin Grants Desk', 'vellarin-grants-desk', 'https://www.vellarin.ai/safety', 'Grant workspace for public safety agencies that starts from federal award records and tracks deadlines.', 'Grants & Funding', '["See your agency''s federal grant history and open rounds","Track grant deadlines, reminders, and reporting dates","Draft applications last, with staff reviewing and submitting"]'::jsonb, 'Paid (flat annual price; amount not shown)', 'Vellarin says uploaded files are used only for your agency, never used to train AI models, and deleted on request.', false, 'https://www.vellarin.ai/safety', '2026-12-18', 'verified', 'published'),
('ArcGIS AI assistants', 'arcgis-ai-assistants', 'https://www.esri.com/arcgis-blog/products/arcgis-online/geoai/whats-new-in-ai-assistants-june-2026', 'AI assistants built into ArcGIS Online for surveys, analysis suggestions, translation, and metadata.', 'Situational Awareness & GIS', '["Draft Survey123 damage assessment or shelter surveys from a description","Translate surveys and public map apps into other languages","Get workflow suggestions for spatial analysis"]'::jsonb, 'Paid (included with ArcGIS user types at no additional cost)', 'Requires an ArcGIS Online subscription for most assistants; check Esri''s AI data terms for your organization.', false, 'https://www.esri.com/arcgis-blog/products/arcgis-online/geoai/whats-new-in-ai-assistants-june-2026', '2026-12-18', 'verified', 'published'),
('ChatGPT', 'chatgpt', 'https://chatgpt.com/', 'OpenAI''s general AI assistant for drafting, summarizing, analyzing files, and brainstorming.', 'General AI Assistants', '["Draft plan outlines, SOPs, and public messages","Summarize long guidance documents","Brainstorm exercise scenarios and injects"]'::jsonb, 'Freemium (Free $0; Go $8; Plus $20; Pro $100 per month)', 'Free, Plus, and Pro use content to train models by default (opt-out available); Business and Enterprise don''t train by default, and a FedRAMP Moderate version of Enterprise exists.', false, 'https://chatgpt.com/pricing', '2026-12-18', 'verified', 'published'),
('Claude', 'claude', 'https://claude.ai/', 'Anthropic''s AI assistant for writing, document review, analysis, and creating files.', 'General AI Assistants', '["Review long plans and pull out gaps or contradictions","Draft AARs, briefings, and talking points","Analyze spreadsheets of resources or damage data"]'::jsonb, 'Freemium (Free $0; Pro $17/month billed annually or $20 monthly; Max from $100/month)', 'Consumer plans may use chats for training if you allow it; commercial plans, including Claude for Government (FedRAMP High environment), don''t train by default.', false, 'https://claude.com/pricing', '2026-12-18', 'verified', 'published'),
('Microsoft Copilot', 'microsoft-copilot', 'https://copilot.microsoft.com/', 'Microsoft''s AI assistant, free with a Microsoft account and built into Microsoft 365 apps.', 'General AI Assistants', '["Draft and edit documents in Word","Summarize meetings and email threads","Analyze spreadsheets of incident data"]'::jsonb, 'Freemium (free tier with a Microsoft account; more with paid Microsoft 365 plans)', 'Consumer Copilot may use conversations for training unless you opt out; Microsoft 365 Copilot conversations are not used for training, and government cloud options exist.', false, 'https://copilot.microsoft.com/', '2026-12-18', 'verified', 'published'),
('Google Gemini', 'google-gemini', 'https://gemini.google.com/', 'Google''s AI assistant for research, drafting, and working with documents and spreadsheets.', 'General AI Assistants', '["Turn dense PDFs and spreadsheets into clear reports","Research fast-moving topics across the web","Draft public information and briefings"]'::jsonb, 'Freemium (Free $0; Google AI Plus $4.99; Google AI Pro $19.99 per month)', 'Google says human reviewers may read some chats; don''t enter confidential info, and work accounts follow Workspace data terms.', false, 'https://gemini.google/subscriptions/', '2026-12-18', 'verified', 'published'),
('Gemini Notebook (formerly NotebookLM)', 'gemini-notebook', 'https://notebook.google/', 'Google''s research tool that answers questions grounded only in the documents you upload.', 'General AI Assistants', '["Ask questions across your EOP, annexes, and SOPs with cited answers","Summarize after-action reports and lessons learned","Make audio overviews of plans for staff briefings"]'::jsonb, 'Freemium (standard plan free; higher limits with Google AI Plus, Pro, and Ultra)', 'Google says content isn''t used to train its models unless an individual shares feedback, and Workspace users'' data isn''t used even then.', false, 'https://notebook.google/', '2026-12-18', 'verified', 'published'),
('Perplexity', 'perplexity', 'https://www.perplexity.ai/', 'AI answer engine that searches the web and cites its sources.', 'General AI Assistants', '["Research hazards, regulations, and best practices with cited sources","Quickly compare guidance from FEMA and other agencies","Gather background for briefings"]'::jsonb, 'Freemium (free Standard plan; Pro and Max paid; Enterprise Pro from $40/month per seat)', 'Individual plans allow opting out of AI training; Enterprise plans say data is never used for training.', false, 'https://www.perplexity.ai/help-center/en/articles/11187416-which-perplexity-subscription-plan-is-right-for-you', '2026-12-18', 'verified', 'published'),
('Grok', 'grok', 'https://grok.com/', 'xAI''s AI assistant for questions, drafting, and searching the web and X.', 'General AI Assistants', '["Draft messages and documents","Scan public posts on X for emerging incident chatter","Brainstorm scenarios and checklists"]'::jsonb, 'Freemium', 'xAI may use your content to train models unless you opt out; Private Chat and business plans are not used for training.', false, 'https://x.ai/legal/faq', '2026-12-18', 'verified', 'published'),
('Otter.ai', 'otter-ai', 'https://otter.ai/', 'AI notetaker that records, transcribes, and summarizes meetings with action items.', 'General AI Assistants', '["Transcribe hot washes and planning meetings","Capture decisions and action items from EOC briefings","Search past meeting notes when writing AARs"]'::jsonb, 'Freemium (free forever plan; paid from $19.99/month per user)', 'Otter lets you control whether conversations are shared for training; get consent before recording meetings, and avoid sensitive operational details.', false, 'https://otter.ai/', '2026-12-18', 'verified', 'published'),
('Fireflies.ai', 'fireflies-ai', 'https://fireflies.ai/', 'AI notetaker that transcribes meetings and turns voice into text.', 'General AI Assistants', '["Record and transcribe coordination calls","Dictate notes hands-free","Pull notes together for situation reports"]'::jsonb, 'Freemium (free plan available)', 'Fireflies says it does not use meetings or transcripts to train AI models and lists SOC 2 Type II.', false, 'https://fireflies.ai/', '2026-12-18', 'verified', 'published'),
('DeepL Translator', 'deepl-translator', 'https://www.deepl.com/en/translator', 'AI translation for text, documents, and files, with a free version and paid Pro plans.', 'Public Alerts & Warnings', '["Draft translations of public alerts and preparedness materials","Translate documents from partner agencies","Keep wording consistent with glossaries"]'::jsonb, 'Freemium (free translator; Individual Pro from €7.49/month billed annually)', 'DeepL says free-service content may be used to train and improve its models, while Pro texts are not used for training; have fluent speakers review alerts.', false, 'https://www.deepl.com/en/privacy', '2026-12-18', 'verified', 'published'),
('Google Translate', 'google-translate', 'https://translate.google.com/', 'Free Google translation for text, speech, documents, websites, and camera images.', 'Public Alerts & Warnings', '["Quickly translate incoming messages from residents","Translate preparedness flyers and webpages","Use conversation mode at shelters or assistance centers"]'::jsonb, 'Free', 'Consumer translation service; don''t paste personal or sensitive case details, and have fluent speakers review public safety messages.', false, 'https://translate.google.com/about/?hl=en-US', '2026-12-18', 'verified', 'published'),
('Wordly', 'wordly', 'https://www.wordly.ai/', 'AI live translation, transcription, and captions for meetings, briefings, and events.', 'Public Alerts & Warnings', '["Provide live translation at public meetings and press briefings","Offer captions and transcripts for accessibility","Reach residents who speak other languages during a crisis"]'::jsonb, 'Paid (from about $1,000 for a 10-hour package)', 'Wordly lists SOC 2 Type II and ISO 27001; machine translation should be checked for life-safety messages.', false, 'https://www.wordly.ai/', '2026-12-18', 'verified', 'published'),
('Grammarly', 'grammarly', 'https://www.grammarly.com/', 'AI writing assistant that checks grammar, clarity, and tone.', 'General AI Assistants', '["Polish public alerts and press releases for clarity","Tighten reports and grant narratives","Keep tone consistent across agency messages"]'::jsonb, 'Freemium (Free $0; Pro $12/member/month billed annually or $30 monthly)', 'Grammarly says it doesn''t sell user content and doesn''t allow third-party providers to train on it; still avoid pasting sensitive details.', false, 'https://www.grammarly.com/', '2026-12-18', 'verified', 'published')
on conflict (slug) do nothing;

insert into prompts (title, slug, category, prompt_text, tip) values
('Draft an EOP annex outline', 'draft-an-eop-annex-outline', 'Planning & Plans', 'You are an experienced emergency management planner. Draft an outline for a [hazard or function] annex to our Emergency Operations Plan, consistent with FEMA CPG 101. Include purpose, scope, situation and assumptions, concept of operations, organization and assignment of responsibilities, direction and control, communications, and plan maintenance. For each section, add 2-3 bracketed placeholders showing what local information belongs there. Do not invent local facts, phone numbers, or agency names.

Jurisdiction type: [county/city/tribal/campus]
Primary hazards: [list]

Do not paste sensitive information, personal data (PII), or non-public operational details. Use placeholders instead.', 'Paste in your plan''s existing table of contents (with sensitive parts removed) so the outline matches your format.'),
('Gap-check a plan section against CPG 101', 'gap-check-a-plan-section-against-cpg-101', 'Planning & Plans', 'Act as a plan reviewer. Review the plan section below against the principles in FEMA CPG 101 (whole community, flexible, clear roles). List: (1) strengths, (2) gaps or missing elements, (3) unclear responsibilities, and (4) suggested fixes. Quote the exact sentence you are commenting on. If something cannot be judged from the text, say so rather than guessing.

Plan section:
[paste redacted text]

Remove names, contact details, security-sensitive locations, and critical infrastructure details before pasting.', 'Ask for a table with columns: quote, issue, suggested fix.'),
('Build a tabletop injects list (MSEL starter)', 'build-a-tabletop-injects-list-msel-starter', 'Exercises & Training', 'You are an exercise designer following HSEEP. Create a draft Master Scenario Events List for a [duration]-hour tabletop on [scenario] for [participating agencies/roles]. Give me a table with: inject #, time, from, to, inject text, expected player action, and the core capability or objective it tests. Objectives:
[list 3-5 exercise objectives]

Use fictional names and locations. Do not include real personal data, real facility security details, or sensitive plans.', 'Ask it to add 2-3 ''curveball'' injects that test information sharing.'),
('Write a tabletop scenario narrative', 'write-a-tabletop-scenario-narrative', 'Exercises & Training', 'Write a realistic but fictional scenario narrative for a [hazard] tabletop exercise in a [urban/suburban/rural/coastal] community. Include a short background, the triggering event, conditions at exercise start (weather, time of day, season), and early impacts. Keep it to about 400 words and end with 3 discussion questions for participants. Do not use real incident names tied to real victims, and do not include any personal or sensitive information.', 'Give it local hazard facts that are already public, like flood zone types, to make it feel familiar.'),
('Hot-wash notes to HSEEP-style AAR', 'hot-wash-notes-to-hseep-style-aar', 'After-Action Reports', 'Turn the hot-wash notes below into a draft After-Action Report / Improvement Plan in HSEEP format. Structure: exercise or incident overview, analysis by objective or core capability, strengths, areas for improvement, and an Improvement Plan table (issue, corrective action, responsible party as a role, target date placeholder). Only use what is in the notes; mark anything missing as [needs input].

Notes:
[paste redacted notes]

Before pasting, remove names, phone numbers, addresses, medical details, and any sensitive operational information. Refer to people by role only.', 'Have participants review the draft; AI can misread shorthand or attribute comments to the wrong role.'),
('Improvement plan tracker from an AAR', 'improvement-plan-tracker-from-an-aar', 'After-Action Reports', 'From the after-action report text below, extract every recommendation or corrective action into a tracker table with columns: #, finding, corrective action, responsible role, priority (high/medium/low) with a one-line reason, suggested timeframe, and status (set to ''Not started''). Do not add recommendations that are not supported by the text.

AAR text:
[paste redacted AAR]

Do not paste sensitive or personal information.', 'Ask for CSV output so you can paste it straight into a spreadsheet.'),
('Plain-language evacuation alert under 90 characters', 'plain-language-evacuation-alert-under-90-characters', 'Public Alerts & Warnings', 'Write 5 versions of an evacuation alert for [hazard] affecting [general area, e.g., ''Zone B'']. Each must be 90 characters or fewer, in plain language, and include: what is happening, what to do, and where to get more information. Avoid jargon and abbreviations. Show the character count next to each.

Key facts: [e.g., leave now, routes open, shelter location as public info]

Do not include personal information or non-public details.', 'Also ask for a 360-character version for channels that allow longer messages.'),
('Check an alert for plain language and completeness', 'check-an-alert-for-plain-language-and-completeness', 'Public Alerts & Warnings', 'Review this draft public warning. Check whether it clearly says: the source, the hazard, the location, the time, what people should do, and when it expires. Flag jargon, unclear wording, or missing information, and suggest a revised version at the same length or shorter. Do not add facts that are not in the draft.

Draft:
[paste draft alert]

Do not paste personal data or sensitive details.', 'Use it as a second set of eyes, but keep your agency''s approval process.'),
('Translate and back-translate a public message', 'translate-and-back-translate-a-public-message', 'Public Alerts & Warnings', 'Translate the public safety message below into [language]. Keep it plain, respectful, and at a similar reading level. Then translate your result back into English so a reviewer can compare meaning. List any words or phrases that may not translate well or could be misunderstood.

Message:
[paste message]

Have a fluent speaker review before publishing. Do not include personal information.', 'Machine translation can miss local terms; back-translation helps catch meaning changes.'),
('Draft a situation report (SITREP)', 'draft-a-situation-report-sitrep', 'Situational Awareness & GIS', 'Draft a situation report for [incident type] using only the information below. Use these sections: summary, current situation, impacts, response actions, resource needs, and next operational period priorities. Keep it concise for leadership. Mark missing items as [unknown].

Inputs:
[paste redacted updates]

Remove names, contact details, addresses of individuals, medical information, and sensitive security details before pasting.', 'Give it your agency''s SITREP template headings so the output drops right in.'),
('Summarize overnight EOC logs', 'summarize-overnight-eoc-logs', 'Situational Awareness & GIS', 'Summarize the EOC activity log entries below for a shift-change briefing. Group by topic (life safety, infrastructure, shelters, logistics, public information). List open items and pending requests separately. Keep each bullet to one line and note timestamps where available.

Log entries:
[paste redacted log]

Redact personal information and sensitive operational details first.', 'Ask for ''questions the incoming shift should ask'' at the end.'),
('Decode a grant NOFO', 'decode-a-grant-nofo', 'Grants & Funding', 'Read the Notice of Funding Opportunity text below and produce: eligibility summary, key deadlines, required documents and forms, cost-share requirements, scoring criteria with point values, and a checklist of what our application must include. Cite the section or page for each item. If something is not stated, write ''not stated''.

NOFO text:
[paste]

Do not paste personal information or confidential budget details.', 'Works well in tools that answer from uploaded documents, so answers stay tied to the source.'),
('Organize damage assessment field notes', 'organize-damage-assessment-field-notes', 'Recovery & Damage Assessment', 'Organize the damage assessment notes below into a summary table by area and damage category (affected, minor, major, destroyed) as described in the notes. Count entries per category, list recurring issues, and flag entries that are incomplete or unclear. Do not estimate dollar values unless they are in the notes.

Notes:
[paste redacted notes]

Remove homeowner names, addresses, phone numbers, insurance details, and photos of people before pasting.', 'Use area or zone labels instead of street addresses.'),
('Turn a forecast into planning triggers', 'turn-a-forecast-into-planning-triggers', 'Hazard & Weather', 'Using the official forecast discussion and watch/warning text below, create a planning timeline for the next [72] hours. For each time window, list the expected conditions as stated, possible EM concerns, and suggested preparedness actions to consider. Clearly separate what the forecast says from your suggestions. Do not invent forecast details.

Forecast text:
[paste public forecast]

Do not paste sensitive or personal information.', 'Always confirm against the latest official NWS or local forecast before acting.'),
('Plain-language summary of a long guidance document', 'plain-language-summary-of-a-long-guidance-document', 'General AI Assistants', 'Summarize the document below for emergency management staff who have not read it. Provide: a 3-sentence overview, the 5 most important points, any deadlines or requirements, and what it means for a [county/city] EM office. Cite page or section numbers. If the document does not address something, say so.

Document:
[paste or upload, redacted if needed]

Only upload documents that are public or approved for use in your AI tool; remove sensitive or personal information.', 'Ask follow-up questions like ''What changed from the previous version?'' if you upload both.')
on conflict (slug) do nothing;
