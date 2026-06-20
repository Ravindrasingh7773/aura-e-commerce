import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { db } from '@/lib/db';
import { signupSchema } from '@/lib/validation/schemas';
import { signAccessToken, signRefreshToken, setAuthCookies } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    
    // Validate request body
    const validation = signupSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: 'Invalid data provided', errors: validation.error.format() },
        { status: 400 }
      );
    }
    
    const { email, password, firstName, lastName, phone, referralCode } = validation.data;
    
    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });
    
    if (existingUser) {
      return NextResponse.json(
        { message: 'An account with this email address already exists.' },
        { status: 409 }
      );
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Generate unique referral code for this user
    let userReferralCode = '';
    let isUnique = false;
    while (!isUnique) {
      userReferralCode = `AURA-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const codeCheck = await db.user.findUnique({ where: { referralCode: userReferralCode } });
      if (!codeCheck) isUnique = true;
    }
    
    // Verify referrer if referralCode is provided
    let referredById = null;
    if (referralCode) {
      const referrer = await db.user.findUnique({
        where: { referralCode },
      });
      if (referrer) {
        referredById = referrer.id;
        
        // Reward referrer with loyalty points (optional feature)
        await db.user.update({
          where: { id: referrer.id },
          data: {
            rewardPoints: { increment: 50 }, // 50 reward points for referring
            walletBalance: { increment: 10.00 }, // $10 bonus reward credit
          },
        });
      }
    }
    
    // Create user and profile
    const newUser = await db.user.create({
      data: {
        email,
        passwordHash,
        referralCode: userReferralCode,
        referredById,
        profile: {
          create: {
            firstName,
            lastName,
            phone,
          },
        },
      },
      include: {
        profile: true,
      },
    });
    
    // Generate JWT tokens
    const payload = {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };
    
    const accessToken = await signAccessToken(payload);
    const refreshToken = await signRefreshToken(payload);
    
    // Record Audit Log
    await db.auditLog.create({
      data: {
        userId: newUser.id,
        action: 'USER_REGISTER',
        details: `User registered with email: ${newUser.email}`,
      },
    });
    
    // Store tokens in HTTP-only cookies
    await setAuthCookies(accessToken, refreshToken);
    
    return NextResponse.json(
      {
        message: 'Registration successful',
        user: {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
          referralCode: newUser.referralCode,
          firstName: newUser.profile?.firstName,
          lastName: newUser.profile?.lastName,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
