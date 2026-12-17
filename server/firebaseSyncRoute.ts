import type { Express } from 'express';
import { requireAuth, type AuthRequest } from '../src/middleware/auth.ts';
import { getOrCreateUser } from '../src/db/users.ts';

export function registerFirebaseUserRoutes(app: Express): void {
  const handleSync = async (req: AuthRequest, res: Express['response'] | any) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const user = await getOrCreateUser(uid, email, 'SUPPORTER');
      return res.json({ status: 'ok', user });
    } catch (error: unknown) {
      console.error('Failed to sync authenticated Firebase user:', error);
      const message = error instanceof Error ? error.message : 'Failed to synchronize user profile';
      return res.status(500).json({ error: message });
    }
  };

  app.get('/api/auth/firebase-me', requireAuth, handleSync);
  app.post('/api/auth/firebase-session', requireAuth, handleSync);
}
