import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';

// GET: Fetch all items in user's cart
export async function GET() {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ cartItems: [] });
    }

    const cartItems = await db.cartItem.findMany({
      where: { userId: userPayload.userId },
      include: {
        product: {
          include: {
            images: {
              where: { isPrimary: true },
              take: 1,
            },
          },
        },
        variant: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ cartItems });
  } catch (error) {
    console.error('Fetch cart error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// POST: Add an item to the cart
export async function POST(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { productId, variantId, quantity = 1 } = await req.json();

    if (!productId) {
      return NextResponse.json({ message: 'Product ID is required' }, { status: 400 });
    }

    // Verify product exists
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    // Verify variant exists if provided, and check stock levels
    let stockAvailable = 99;
    if (variantId) {
      const variant = await db.productVariant.findUnique({
        where: { id: variantId, productId },
      });
      if (!variant) {
        return NextResponse.json({ message: 'Product variant not found' }, { status: 404 });
      }
      stockAvailable = variant.inventoryCount;
    }

    // Check if item already exists in user's cart
    const existingItem = await db.cartItem.findFirst({
      where: {
        userId: userPayload.userId,
        productId,
        variantId: variantId || null,
      },
    });

    let cartItem;
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > stockAvailable) {
        return NextResponse.json(
          { message: `Cannot add more items. Only ${stockAvailable} in stock.` },
          { status: 400 }
        );
      }
      cartItem = await db.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      if (quantity > stockAvailable) {
        return NextResponse.json(
          { message: `Cannot add items. Only ${stockAvailable} in stock.` },
          { status: 400 }
        );
      }
      cartItem = await db.cartItem.create({
        data: {
          userId: userPayload.userId,
          productId,
          variantId: variantId || null,
          quantity,
        },
      });
    }

    return NextResponse.json({ message: 'Item added to cart', cartItem }, { status: 201 });
  } catch (error) {
    console.error('Add cart item error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// PUT: Update item quantity
export async function PUT(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { cartItemId, quantity } = await req.json();

    if (!cartItemId || quantity === undefined) {
      return NextResponse.json({ message: 'Missing parameters' }, { status: 400 });
    }

    if (quantity <= 0) {
      await db.cartItem.delete({
        where: { id: cartItemId, userId: userPayload.userId },
      });
      return NextResponse.json({ message: 'Item removed from cart' });
    }

    // Find cart item to check product and variant stock
    const cartItem = await db.cartItem.findFirst({
      where: { id: cartItemId, userId: userPayload.userId },
    });

    if (!cartItem) {
      return NextResponse.json({ message: 'Cart item not found' }, { status: 404 });
    }

    let stockAvailable = 99;
    if (cartItem.variantId) {
      const variant = await db.productVariant.findUnique({
        where: { id: cartItem.variantId },
      });
      if (variant) stockAvailable = variant.inventoryCount;
    }

    if (quantity > stockAvailable) {
      return NextResponse.json(
        { message: `Only ${stockAvailable} items available in stock` },
        { status: 400 }
      );
    }

    const updated = await db.cartItem.update({
      where: { id: cartItemId },
      data: { quantity },
    });

    return NextResponse.json({ message: 'Cart quantity updated', cartItem: updated });
  } catch (error) {
    console.error('Update cart item error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}

// DELETE: Remove an item or clear all cart items
export async function DELETE(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const cartItemId = searchParams.get('cartItemId');
    const clearAll = searchParams.get('clearAll') === 'true';

    if (clearAll) {
      await db.cartItem.deleteMany({
        where: { userId: userPayload.userId },
      });
      return NextResponse.json({ message: 'Cart cleared successfully' });
    }

    if (!cartItemId) {
      return NextResponse.json({ message: 'Cart Item ID is required' }, { status: 400 });
    }

    await db.cartItem.delete({
      where: { id: cartItemId, userId: userPayload.userId },
    });

    return NextResponse.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Delete cart item error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
