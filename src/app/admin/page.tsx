import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminClient from '@/components/layout/AdminClient';

export default async function AdminPage() {
  const userPayload = await getCurrentUser();

  // Force Admin Role-Based Access Control (RBAC) checking
  if (!userPayload || userPayload.role !== 'ADMIN') {
    redirect('/login?callbackUrl=/admin');
  }

  // Calculate high-level analytical indicators in parallel
  const [
    totalOrdersCount,
    totalUsersCount,
    products,
    categories,
    orders,
    users,
    lowStockVariants,
  ] = await Promise.all([
    db.order.count(),
    db.user.count({ where: { role: 'USER' } }),
    db.product.findMany({
      include: {
        category: true,
        variants: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.category.findMany(),
    db.order.findMany({
      include: {
        user: {
          select: {
            profile: { select: { firstName: true, lastName: true } },
          },
        },
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    db.user.findMany({
      include: { profile: true },
      orderBy: { createdAt: 'desc' },
    }),
    db.productVariant.findMany({
      where: { inventoryCount: { lte: 3 } },
      include: { product: true },
    }),
  ]);

  // Compute total revenue (sum of amounts in DELIVERED, SHIPPED, or PENDING orders)
  const completedOrders = await db.order.findMany({
    where: {
      status: {
        in: ['DELIVERED', 'SHIPPED', 'CONFIRMED', 'OUT_FOR_DELIVERY'],
      },
    },
    select: { totalAmount: true },
  });
  
  const totalRevenue = completedOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <AdminClient
      initialProducts={products}
      initialCategories={categories}
      initialOrders={orders}
      initialUsers={users}
      analytics={{
        totalRevenue,
        totalOrdersCount,
        totalUsersCount,
        lowStockCount: lowStockVariants.length,
        lowStockVariants,
      }}
    />
  );
}
