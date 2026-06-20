import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function PUT(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { firstName, lastName, phone } = await req.json();

    if (!firstName || !lastName) {
      return NextResponse.json({ message: 'First and last name are required' }, { status: 400 });
    }

    // Update profile
    const profile = await db.profile.update({
      where: { userId: userPayload.userId },
      data: {
        firstName,
        lastName,
        phone,
      },
    });

    // Write audit log
    await db.auditLog.create({
      data: {
        userId: userPayload.userId,
        action: 'PROFILE_UPDATE',
        details: `Updated name to: ${firstName} ${lastName}`,
      },
    });

    return NextResponse.json({ message: 'Profile settings updated successfully', profile });
  } catch (error: any) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
