import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { OrderStatus } from '@prisma/client';

export async function PUT(req: Request) {
  try {
    const userPayload = await getCurrentUser();
    if (!userPayload || userPayload.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

    const { orderId, status } = await req.json();

    if (!orderId || !status) {
      return NextResponse.json({ message: 'Missing orderId or status parameters' }, { status: 400 });
    }

    // Verify status is valid
    if (!Object.values(OrderStatus).includes(status)) {
      return NextResponse.json({ message: 'Invalid order status code' }, { status: 400 });
    }

    // Update Order
    const order = await db.order.update({
      where: { id: orderId },
      data: { status },
      include: { shipment: true },
    });

    // If shipment exists, append history log
    if (order.shipment) {
      let history = [];
      try {
        history = JSON.parse(order.shipment.statusHistory);
      } catch (e) {
        history = [];
      }

      history.push({
        status,
        timestamp: new Date().toISOString(),
        note: `Order status updated to: ${status} by administrator.`,
      });

      await db.shipment.update({
        where: { id: order.shipment.id },
        data: {
          status,
          statusHistory: JSON.stringify(history),
        },
      });
    }

    // Record Audit Log
    await db.auditLog.create({
      data: {
        userId: userPayload.userId,
        action: 'ADMIN_UPDATE_ORDER_STATUS',
        details: `Updated order ${order.orderNumber} status to: ${status}`,
      },
    });

    return NextResponse.json({ message: 'Order status updated successfully', order });
  } catch (error: any) {
    console.error('Admin update order error:', error);
    return NextResponse.json(
      { message: 'An internal server error occurred' },
      { status: 500 }
    );
  }
}
