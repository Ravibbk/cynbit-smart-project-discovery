import mongoose from 'mongoose';
import { isDatabaseConnected } from '../config/db.js';
import { DiscoveryRequest } from '../models/DiscoveryRequest.js';
import { AppError } from '../middleware/errorHandler.js';
import { signAdminToken, verifyAdminPassword } from '../middleware/adminAuth.js';
import { formatCsvCell } from '../utils/sanitize.js';
import {
  adminLoginSchema,
  adminQuerySchema,
  adminStatusPatchSchema,
} from '../utils/validation.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildRequestFilter({ status, search }) {
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { name: pattern },
      { email: pattern },
      { company: pattern },
      { recommendedService: pattern },
      { description: pattern },
    ];
  }
  return filter;
}

export function createAdminController({ getEnvConfig }) {
  function login(req, res) {
    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Password is required.',
        code: 'VALIDATION_ERROR',
      });
    }

    const env = getEnvConfig();
    const valid = verifyAdminPassword(
      parsed.data.password,
      env.ADMIN_PASSWORD,
      env.SESSION_SECRET
    );

    if (!valid) {
      return res.status(401).json({
        error: 'Invalid admin credentials.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const token = signAdminToken(env.SESSION_SECRET);
    return res.status(200).json({
      token,
      expiresInSeconds: 8 * 60 * 60,
    });
  }

  async function listRequests(req, res, next) {
    try {
      if (!isDatabaseConnected()) {
        throw new AppError(503, 'Database is unavailable.', 'DB_UNAVAILABLE');
      }

      const parsed = adminQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Invalid query parameters.',
          code: 'VALIDATION_ERROR',
        });
      }

      const { search, status, page, limit } = parsed.data;
      const filter = buildRequestFilter({ status, search });

      const [items, total] = await Promise.all([
        DiscoveryRequest.find(filter)
          .sort({ createdAt: -1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        DiscoveryRequest.countDocuments(filter),
      ]);

      return res.status(200).json({
        items,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      });
    } catch (err) {
      return next(err);
    }
  }

  async function updateRequestStatus(req, res, next) {
    try {
      if (!isDatabaseConnected()) {
        throw new AppError(503, 'Database is unavailable.', 'DB_UNAVAILABLE');
      }

      const { id } = req.params;
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          error: 'Invalid request identifier.',
          code: 'INVALID_ID',
        });
      }

      const parsed = adminStatusPatchSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Invalid status value.',
          code: 'VALIDATION_ERROR',
        });
      }

      const updated = await DiscoveryRequest.findByIdAndUpdate(
        id,
        { status: parsed.data.status },
        { new: true, runValidators: true }
      ).lean();

      if (!updated) {
        return res.status(404).json({
          error: 'Discovery request not found.',
          code: 'NOT_FOUND',
        });
      }

      return res.status(200).json({ item: updated });
    } catch (err) {
      return next(err);
    }
  }

  async function exportRequestsCsv(req, res, next) {
    try {
      if (!isDatabaseConnected()) {
        throw new AppError(503, 'Database is unavailable.', 'DB_UNAVAILABLE');
      }

      const parsed = adminQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Invalid query parameters.',
          code: 'VALIDATION_ERROR',
        });
      }

      const filter = buildRequestFilter(parsed.data);
      const rows = await DiscoveryRequest.find(filter)
        .sort({ createdAt: -1 })
        .limit(5000)
        .lean();

      const headers = [
        'ID',
        'Created At',
        'Status',
        'Name',
        'Email',
        'Company',
        'Phone',
        'Goal',
        'Company Size',
        'Timeline',
        'Has Existing System',
        'Existing System Details',
        'Recommended Service',
        'AI Generated',
        'Problem Description',
        'Brief Summary',
      ];

      const lines = [headers.map(formatCsvCell).join(',')];

      for (const row of rows) {
        lines.push(
          [
            row._id?.toString(),
            row.createdAt ? new Date(row.createdAt).toISOString() : '',
            row.status,
            row.name,
            row.email,
            row.company,
            row.phone || '',
            row.goal,
            row.companySize,
            row.timeline,
            row.existingSystem?.hasExistingSystem ? 'Yes' : 'No',
            row.existingSystem?.details || '',
            row.recommendedService,
            row.aiGenerated ? 'Yes' : 'No',
            row.description,
            row.brief?.summary || '',
          ]
            .map(formatCsvCell)
            .join(',')
        );
      }

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="cynbit-discovery-requests.csv"'
      );
      return res.status(200).send(lines.join('\r\n'));
    } catch (err) {
      return next(err);
    }
  }

  return {
    login,
    listRequests,
    updateRequestStatus,
    exportRequestsCsv,
  };
}
