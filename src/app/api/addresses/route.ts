import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { addressSchema } from '@/lib/validation/schemas';

// GET: Fetch all user addresses
export async function GET() {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const addresses = await db.address.findMany({
      where: { userId: userPayload.userId },
      orderBy: { isDefault: 'desc' },
    });

    return NextResponse.json({ addresses });
  } catch (error) {
    console.error('Fetch addresses error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// POST: Add new address
export async function POST(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = addressSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { message: 'Invalid address parameters', errors: validation.error.format() },
        { status: 400 }
      );
    }

    const { name, firstName, lastName, street, city, state, postalCode, country, phone, isDefault } = validation.data;

    // If marked default, remove default flag from other addresses of the user
    if (isDefault) {
      await db.address.updateMany({
        where: { userId: userPayload.userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    // Verify if this is the first address. If so, force isDefault = true
    const count = await db.address.count({ where: { userId: userPayload.userId } });
    const finalDefault = count === 0 ? true : isDefault;

    const address = await db.address.create({
      data: {
        userId: userPayload.userId,
        name,
        firstName,
        lastName,
        street,
        city,
        state,
        postalCode,
        country,
        phone,
        isDefault: finalDefault,
      },
    });

    return NextResponse.json({ message: 'Address created successfully', address }, { status: 201 });
  } catch (error) {
    console.error('Create address error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// PUT: Edit existing address
export async function PUT(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { addressId, ...data } = await req.json();
    if (!addressId) {
      return NextResponse.json({ message: 'Address ID is required' }, { status: 400 });
    }

    const validation = addressSchema.safeParse(data);
    if (!validation.success) {
      return NextResponse.json(
        { message: 'Invalid address parameters', errors: validation.error.format() },
        { status: 400 }
      );
    }

    const { name, firstName, lastName, street, city, state, postalCode, country, phone, isDefault } = validation.data;

    // Verify ownership
    const existing = await db.address.findFirst({
      where: { id: addressId, userId: userPayload.userId },
    });

    if (!existing) {
      return NextResponse.json({ message: 'Address not found' }, { status: 404 });
    }

    if (isDefault && !existing.isDefault) {
      await db.address.updateMany({
        where: { userId: userPayload.userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await db.address.update({
      where: { id: addressId },
      data: {
        name,
        firstName,
        lastName,
        street,
        city,
        state,
        postalCode,
        country,
        phone,
        isDefault,
      },
    });

    return NextResponse.json({ message: 'Address updated successfully', address });
  } catch (error) {
    console.error('Update address error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// DELETE: Remove address
export async function DELETE(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const addressId = searchParams.get('addressId');

    if (!addressId) {
      return NextResponse.json({ message: 'Address ID is required' }, { status: 400 });
    }

    // Verify ownership
    const existing = await db.address.findFirst({
      where: { id: addressId, userId: userPayload.userId },
    });

    if (!existing) {
      return NextResponse.json({ message: 'Address not found' }, { status: 404 });
    }

    await db.address.delete({
      where: { id: addressId },
    });

    // If we deleted the default address, set another address as default if available
    if (existing.isDefault) {
      const nextAddress = await db.address.findFirst({
        where: { userId: userPayload.userId },
      });
      if (nextAddress) {
        await db.address.update({
          where: { id: nextAddress.id },
          data: { isDefault: true },
        });
      }
    }

    return NextResponse.json({ message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Delete address error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
