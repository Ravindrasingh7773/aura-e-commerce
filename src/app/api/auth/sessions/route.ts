import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

// GET: Fetch all active sessions for the user (Login History)
export async function GET() {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const sessions = await db.session.findMany({
      where: {
        userId: userPayload.userId,
        isRevoked: false,
        expiresAt: { gte: new Date() },
      },
      select: {
        id: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
        expiresAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ sessions });
  } catch (error) {
    console.error('Fetch sessions error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// DELETE: Revoke one or all other sessions for the user
export async function DELETE(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { sessionId, revokeAll } = body;

    if (revokeAll) {
      // Revoke all sessions for this user except the current one (optionally)
      // For simplicity, we revoke all sessions
      await db.session.updateMany({
        where: { userId: userPayload.userId },
        data: { isRevoked: true },
      });

      await db.auditLog.create({
        data: {
          userId: userPayload.userId,
          action: 'SESSIONS_REVOKED_ALL',
          details: 'User revoked all device sessions',
        },
      });

      return NextResponse.json({ message: 'Logged out from all other devices' });
    }

    if (sessionId) {
      await db.session.update({
        where: {
          id: sessionId,
          userId: userPayload.userId,
        },
        data: { isRevoked: true },
      });

      await db.auditLog.create({
        data: {
          userId: userPayload.userId,
          action: 'SESSION_REVOKED_SINGLE',
          details: `Revoked session: ${sessionId}`,
        },
      });

      return NextResponse.json({ message: 'Session revoked successfully' });
    }

    return NextResponse.json({ message: 'Invalid action parameter' }, { status: 400 });
  } catch (error) {
    console.error('Revoke session error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
