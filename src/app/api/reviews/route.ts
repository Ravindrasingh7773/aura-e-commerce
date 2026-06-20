import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { reviewSchema } from '@/lib/validation/schemas';

export async function POST(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { productId, rating, comment } = await req.json();

    // 1. Validate inputs
    const validation = reviewSchema.safeParse({ rating, comment });
    if (!validation.success) {
      return NextResponse.json(
        { message: 'Invalid review parameters', errors: validation.error.format() },
        { status: 400 }
      );
    }

    if (!productId) {
      return NextResponse.json({ message: 'Product ID is required' }, { status: 400 });
    }

    // Check if product exists
    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ message: 'Product not found' }, { status: 404 });
    }

    // 2. Check for Verified Purchase
    // Find any delivered orders containing this product for the current user
    const matchingOrder = await db.order.findFirst({
      where: {
        userId: userPayload.userId,
        status: 'DELIVERED',
        items: {
          some: {
            productId,
          },
        },
      },
    });

    const verifiedPurchase = !!matchingOrder;

    // 3. Save review (reviews from verified purchases are approved instantly; others go through moderation)
    const review = await db.review.create({
      data: {
        productId,
        userId: userPayload.userId,
        rating,
        comment,
        verifiedPurchase,
        isModerated: verifiedPurchase, // Auto-moderate (auto-approve) verified purchases
      },
    });

    // 4. If the review is approved instantly, update product average rating and count
    if (review.isModerated) {
      const allProductReviews = await db.review.findMany({
        where: { productId, isModerated: true },
        select: { rating: true },
      });

      const ratingCount = allProductReviews.length;
      const averageRating =
        allProductReviews.reduce((sum, rev) => sum + rev.rating, 0) / ratingCount;

      await db.product.update({
        where: { id: productId },
        data: {
          rating: parseFloat(averageRating.toFixed(1)),
          ratingCount,
        },
      });
    }

    return NextResponse.json(
      {
        message: verifiedPurchase
          ? 'Review posted successfully!'
          : 'Review submitted for moderation.',
        review,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Review submit error:', error);
    return NextResponse.json(
      { message: 'An error occurred while submitting your review' },
      { status: 500 }
    );
  }
}
