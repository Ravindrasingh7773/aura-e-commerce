import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload || userPayload.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const {
      name,
      slug,
      description,
      price,
      discountPrice,
      sku,
      categoryId,
      isFeatured,
      images,
      variants,
    } = body;

    // Validate parameters
    if (!name || !slug || !price || !sku || !categoryId) {
      return NextResponse.json({ message: 'Missing required parameters' }, { status: 400 });
    }

    const cleanPrice = parseFloat(price.toString());
    const cleanDiscountPrice = discountPrice ? parseFloat(discountPrice.toString()) : null;

    // Create product, sub-variants, and image paths
    const product = await db.product.create({
      data: {
        name,
        slug,
        description: description || '',
        price: cleanPrice,
        discountPrice: cleanDiscountPrice,
        sku,
        categoryId,
        isFeatured: !!isFeatured,
        images: {
          create: (images || []).map((imgUrl: string, idx: number) => ({
            url: imgUrl,
            isPrimary: idx === 0,
            sortOrder: idx,
          })),
        },
        variants: {
          create: (variants || []).map((v: any) => ({
            name: v.name,
            sku: v.sku,
            price: v.price ? parseFloat(v.price.toString()) : null,
            inventoryCount: parseInt(v.inventoryCount?.toString() || '0'),
            size: v.size || null,
            color: v.color || null,
            material: v.material || null,
          })),
        },
      },
    });

    // Write audit log
    await db.auditLog.create({
      data: {
        userId: userPayload.userId,
        action: 'ADMIN_CREATE_PRODUCT',
        details: `Admin created product: ${product.name} (SKU: ${product.sku})`,
      },
    });

    return NextResponse.json({ message: 'Product created successfully', product }, { status: 201 });
  } catch (error: any) {
    console.error('Admin create product error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
