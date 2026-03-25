import {
  useSales, useFeedPurchases, useExpenses, useIncomes,
  useCreateExpense, useDeleteExpense, useCreateIncome, useDeleteIncome,
} from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertExpenseSchema, insertIncomeSchema } from "@shared/schema";
import {
  TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight,
  Plus, ShoppingCart, Egg, ReceiptText, Banknote, Percent,
} from "lucide-react";
import { format } from "date-fns";
import { parseLocalDate, todayLocal } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useState } from "react";

// ─── helpers ────────────────────────────────────────────────────────────────

function fmt(n: number) {
  return n.toLocaleString("en-RW");
}

function StatCard({ title, value, sub, icon: Icon, color, positive }: any) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
            <p className={`text-2xl font-bold ${color}`}>FRW {fmt(value)}</p>
            {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
          </div>
          <div className={`p-2 rounded-lg ${positive === true ? "bg-emerald-50" : positive === false ? "bg-rose-50" : "bg-blue-50"}`}>
            <Icon className={`w-5 h-5 ${positive === true ? "text-emerald-600" : positive === false ? "text-rose-600" : "text-blue-600"}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

type TxRow = {
  id: string;
  date: string;
  kind: "sale" | "feed" | "expense" | "income";
  label: string;
  detail: string;
  amount: number;
};

function kindMeta(kind: TxRow["kind"]) {
  switch (kind) {
    case "sale":    return { label: "Sale",     color: "bg-emerald-100 text-emerald-700", sign: "+", icon: Egg };
    case "income":  return { label: "Income",   color: "bg-teal-100 text-teal-700",     sign: "+", icon: Banknote };
    case "feed":    return { label: "Feed",     color: "bg-orange-100 text-orange-700", sign: "-", icon: ShoppingCart };
    case "expense": return { label: "Expense",  color: "bg-rose-100 text-rose-700",    sign: "-", icon: ReceiptText };
  }
}

// ─── Add-Expense dialog ──────────────────────────────────────────────────────

function AddExpenseDialog() {
  const createExpense = useCreateExpense();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertExpenseSchema.extend({ amount: z.coerce.string() })),
    defaultValues: { date: todayLocal(), category: "labor", amount: "0", notes: "" },
  });

  const submit = form.handleSubmit((d) =>
    createExpense.mutate(d as any, {
      onSuccess: () => { toast({ title: "Expense recorded" }); form.reset({ date: todayLocal(), category: "labor", amount: "0", notes: "" }); setOpen(false); },
      onError: () => toast({ title: "Failed to record expense", variant: "destructive" }),
    })
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid="button-add-expense">
          <Plus className="w-4 h-4 mr-1" /> Add Expense
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Record an Expense</DialogTitle></DialogHeader>
        <Form {...form}>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="amount" render={({ field }) => (
                <FormItem><FormLabel>Amount (FRW)</FormLabel>
                  <FormControl><Input type="number" step="1" min="0" data-testid="input-expense-amount" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel>
                  <FormControl><Input type="date" data-testid="input-expense-date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="category" render={({ field }) => (
              <FormItem><FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger data-testid="select-expense-category"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="labor">Labor / Wages</SelectItem>
                    <SelectItem value="medicine">Medicine / Vet</SelectItem>
                    <SelectItem value="utility">Utilities</SelectItem>
                    <SelectItem value="chicks_purchase">Chicks Purchase</SelectItem>
                    <SelectItem value="equipment">Equipment</SelectItem>
                    <SelectItem value="transport">Transport</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="notes" render={({ field }) => (
              <FormItem><FormLabel>Notes (optional)</FormLabel>
                <FormControl><Input placeholder="Any details…" data-testid="input-expense-notes" {...field} value={field.value ?? ""} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <Button type="submit" className="w-full" disabled={createExpense.isPending} data-testid="button-submit-expense">
              {createExpense.isPending ? "Saving…" : "Save Expense"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Add-Income dialog ───────────────────────────────────────────────────────

function AddIncomeDialog() {
  const createIncome = useCreateIncome();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertIncomeSchema.extend({ amount: z.coerce.string() })),
    defaultValues: { source: "", amount: "0", date: todayLocal(), description: "", category: "Other", status: "Paid" },
  });

  const submit = form.handleSubmit((d) =>
    createIncome.mutate(d as any, {
      onSuccess: () => { toast({ title: "Income recorded" }); form.reset({ source: "", amount: "0", date: todayLocal(), description: "", category: "Other", status: "Paid" }); setOpen(false); },
      onError: () => toast({ title: "Failed to record income", variant: "destructive" }),
    })
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" data-testid="button-add-income">
          <Plus className="w-4 h-4 mr-1" /> Add Income
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Record Other Income</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground -mt-2">Sales are added automatically. Use this for any other income source.</p>
        <Form {...form}>
          <form onSubmit={submit} className="space-y-4">
            <FormField control={form.control} name="source" render={({ field }) => (
              <FormItem><FormLabel>Source</FormLabel>
                <FormControl><Input placeholder="e.g. Manure Sales, Grants…" data-testid="input-income-source" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="amount" render={({ field }) => (
                <FormItem><FormLabel>Amount (FRW)</FormLabel>
                  <FormControl><Input type="number" step="1" min="0" data-testid="input-income-amount" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem><FormLabel>Date</FormLabel>
                  <FormControl><Input type="date" data-testid="input-income-date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="category" render={({ field }) => (
              <FormItem><FormLabel>Category</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger data-testid="select-income-category"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="Egg Sales">Egg Sales</SelectItem>
                    <SelectItem value="Broiler Sales">Broiler Sales</SelectItem>
                    <SelectItem value="By-products">By-products</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="status" render={({ field }) => (
              <FormItem><FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger data-testid="select-income-status"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="Paid">Paid</SelectItem>
                    <SelectItem value="Pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createIncome.isPending} data-testid="button-submit-income">
              {createIncome.isPending ? "Saving…" : "Save Income"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function FinancialPage() {
  const { data: sales = [] } = useSales();
  const { data: feedPurchases = [] } = useFeedPurchases();
  const { data: expenses = [] } = useExpenses();
  const { data: incomes = [] } = useIncomes();
  const deleteExpense = useDeleteExpense();
  const deleteIncome = useDeleteIncome();

  // ── Build unified transaction list ────────────────────────────────────────
  const transactions: TxRow[] = [
    ...sales.map((s) => ({
      id: `sale-${s.id}`,
      date: s.date,
      kind: "sale" as const,
      label: `${s.type === "eggs" ? "Egg Sale" : "Bird Sale"}${s.buyer ? ` — ${s.buyer}` : ""}`,
      detail: `${s.quantity.toLocaleString()} units @ FRW ${Number(s.pricePerUnit).toLocaleString()}`,
      amount: Number(s.totalAmount),
    })),
    ...feedPurchases.map((fp) => ({
      id: `feed-${fp.id}`,
      date: fp.date,
      kind: "feed" as const,
      label: `Feed Purchase${fp.supplier ? ` — ${fp.supplier}` : ""}`,
      detail: `${fp.feedName || "Feed"} · ${Number(fp.quantity).toLocaleString()} kg`,
      amount: Number(fp.totalCost),
    })),
    ...expenses.map((e) => ({
      id: `exp-${e.id}`,
      date: e.date,
      kind: "expense" as const,
      label: e.category.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      detail: e.notes || "—",
      amount: Number(e.amount),
    })),
    ...incomes.map((i) => ({
      id: `inc-${i.id}`,
      date: i.date,
      kind: "income" as const,
      label: `${i.source}${i.status === "Pending" ? " (Pending)" : ""}`,
      detail: i.category,
      amount: Number(i.amount),
    })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  // ── Totals ────────────────────────────────────────────────────────────────
  const totalRevenue =
    sales.reduce((s, r) => s + Number(r.totalAmount), 0) +
    incomes.filter((i) => i.status === "Paid").reduce((s, r) => s + Number(r.amount), 0);

  const totalExpenses =
    feedPurchases.reduce((s, r) => s + Number(r.totalCost), 0) +
    expenses.reduce((s, r) => s + Number(r.amount), 0);

  const netProfit = totalRevenue - totalExpenses;
  const margin = totalRevenue > 0 ? Math.round((netProfit / totalRevenue) * 100) : 0;

  // ── Filter helpers ────────────────────────────────────────────────────────
  const incomeRows = transactions.filter((t) => t.kind === "sale" || t.kind === "income");
  const expenseRows = transactions.filter((t) => t.kind === "feed" || t.kind === "expense");

  function TxTable({ rows, showDelete }: { rows: TxRow[]; showDelete?: boolean }) {
    if (rows.length === 0) {
      return (
        <div className="text-center py-12 text-muted-foreground">
          <ReceiptText className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No transactions yet</p>
        </div>
      );
    }
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Detail</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            {showDelete && <TableHead className="w-10" />}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((tx) => {
            const meta = kindMeta(tx.kind);
            const isIncome = tx.kind === "sale" || tx.kind === "income";
            return (
              <TableRow key={tx.id} data-testid={`row-transaction-${tx.id}`}>
                <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                  {format(parseLocalDate(tx.date), "MMM d, yyyy")}
                </TableCell>
                <TableCell>
                  <Badge className={`${meta.color} font-medium text-xs border-0`}>
                    {meta.label}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{tx.label}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{tx.detail}</TableCell>
                <TableCell className={`text-right font-bold ${isIncome ? "text-emerald-600" : "text-rose-600"}`}>
                  {meta.sign}FRW {fmt(tx.amount)}
                </TableCell>
                {showDelete && (
                  <TableCell>
                    {(tx.kind === "expense" || tx.kind === "income") && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 opacity-50 hover:opacity-100"
                        data-testid={`button-delete-${tx.id}`}
                        onClick={() => {
                          if (tx.kind === "expense") deleteExpense.mutate(Number(tx.id.replace("exp-", "")));
                          if (tx.kind === "income") deleteIncome.mutate(Number(tx.id.replace("inc-", "")));
                        }}
                      >
                        ×
                      </Button>
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold">Financial Overview</h1>
          <p className="text-muted-foreground text-sm mt-1">
            All figures update automatically from your sales, purchases &amp; expenses.
          </p>
        </div>
        <div className="flex gap-2">
          <AddExpenseDialog />
          <AddIncomeDialog />
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={totalRevenue} icon={TrendingUp} color="text-emerald-600" positive={true}
          sub={`${sales.length} sale(s) + ${incomes.filter(i => i.status === "Paid").length} other income(s)`} />
        <StatCard title="Total Expenses" value={totalExpenses} icon={TrendingDown} color="text-rose-600" positive={false}
          sub={`${feedPurchases.length} feed + ${expenses.length} other expense(s)`} />
        <StatCard title="Net Profit" value={Math.abs(netProfit)} icon={Wallet}
          color={netProfit >= 0 ? "text-blue-700" : "text-rose-600"}
          sub={netProfit >= 0 ? "Surplus" : "Deficit"}
          positive={netProfit >= 0 ? true : false} />
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Profit Margin</p>
                <p className={`text-2xl font-bold ${margin >= 0 ? "text-blue-700" : "text-rose-600"}`}>{margin}%</p>
                <p className="text-xs text-muted-foreground">of total revenue</p>
              </div>
              <div className="p-2 rounded-lg bg-blue-50">
                <Percent className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction tabs */}
      <Tabs defaultValue="all">
        <TabsList className="mb-2">
          <TabsTrigger value="all" data-testid="tab-all">All Transactions</TabsTrigger>
          <TabsTrigger value="income" data-testid="tab-income">Income</TabsTrigger>
          <TabsTrigger value="expenses" data-testid="tab-expenses">Expenses</TabsTrigger>
        </TabsList>

        {/* All */}
        <TabsContent value="all">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-0 pt-4 px-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">All Transactions</CardTitle>
                <span className="text-xs text-muted-foreground">{transactions.length} records · sorted newest first</span>
              </div>
            </CardHeader>
            <CardContent className="pt-2 px-0">
              <TxTable rows={transactions} showDelete />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Income */}
        <TabsContent value="income">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-0 pt-4 px-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Income Breakdown</CardTitle>
                <span className="text-sm font-bold text-emerald-600">+FRW {fmt(totalRevenue)}</span>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                Sales are populated automatically when you record them. Add other income separately.
              </p>
            </CardHeader>
            <CardContent className="pt-2 px-0">
              <TxTable rows={incomeRows} showDelete />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expenses */}
        <TabsContent value="expenses">
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-0 pt-4 px-6">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Expense Breakdown</CardTitle>
                <span className="text-sm font-bold text-rose-600">-FRW {fmt(totalExpenses)}</span>
              </div>
              <p className="text-xs text-muted-foreground pt-1">
                Feed purchases appear here automatically. Add other operational expenses separately.
              </p>
            </CardHeader>
            <CardContent className="pt-2 px-0">
              <TxTable rows={expenseRows} showDelete />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
