import { z } from 'zod';

export const GOAL_OPTIONS = [
  {
    value: 'build_product',
    label: 'Build a new website or product',
    hint: 'Launch a web app, customer portal, SaaS platform, or internal dashboard.',
  },
  {
    value: 'add_ai',
    label: 'Add AI to an existing product',
    hint: 'Integrate LLM workflows, ticket triage, document parsing, or voice agents.',
  },
  {
    value: 'automate_process',
    label: 'Automate a repetitive process',
    hint: 'Replace manual copy-paste tasks, approvals, or spreadsheet reporting.',
  },
  {
    value: 'modernize_system',
    label: 'Modernize an existing system',
    hint: 'Stabilize legacy code, migrate databases, or clean up slow architecture.',
  },
  {
    value: 'cloud_scaling',
    label: 'Improve cloud infrastructure or scaling',
    hint: 'Fix downtime, high latency, deployment bottlenecks, or traffic spikes.',
  },
  {
    value: 'grow_presence',
    label: 'Grow search or digital presence',
    hint: 'Improve technical SEO, page speed, search visibility, and lead conversion.',
  },
  {
    value: 'connect_systems',
    label: 'Connect multiple systems',
    hint: 'Sync data reliably across CRM, billing, ERP, and messaging tools.',
  },
  {
    value: 'not_sure',
    label: 'Not sure yet',
    hint: 'Explain the operational problem and let us recommend the right approach.',
  },
];

export const COMPANY_SIZE_OPTIONS = [
  { value: 'solo', label: 'Solo founder' },
  { value: '2-10', label: '2–10 people' },
  { value: '11-50', label: '11–50 people' },
  { value: '51-200', label: '51–200 people' },
  { value: '200+', label: '200+ people' },
];

export const TIMELINE_OPTIONS = [
  { value: 'asap', label: 'As soon as possible' },
  { value: '1-3-months', label: '1 to 3 months' },
  { value: '3-6-months', label: '3 to 6 months' },
  { value: 'exploring', label: 'Exploring options' },
];

export const REQUEST_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'closed', label: 'Closed' },
];

export const discoveryFormSchema = z.object({
  goal: z.enum(
    [
      'build_product',
      'add_ai',
      'automate_process',
      'modernize_system',
      'cloud_scaling',
      'grow_presence',
      'connect_systems',
      'not_sure',
    ],
    { errorMap: () => ({ message: 'Please choose the option closest to your goal.' }) }
  ),
  description: z
    .string()
    .trim()
    .min(30, 'Please write at least 30 characters so we can understand the problem.')
    .max(1000, 'Please keep your description within 1000 characters.'),
  hasExistingSystem: z.enum(['yes', 'no'], {
    errorMap: () => ({ message: 'Please let us know whether you have an existing system.' }),
  }),
  existingSystemDetails: z
    .string()
    .trim()
    .max(300, 'Please keep existing system notes under 300 characters.')
    .optional()
    .default(''),
  companySize: z.enum(['solo', '2-10', '11-50', '51-200', '200+'], {
    errorMap: () => ({ message: 'Please select your team size.' }),
  }),
  timeline: z.enum(['asap', '1-3-months', '3-6-months', 'exploring'], {
    errorMap: () => ({ message: 'Please select an expected timeline.' }),
  }),
  name: z
    .string()
    .trim()
    .min(2, 'Enter your full name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Enter a valid work email address (for example, name@company.com).')
    .max(160, 'Email address is too long.'),
  company: z
    .string()
    .trim()
    .min(2, 'Enter your company or project name.')
    .max(120, 'Company name must be 120 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .max(30, 'Phone number must be 30 characters or fewer.')
    .optional()
    .default(''),
  website: z.string().optional().default(''),
});

export const STEP_FIELDS = {
  1: ['goal'],
  2: ['description'],
  3: ['hasExistingSystem', 'existingSystemDetails', 'companySize', 'timeline'],
  4: ['name', 'email', 'company', 'phone'],
};
