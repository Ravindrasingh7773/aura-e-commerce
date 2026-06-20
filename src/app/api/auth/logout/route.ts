import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { clearAuthCookies, verifyAccessToken } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get('refreshToken')?.value;
    const accessToken = cookieStore.get('accessToken')?.value;
    
    let userId = null;
    if (accessToken) {
      const payload = await verifyAccessToken(accessToken);
      if (payload) userId = payload.userId;
    }
    
    // Revoke current session in database
    if (refreshToken) {
      await db.session.updateMany({
        where: { token: refreshToken },
        data: { isRevoked: true },
      });
    }
    
    // Record Audit Log if user was logged in
    if (userId) {
      await db.auditLog.create({
        data: {
          userId,
          action: 'LOGOUT',
          details: 'User successfully logged out',
        },
      });
    }
    
    // Clear cookies
    await clearAuthCookies();
    
    return NextResponse.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
