import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db } from '@/lib/db';
import { verifyRefreshToken, signAccessToken, signRefreshToken, setAuthCookies } from '@/lib/auth';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const oldRefreshToken = cookieStore.get('refreshToken')?.value;
    
    if (!oldRefreshToken) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    
    // Verify token payload
    const payload = await verifyRefreshToken(oldRefreshToken);
    if (!payload) {
      return NextResponse.json({ message: 'Invalid refresh token' }, { status: 401 });
    }
    
    // Check if session is registered, active and not revoked in DB
    const dbSession = await db.session.findUnique({
      where: { token: oldRefreshToken },
    });
    
    if (!dbSession || dbSession.isRevoked || dbSession.expiresAt < new Date()) {
      // Security measure: if token is reused/revoked, clear everything immediately
      await db.session.updateMany({
        where: { userId: payload.userId },
        data: { isRevoked: true }, // Revoke all sessions for security breach assumption
      });
      
      const res = NextResponse.json({ message: 'Session expired or revoked' }, { status: 401 });
      res.cookies.delete('accessToken');
      res.cookies.delete('refreshToken');
      return res;
    }
    
    // Refresh Token Rotation (RTR) - Generate new pair
    const newPayload = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };
    
    const newAccessToken = await signAccessToken(newPayload);
    const newRefreshToken = await signRefreshToken(newPayload);
    
    // Revoke old session and save new one
    await db.session.update({
      where: { id: dbSession.id },
      data: { isRevoked: true },
    });
    
    await db.session.create({
      data: {
        userId: payload.userId,
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        ipAddress: dbSession.ipAddress,
        userAgent: dbSession.userAgent,
      },
    });
    
    // Store in cookies
    await setAuthCookies(newAccessToken, newRefreshToken);
    
    return NextResponse.json({
      message: 'Tokens rotated successfully',
      accessToken: newAccessToken,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
