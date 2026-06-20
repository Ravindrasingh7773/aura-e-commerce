import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { loginSchema } from '@/lib/validation/schemas';
import { signAccessToken, signRefreshToken, setAuthCookies } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // Validate request body
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: 'Invalid data provided', errors: validation.error.format() },
        { status: 400 }
      );
    }
    
    const { email, password } = validation.data;
    
    // Find user
    const user = await db.user.findUnique({
      where: { email },
      include: {
        profile: true,
      },
    });
    
    if (!user) {
      return NextResponse.json(
        { message: 'Invalid email address or password' },
        { status: 401 }
      );
    }
    
    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      // Record failed audit log
      await db.auditLog.create({
        data: {
          userId: user.id,
          action: 'LOGIN_FAILED',
          details: `Failed login attempt for email: ${email}`,
        },
      });
      return NextResponse.json(
        { message: 'Invalid email address or password' },
        { status: 401 }
      );
    }
    
    // Generate JWT tokens
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };
    
    const accessToken = await signAccessToken(payload);
    const refreshToken = await signRefreshToken(payload);
    
    // Get client IP and User Agent for session tracking
    const ipAddress = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'Unknown';
    
    // Create new DB session
    await db.session.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        ipAddress,
        userAgent,
      },
    });
    
    // Record successful audit log
    await db.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN_SUCCESS',
        details: `Successful login from IP: ${ipAddress}`,
      },
    });
    
    // Set HTTP-only cookies
    await setAuthCookies(accessToken, refreshToken);
    
    return NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        referralCode: user.referralCode,
        firstName: user.profile?.firstName,
        lastName: user.profile?.lastName,
        walletBalance: user.walletBalance,
        rewardPoints: user.rewardPoints,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
