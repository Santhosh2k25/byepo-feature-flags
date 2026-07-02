import { Router, Request, Response } from 'express';
import { loginSuperAdmin, signupUser, loginUser } from '../services/auth.service';
import { Role } from '../types/roles';

const router = Router();

router.post('/super-admin/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const token = loginSuperAdmin(email, password);
  if (!token) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  res.json({ token });
});

router.post('/signup', async (req: Request, res: Response) => {
  try {
    const { email, password, organizationId, role } = req.body;

    if (!email || !password || !organizationId || !role) {
      res.status(400).json({ error: 'Email, password, organizationId, and role are required' });
      return;
    }

    if (role !== Role.ORG_ADMIN && role !== Role.END_USER) {
      res.status(400).json({ error: 'Role must be ORG_ADMIN or END_USER' });
      return;
    }

    const result = await signupUser(email, password, organizationId, role);
    res.status(201).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Signup failed';
    const status = message === 'Organization not found' ? 404 : message === 'Email already registered' ? 409 : 400;
    res.status(status).json({ error: message });
  }
});

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }

    const result = await loginUser(email, password);
    res.json(result);
  } catch {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

export default router;
