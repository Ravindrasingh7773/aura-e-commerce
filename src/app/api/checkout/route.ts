import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { checkoutSchema } from '@/lib/validation/schemas';
import { OrderStatus } from '@prisma/client';

export async function POST(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    
    // 1. Validate request body
    const validation = checkoutSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { message: 'Invalid checkout parameters', errors: validation.error.format() },
        { status: 400 }
      );
    }

    const { shippingAddressId, billingAddressId, couponCode, useWallet, paymentMethod } = validation.data;

    // 2. Fetch user's cart items
    const cartItems = await db.cartItem.findMany({
      where: { userId: userPayload.userId },
      include: {
        product: true,
        variant: true,
      },
    });

    if (cartItems.length === 0) {
      return NextResponse.json({ message: 'Your shopping cart is empty' }, { status: 400 });
    }

    // 3. Verify addresses belong to the user
    const [shippingAddress, billingAddress] = await Promise.all([
      db.address.findFirst({ where: { id: shippingAddressId, userId: userPayload.userId } }),
      db.address.findFirst({ where: { id: billingAddressId, userId: userPayload.userId } }),
    ]);

    if (!shippingAddress || !billingAddress) {
      return NextResponse.json({ message: 'Invalid shipping or billing address selection' }, { status: 400 });
    }

    // 4. Retrieve current store configuration settings
    const settings = await db.setting.findMany();
    const settingsMap = new Map(settings.map((s) => [s.key, s.value]));
    
    const taxRate = parseFloat(settingsMap.get('tax_percentage') || '8.25') / 100;
    const shippingFee = parseFloat(settingsMap.get('shipping_flat_rate') || '15.00');

    // 5. Calculate subtotal and verify stock levels
    let subtotal = 0;
    const itemsToProcess: {
      productId: string;
      variantId: string | null;
      quantity: number;
      price: number;
      sku: string;
      name: string;
    }[] = [];

    for (const item of cartItems) {
      const price = item.variant?.price ?? item.product.price;
      const finalPrice = item.product.discountPrice ?? price;
      
      const stock = item.variant ? item.variant.inventoryCount : 99; // Default high for no-variant items
      if (item.quantity > stock) {
        return NextResponse.json(
          { message: `Insufficient inventory for product "${item.product.name}" (${item.variant?.name || 'Standard'}). Available stock: ${stock}.` },
          { status: 400 }
        );
      }

      subtotal += finalPrice * item.quantity;
      itemsToProcess.push({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        price: finalPrice,
        sku: item.variant?.sku || item.product.sku,
        name: item.product.name + (item.variant ? ` - ${item.variant.name}` : ''),
      });
    }

    // 6. Process Coupon Discount
    let discountAmount = 0;
    let couponRecord = null;

    if (couponCode) {
      const coupon = await db.coupon.findUnique({
        where: { code: couponCode, isActive: true },
      });

      if (coupon && coupon.expiresAt > new Date()) {
        if (subtotal >= coupon.minOrderValue) {
          if (coupon.discountType === 'PERCENTAGE') {
            discountAmount = (subtotal * coupon.discountValue) / 100;
            if (coupon.maxDiscount) {
              discountAmount = Math.min(discountAmount, coupon.maxDiscount);
            }
          } else {
            discountAmount = coupon.discountValue;
          }
          couponRecord = coupon;
        }
      }
    }

    // 7. Calculate Tax and Grand Total
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxAmount = parseFloat((taxableAmount * taxRate).toFixed(2));
    let totalNeeded = taxableAmount + taxAmount + shippingFee;

    // 8. Process Wallet Balance
    let walletDeduction = 0;
    const userRecord = await db.user.findUnique({ where: { id: userPayload.userId } });
    if (!userRecord) {
      return NextResponse.json({ message: 'User account not found' }, { status: 404 });
    }

    if (useWallet && userRecord.walletBalance > 0) {
      walletDeduction = Math.min(userRecord.walletBalance, totalNeeded);
      totalNeeded -= walletDeduction;
    }

    // 9. Execute Transaction
    const order = await db.$transaction(async (tx) => {
      // a. Deduct stock levels
      for (const item of itemsToProcess) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: {
              inventoryCount: { decrement: item.quantity },
            },
          });
        }
      }

      // b. Update wallet balance if utilized
      if (walletDeduction > 0) {
        await tx.user.update({
          where: { id: userPayload.userId },
          data: {
            walletBalance: { decrement: walletDeduction },
          },
        });
      }

      // c. Update coupon usage count
      if (couponRecord) {
        await tx.coupon.update({
          where: { id: couponRecord.id },
          data: {
            usesCount: { increment: 1 },
          },
        });
      }

      // d. Create unique Order Number
      const orderNumber = `AURA-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

      // e. Create Order
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: userPayload.userId,
          status: OrderStatus.PENDING,
          totalAmount: taxableAmount + taxAmount + shippingFee - walletDeduction,
          taxAmount,
          shippingAmount: shippingFee,
          discountAmount: discountAmount + walletDeduction,
          couponCode: couponCode || null,
          shippingAddressId,
          billingAddressId,
          items: {
            create: itemsToProcess.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      // f. Create Shipment
      const trackingNumber = `TRK-${Math.floor(100000000 + Math.random() * 900000000)}`;
      await tx.shipment.create({
        data: {
          orderId: newOrder.id,
          carrier: 'AURA Premium Delivery',
          trackingNumber,
          status: 'PENDING',
          statusHistory: JSON.stringify([
            { status: 'PENDING', timestamp: new Date().toISOString(), note: 'Order placed, shipment creation initiated' },
          ]),
          estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days
        },
      });

      // g. Add Loyalty reward points (1 point per $10 spent on taxableAmount)
      const earnedPoints = Math.floor(taxableAmount / 10);
      if (earnedPoints > 0) {
        await tx.user.update({
          where: { id: userPayload.userId },
          data: {
            rewardPoints: { increment: earnedPoints },
          },
        });
      }

      // h. Clear shopping cart
      await tx.cartItem.deleteMany({
        where: { userId: userPayload.userId },
      });

      // i. Record Audit Log
      await tx.auditLog.create({
        data: {
          userId: userPayload.userId,
          action: 'ORDER_PLACED',
          details: `Placed order ${orderNumber}. Total Charged: $${newOrder.totalAmount.toFixed(2)}`,
        },
      });

      return newOrder;
    });

    return NextResponse.json(
      {
        message: 'Order created successfully',
        order: {
          id: order.id,
          orderNumber: order.orderNumber,
          totalAmount: order.totalAmount,
          taxAmount: order.taxAmount,
          shippingAmount: order.shippingAmount,
          discountAmount: order.discountAmount,
          createdAt: order.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { message: 'An error occurred during checkout processing' },
      { status: 500 }
    );
  }
}
