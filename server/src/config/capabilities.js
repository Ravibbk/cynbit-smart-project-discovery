/**
 * Cynbit capability categories verified from https://cynbit.in/services.
 * Layer 1 deterministic rules map visitor goals and problem keywords to these capabilities.
 */
export const CAPABILITY_CATALOG = {
  ai_automation: {
    id: 'ai_automation',
    name: 'AI Automation Suite',
    cynbitSuite: 'AI Automation Suite (Autonomous Agents, LLM & Voice Integration)',
    goalMatches: ['add_ai', 'automate_process'],
    keywords: [
      { term: 'ai', weight: 3 },
      { term: 'llm', weight: 4 },
      { term: 'agent', weight: 4 },
      { term: 'agents', weight: 4 },
      { term: 'gpt', weight: 3 },
      { term: 'gemini', weight: 3 },
      { term: 'chatbot', weight: 3 },
      { term: 'voice', weight: 3 },
      { term: 'summarize', weight: 2 },
      { term: 'extract', weight: 2 },
      { term: 'document', weight: 2 },
      { term: 'support ticket', weight: 3 },
      { term: 'triage', weight: 3 },
      { term: 'repetitive', weight: 2 },
      { term: 'manual', weight: 2 },
      { term: 'classify', weight: 2 },
    ],
    defaultReasoning:
      'Your goal and problem description point to manual or knowledge-heavy workflows where targeted AI automation and autonomous agents can reduce repetitive effort.',
    approachTemplates: [
      'Audit the current manual workflow, inputs, and edge cases to isolate high-confidence automation steps.',
      'Define strict validation schemas, fallback rules, and human-in-the-loop checkpoints before connecting any model.',
      'Integrate the AI service with your existing tools via audited API endpoints and clear observability logs.',
      'Run accuracy and latency evaluation on real sample cases prior to production rollout.',
    ],
    nextStep:
      'Share 3 to 5 representative input-output examples during your review call with the Cynbit AI engineering team.',
  },
  full_stack: {
    id: 'full_stack',
    name: 'Full-Stack Product Engineering',
    cynbitSuite: 'Custom IT Services — Full-Stack Development',
    goalMatches: ['build_product'],
    keywords: [
      { term: 'website', weight: 3 },
      { term: 'web app', weight: 4 },
      { term: 'portal', weight: 3 },
      { term: 'saas', weight: 4 },
      { term: 'mvp', weight: 4 },
      { term: 'dashboard', weight: 3 },
      { term: 'booking', weight: 2 },
      { term: 'marketplace', weight: 3 },
      { term: 'customer portal', weight: 4 },
      { term: 'from scratch', weight: 3 },
      { term: 'new product', weight: 4 },
      { term: 'mobile app', weight: 3 },
    ],
    defaultReasoning:
      'You are looking to launch a new customer-facing or internal software product that requires coordinated UI, API, and database engineering.',
    approachTemplates: [
      'Scope the core user journeys and data model for a focused initial release rather than building every feature upfront.',
      'Design responsive frontend views paired with validated REST APIs and an indexed database schema.',
      'Build automated integration tests around critical flows such as onboarding, intake, and role-based administration.',
      'Deploy to a repeatable staging and production environment with health checks and error monitoring.',
    ],
    nextStep:
      'Outline your primary user roles and must-have launch workflows so Cynbit can map a milestone plan.',
  },
  modernization: {
    id: 'modernization',
    name: 'System Modernization & Backend Architecture',
    cynbitSuite: 'Custom IT Services — Backend Systems & Legacy Migration',
    goalMatches: ['modernize_system'],
    keywords: [
      { term: 'legacy', weight: 4 },
      { term: 'modernize', weight: 4 },
      { term: 'rewrite', weight: 3 },
      { term: 'monolith', weight: 4 },
      { term: 'slow', weight: 2 },
      { term: 'crash', weight: 3 },
      { term: 'crashes', weight: 3 },
      { term: 'outdated', weight: 3 },
      { term: 'refactor', weight: 3 },
      { term: 'technical debt', weight: 4 },
      { term: 'database', weight: 2 },
      { term: 'migration', weight: 4 },
      { term: 'php', weight: 2 },
      { term: 'spreadsheet', weight: 2 },
    ],
    defaultReasoning:
      'Replacing or stabilizing an aging codebase requires structured backend architecture, safe data migration, and incremental cutovers without disrupting daily operations.',
    approachTemplates: [
      'Inspect existing database schemas, bottlenecks, and critical integrations to identify failure points first.',
      'Introduce clean API boundaries and automated regression tests around business-critical logic before migrating modules.',
      'Migrate data and traffic incrementally with rollback checkpoints so active users are not interrupted.',
      'Document the updated architecture and operational runbooks for long-term maintainability.',
    ],
    nextStep:
      'Prepare an overview of your current hosting, database engine, and highest-risk pain points for an architecture review.',
  },
  cloud_infrastructure: {
    id: 'cloud_infrastructure',
    name: 'Cloud Infrastructure & Scaling',
    cynbitSuite: 'Custom IT Services — Cloud Infrastructure',
    goalMatches: ['cloud_scaling'],
    keywords: [
      { term: 'cloud', weight: 4 },
      { term: 'scale', weight: 3 },
      { term: 'scaling', weight: 4 },
      { term: 'aws', weight: 4 },
      { term: 'gcp', weight: 4 },
      { term: 'azure', weight: 3 },
      { term: 'docker', weight: 3 },
      { term: 'kubernetes', weight: 4 },
      { term: 'downtime', weight: 4 },
      { term: 'uptime', weight: 3 },
      { term: 'latency', weight: 3 },
      { term: 'ci/cd', weight: 3 },
      { term: 'deployment', weight: 2 },
      { term: 'traffic spike', weight: 4 },
      { term: 'server', weight: 2 },
    ],
    defaultReasoning:
      'Your bottleneck centers on reliability, deployment speed, or capacity under load, which maps directly to Cynbit’s cloud infrastructure engineering.',
    approachTemplates: [
      'Benchmark current response latency, memory pressure, and database query bottlenecks under realistic load.',
      'Containerize workloads and automate repeatable CI/CD pipelines with health checks and zero-downtime rollouts.',
      'Add caching, connection pooling, and horizontal scaling policies tailored to traffic patterns.',
      'Configure structured uptime alerts and backup verification before peak load events.',
    ],
    nextStep:
      'Share current hosting details, peak concurrency patterns, and recent incident symptoms for a targeted infrastructure check.',
  },
  digital_marketing: {
    id: 'digital_marketing',
    name: 'Digital Marketing & Technical SEO',
    cynbitSuite: 'Digital Marketing — Technical SEO, Performance Ads & Funnel Optimization',
    goalMatches: ['grow_presence'],
    keywords: [
      { term: 'seo', weight: 4 },
      { term: 'search', weight: 3 },
      { term: 'google', weight: 2 },
      { term: 'ranking', weight: 4 },
      { term: 'traffic', weight: 3 },
      { term: 'conversion', weight: 3 },
      { term: 'funnel', weight: 4 },
      { term: 'landing page', weight: 3 },
      { term: 'ads', weight: 3 },
      { term: 'marketing', weight: 3 },
      { term: 'leads', weight: 2 },
      { term: 'lighthouse', weight: 3 },
      { term: 'core web vitals', weight: 4 },
    ],
    defaultReasoning:
      'Improving qualified search visibility and landing conversion depends on technical SEO hygiene, page speed, and measurable funnel instrumentation.',
    approachTemplates: [
      'Audit indexability, metadata, canonical structure, and Core Web Vitals across key acquisition pages.',
      'Align landing page messaging and inquiry steps with visitor intent to reduce drop-off.',
      'Instrument conversion events cleanly so campaign performance and funnel stages are measurable.',
      'Iterate on search-targeted landing assets and paid/organic acquisition channels based on real lead quality.',
    ],
    nextStep:
      'Provide your live site URL and top 2 conversion goals so Cynbit can run a baseline technical SEO and funnel review.',
  },
  crm_workflow: {
    id: 'crm_workflow',
    name: 'CRM & Workflow Automation',
    cynbitSuite: 'Digital Marketing & Ops — CRM Automation & System Integration',
    goalMatches: ['connect_systems'],
    keywords: [
      { term: 'crm', weight: 4 },
      { term: 'erp', weight: 4 },
      { term: 'hubspot', weight: 4 },
      { term: 'salesforce', weight: 4 },
      { term: 'zoho', weight: 4 },
      { term: 'whatsapp', weight: 3 },
      { term: 'webhook', weight: 4 },
      { term: 'sync', weight: 3 },
      { term: 'integrate', weight: 3 },
      { term: 'integration', weight: 4 },
      { term: 'connect', weight: 3 },
      { term: 'api', weight: 2 },
      { term: 'billing', weight: 2 },
      { term: 'sheets', weight: 3 },
      { term: 'excel', weight: 3 },
    ],
    defaultReasoning:
      'Disconnected tools and manual data handoffs slow down operations; connecting your systems via reliable webhooks and CRM automation eliminates duplicate entry.',
    approachTemplates: [
      'Map every source and destination system along with data ownership rules to prevent conflicting updates.',
      'Build idempotent webhook handlers or scheduled sync jobs with retry queues and dead-letter logging.',
      'Normalize contact, lead, and order records across your CRM and operational tools.',
      'Add alerting for failed syncs so operations teams catch integration issues immediately.',
    ],
    nextStep:
      'List the tools you need connected (for example CRM, billing, or messaging) and where data currently gets copied manually.',
  },
};

export const GOAL_LABELS = {
  build_product: 'Build a new website or product',
  add_ai: 'Add AI to an existing product',
  automate_process: 'Automate a repetitive process',
  modernize_system: 'Modernize an existing system',
  cloud_scaling: 'Improve cloud infrastructure or scaling',
  grow_presence: 'Grow search or digital presence',
  connect_systems: 'Connect multiple systems',
  not_sure: 'Not sure yet',
};

export const TIMELINE_LABELS = {
  asap: 'As soon as possible',
  '1-3-months': '1 to 3 months',
  '3-6-months': '3 to 6 months',
  exploring: 'Exploring options',
};

export const COMPANY_SIZE_LABELS = {
  solo: 'Solo founder',
  '2-10': '2–10 people',
  '11-50': '11–50 people',
  '51-200': '51–200 people',
  '200+': '200+ people',
};
