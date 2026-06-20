import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import DashboardClient from '@/components/layout/DashboardClient';

export default async function DashboardPage() {
  const userPayload = await getCurrentUser();

  if (!userPayload) {
    redirect('/login?callbackUrl=/dashboard');
  }

  // Fetch all user information in parallel
  const [user, orders, addresses, sessions] = await Promise.all([
    db.user.findUnique({
      where: { id: userPayload.userId },
      include: { profile: true },
    }),
    db.order.findMany({
      where: { userId: userPayload.userId },
      include: {
        shipment: true,
        items: {
          include: {
            product: {
              include: {
                images: { where: { isPrimary: true }, take: 1 },
              },
            },
            variant: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.address.findMany({
      where: { userId: userPayload.userId },
      orderBy: { isDefault: 'desc' },
    }),
    db.session.findMany({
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
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  if (!user) {
    redirect('/login');
  }

  return (
    <DashboardClient
      initialUser={user}
      initialOrders={orders}
      initialAddresses={addresses}
      initialSessions={sessions}
    />
  );
}
