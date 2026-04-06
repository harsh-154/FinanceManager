import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGroupExpenses, calculateGroupBalances } from "@/actions/splitwise.actions";
import GroupDetailsClient from "./GroupDetailsClient";

export default async function GroupDetailsPage({ params }: { params: Promise<{ groupId: string }> }) {
  const session = await auth();
  if (!session) redirect("/login");

  const { groupId } = await params;

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, image: true } },
        },
      },
    },
  });

  if (!group) redirect("/dashboard");

  const [expenses, balances] = await Promise.all([
    getGroupExpenses(groupId),
    calculateGroupBalances(groupId),
  ]);

  return (
    <GroupDetailsClient
      group={JSON.parse(JSON.stringify(group))}
      expenses={JSON.parse(JSON.stringify(expenses))}
      balances={balances}
      currentUserId={session.user!.id!}
    />
  );
}
