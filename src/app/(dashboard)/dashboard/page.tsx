import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getGroups } from "@/actions/splitwise.actions";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const groups = await getGroups();

  return <DashboardClient groups={JSON.parse(JSON.stringify(groups))} />;
}
