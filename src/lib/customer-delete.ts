import { prisma } from "@/lib/prisma";

export type CustomerDeleteSummary = {
  ok: true;
  id: string;
  detachedOrders: number;
  detachedFollowUps: number;
  deletedTouchpoints: number;
  detachedTickets: number;
  detachedInboxThreads: number;
};

export async function deleteCustomerFromStore(userId: string, customerId: string) {
  const existingCustomer = await prisma.customer.findFirst({
    where: {
      id: customerId,
      userId,
      isArchived: false,
    },
    select: { id: true },
  });

  if (!existingCustomer) {
    return null;
  }

  const [detachedOrders, detachedFollowUps, deletedTouchpoints, detachedTickets, detachedInboxThreads] =
    await Promise.all([
      prisma.order.count({ where: { userId, customerId } }),
      prisma.followUpTask.count({ where: { userId, customerId, done: false } }),
      prisma.customerTouchpoint.count({ where: { userId, customerId } }),
      prisma.supportTicket.count({ where: { userId, customerId } }),
      prisma.inboxThread.count({ where: { userId, customerId } }),
    ]);

  await prisma.customer.delete({
    where: { id: customerId },
  });

  return {
    ok: true,
    id: customerId,
    detachedOrders,
    detachedFollowUps,
    deletedTouchpoints,
    detachedTickets,
    detachedInboxThreads,
  } satisfies CustomerDeleteSummary;
}
