import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getIncomes, getExpenses, getBills, getFinanceSummary } from "@/actions/finance.actions";
import { getAllGroupBalanceSummaries } from "@/actions/splitwise.actions";
import PersonalFinanceClient from "./PersonalFinanceClient";

export default async function PersonalFinancePage() {
  const session = await auth();
  if (!session) redirect("/login");

  const [incomes, expenses, bills, summary, groupBalances] = await Promise.all([
    getIncomes(),
    getExpenses(),
    getBills(),
    getFinanceSummary(),
    getAllGroupBalanceSummaries(),
  ]);

  return (
    <PersonalFinanceClient
      initialIncomes={JSON.parse(JSON.stringify(incomes))}
      initialExpenses={JSON.parse(JSON.stringify(expenses))}
      initialBills={JSON.parse(JSON.stringify(bills))}
      summary={summary}
      groupBalances={groupBalances}
    />
  );
}
