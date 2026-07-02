import { Router, Request, Response } from 'express';
import { Organization } from '../models/Organization';
import { auth } from '../middleware/auth';
import { requireRole } from '../middleware/requireRole';
import { Role } from '../types/roles';

const router = Router();

router.use(auth, requireRole(Role.SUPER_ADMIN));

router.get('/', async (_req: Request, res: Response) => {
  try {
    const orgs = await Organization.find().sort({ createdAt: -1 });
    res.json(
      orgs.map((org) => ({
        _id: org._id,
        name: org.name,
        createdAt: org.createdAt,
      }))
    );
  } catch {
    res.status(500).json({ error: 'Failed to fetch organizations' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) {
      res.status(400).json({ error: 'Organization name is required' });
      return;
    }

    const org = await Organization.create({ name: name.trim() });
    res.status(201).json({
      _id: org._id,
      name: org.name,
      createdAt: org.createdAt,
    });
  } catch {
    res.status(500).json({ error: 'Failed to create organization' });
  }
});

export default router;
