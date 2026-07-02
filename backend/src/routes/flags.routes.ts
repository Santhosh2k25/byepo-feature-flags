import { Router, Request, Response } from 'express';
import { auth } from '../middleware/auth';
import { requireRole, requireOrgId } from '../middleware/requireRole';
import { Role } from '../types/roles';
import {
  listFlagsForOrg,
  createFlag,
  updateFlag,
  deleteFlag,
  checkFlag,
} from '../services/flag.service';

const router = Router();

router.use(auth);

router.get('/', requireRole(Role.ORG_ADMIN), requireOrgId, async (req: Request, res: Response) => {
  try {
    const flags = await listFlagsForOrg(req.user!.organizationId!);
    res.json(flags);
  } catch {
    res.status(500).json({ error: 'Failed to fetch flags' });
  }
});

router.post('/', requireRole(Role.ORG_ADMIN), requireOrgId, async (req: Request, res: Response) => {
  try {
    const { featureKey, enabled, description } = req.body;
    if (!featureKey?.trim()) {
      res.status(400).json({ error: 'featureKey is required' });
      return;
    }

    const flag = await createFlag(
      req.user!.organizationId!,
      featureKey,
      enabled ?? false,
      description
    );
    res.status(201).json(flag);
  } catch (err: unknown) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 11000) {
      res.status(409).json({ error: 'Feature flag with this key already exists' });
      return;
    }
    res.status(500).json({ error: 'Failed to create flag' });
  }
});

router.patch('/:id', requireRole(Role.ORG_ADMIN), requireOrgId, async (req: Request, res: Response) => {
  try {
    const { enabled, description } = req.body;
    const flag = await updateFlag(String(req.params.id), req.user!.organizationId!, {
      enabled,
      description,
    });

    if (!flag) {
      res.status(404).json({ error: 'Flag not found' });
      return;
    }

    res.json(flag);
  } catch {
    res.status(500).json({ error: 'Failed to update flag' });
  }
});

router.delete('/:id', requireRole(Role.ORG_ADMIN), requireOrgId, async (req: Request, res: Response) => {
  try {
    const flag = await deleteFlag(String(req.params.id), req.user!.organizationId!);
    if (!flag) {
      res.status(404).json({ error: 'Flag not found' });
      return;
    }
    res.json({ message: 'Flag deleted' });
  } catch {
    res.status(500).json({ error: 'Failed to delete flag' });
  }
});

router.post('/check', requireRole(Role.END_USER), requireOrgId, async (req: Request, res: Response) => {
  try {
    const { featureKey } = req.body;
    if (!featureKey?.trim()) {
      res.status(400).json({ error: 'featureKey is required' });
      return;
    }

    const result = await checkFlag(req.user!.organizationId!, featureKey);
    res.json(result);
  } catch {
    res.status(500).json({ error: 'Failed to check flag' });
  }
});

export default router;
