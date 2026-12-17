import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users } from './schema.ts';

export async function getOrCreateUser(uid: string, email: string, role: string = 'SUPPORTER') {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, role })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.uid, uid));
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database user query failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
