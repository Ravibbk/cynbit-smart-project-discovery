import { z } from 'zod';
import { sanitizePlainText } from './sanitize.js';

export const DISCOVERY_GOALS = [
  'build_product',
  'add_ai',
  'automate_process',
  'modernize_system',
  'cloud_scaling',
  'grow_presence',
  'connect_systems',
  'not_sure',
];

export const COMPANY_SIZES = ['solo', '2-10', '11-50', '51-200', '200+'];
export const TIMELINES = ['asap', '1-3-months', '3-6-months', 'exploring'];
export const REQUEST_STATUSES = ['new', 'reviewing', 'contacted', 'closed'];

const plainText = (min, max, label) =>
  z
    .string({ required_error: `${label} is required.` })
    .transform(sanitizePlainText)
    .pipe(
      z
        .string()
        .min(min, `${label} must be at least ${min} characters.`)
        .max(max, `${label} must be ${max} characters or fewer.`)
    );

export const discoveryInputSchema = z.object({
  goal: z.enum(DISCOVERY_GOALS, {
    errorMap: () => ({ message: 'Select a valid project goal.' }),
  }),
  description: plainText(30, 1000, 'Problem description'),
  hasExistingSystem: z.boolean({
    required_error: 'Indicate whether you have an existing system.',
  }),
  existingSystemDetails: z
    .string()
    .optional()
    .default('')
    .transform(sanitizePlainText)
    .pipe(z.string().max(300, 'Existing system notes must be 300 characters or fewer.')),
  companySize: z.enum(COMPANY_SIZES, {
    errorMap: () => ({ message: 'Select a valid company size.' }),
  }),
  timeline: z.enum(TIMELINES, {
    errorMap: () => ({ message: 'Select a valid timeline.' }),
  }),
  name: plainText(2, 100, 'Full name'),
  email: z
    .string({ required_error: 'Work email is required.' })
    .trim()
    .toLowerCase()
    .email('Enter a valid work email address.')
    .max(160, 'Email address is too long.'),
  company: plainText(2, 120, 'Company name'),
  phone: z
    .string()
    .optional()
    .default('')
    .transform(sanitizePlainText)
    .pipe(z.string().max(30, 'Phone number must be 30 characters or fewer.')),
  website: z.string().optional().default(''),
  idempotencyKey: z.string().trim().min(8).max(80).optional(),
});

export const aiBriefSchema = z.object({
  summary: plainText(20, 500, 'Summary'),
  recommendedService: plainText(3, 120, 'Recommended service'),
  reasoning: plainText(20, 500, 'Reasoning'),
  suggestedApproach: z
    .array(plainText(8, 240, 'Approach step'))
    .min(3, 'Suggested approach must contain at least 3 points.')
    .max(5, 'Suggested approach must contain at most 5 points.'),
  nextStep: plainText(10, 300, 'Next step'),
});

export const adminLoginSchema = z.object({
  password: z.string().min(1, 'Password is required.').max(200),
});

export const adminStatusPatchSchema = z.object({
  status: z.enum(REQUEST_STATUSES, {
    errorMap: () => ({ message: 'Invalid status value.' }),
  }),
});

export const adminQuerySchema = z.object({
  search: z
    .string()
    .optional()
    .default('')
    .transform(sanitizePlainText)
    .pipe(z.string().max(100)),
  status: z.enum(['all', ...REQUEST_STATUSES]).optional().default('all'),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
