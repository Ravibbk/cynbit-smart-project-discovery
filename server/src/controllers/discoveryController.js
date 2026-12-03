import { isDatabaseConnected } from '../config/db.js';
import { DiscoveryRequest } from '../models/DiscoveryRequest.js';
import { AppError } from '../middleware/errorHandler.js';
import { discoveryInputSchema } from '../utils/validation.js';

const DUPLICATE_WINDOW_MS = 60_000;

function formatZodFieldErrors(error) {
  const fieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] || 'form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

export function createDiscoveryController({ briefGenerator }) {
  return async function submitDiscovery(req, res, next) {
    try {
      const parsed = discoveryInputSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Please review the highlighted fields and try again.',
          code: 'VALIDATION_ERROR',
          fieldErrors: formatZodFieldErrors(parsed.error),
        });
      }

      const data = parsed.data;

      // Silent bot trap: legitimate browsers keep this hidden input empty.
      if (data.website && data.website.trim().length > 0) {
        return res.status(400).json({
          error: 'Submission could not be processed.',
          code: 'VALIDATION_ERROR',
        });
      }

      if (!isDatabaseConnected()) {
        throw new AppError(
          503,
          'Service is temporarily unable to store your request. Please retry in a moment.',
          'DB_UNAVAILABLE'
        );
      }

      if (data.idempotencyKey) {
        const existingByKey = await DiscoveryRequest.findOne({
          idempotencyKey: data.idempotencyKey,
        })
          .select('_id')
          .lean();

        if (existingByKey) {
          return res.status(409).json({
            error: 'This project discovery brief was already submitted.',
            code: 'DUPLICATE_SUBMISSION',
          });
        }
      }

      const recentDuplicate = await DiscoveryRequest.findOne({
        email: data.email,
        description: data.description,
        createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
      })
        .select('_id')
        .lean();

      if (recentDuplicate) {
        return res.status(409).json({
          error: 'A matching discovery submission was just received. Please wait a moment before submitting again.',
          code: 'DUPLICATE_SUBMISSION',
        });
      }

      const generated = await briefGenerator.generate(data);

      const created = await DiscoveryRequest.create({
        name: data.name,
        email: data.email,
        company: data.company,
        phone: data.phone || '',
        goal: data.goal,
        description: data.description,
        existingSystem: {
          hasExistingSystem: data.hasExistingSystem,
          details: data.existingSystemDetails || '',
        },
        timeline: data.timeline,
        companySize: data.companySize,
        recommendedService: generated.recommendedService,
        brief: generated.brief,
        aiGenerated: generated.aiGenerated,
        status: 'new',
        ...(data.idempotencyKey ? { idempotencyKey: data.idempotencyKey } : {}),
      });

      return res.status(201).json({
        id: created._id.toString(),
        recommendedService: created.recommendedService,
        brief: created.brief,
        aiGenerated: created.aiGenerated,
        createdAt: created.createdAt,
      });
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          error: 'This project discovery brief was already submitted.',
          code: 'DUPLICATE_SUBMISSION',
        });
      }
      return next(err);
    }
  };
}
