import { useIncomes, useExpenses, useCreateIncome, useUpdateIncome, useDeleteIncome, useDashboardStats } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertIncomeSchema } from "@shared/schema";
import { Plus, Wallet, TrendingUp, TrendingDown, DollarSign, Receipt, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { parseLocalDate, todayLocal } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

function SummaryCard({ title, value, icon: Icon, className }: any) {
  return (
    <Card className={className}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium opacity-80">{title}</p>
            <p className="text-2xl font-bold mt-1">FRW {value?.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-white/20 rounded-lg">
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function FinancialPage() {
  const { data: incomes } = useIncomes();
  const { data: expenses } = useExpenses();
  const createIncome = useCreateIncome();
  const updateIncome = useUpdateIncome();
  const deleteIncome = useDeleteIncome();
  const { toast } = useToast();

  const incomeForm = useForm({
    resolver: zodResolver(insertIncomeSchema.extend({
      amount: z.coerce.string(),
    })),
    defaultValues: {
      source: "",
      amount: "0",
      date: todayLocal(),
      description: "",
      category: "Egg Sales",
      status: "Paid",
    }
  });

  const totalIncome = incomes?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
  
  // Filter expenses for financial view categories
  const financialExpenses = expenses?.filter(e => 
    ["feed", "labor", "medicine", "utility", "chicks_purchase"].includes(e.category)
  ) || [];
  
  const totalExpenses = financialExpenses.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
  const netProfit = totalIncome - totalExpenses;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold">Financial Management</h1>
        <p className="text-muted-foreground">Track income, operational expenses, and profitability.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard 
          title="Total Income" 
          value={totalIncome} 
          icon={TrendingUp} 
          className="bg-emerald-600 text-white border-none shadow-md"
        />
        <SummaryCard 
          title="Total Expenses" 
          value={totalExpenses} 
          icon={TrendingDown} 
          className="bg-rose-600 text-white border-none shadow-md"
        />
        <SummaryCard 
          title="Net Profit" 
          value={netProfit} 
          icon={Wallet} 
          className="bg-blue-600 text-white border-none shadow-md"
        />
      </div>

      <Tabs defaultValue="income" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="income">Income Management</TabsTrigger>
          <TabsTrigger value="expenses">Expense Management</TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="space-y-4 pt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Income Records</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button className="bg-emerald-600 hover:bg-emerald-700">
                  <Plus className="w-4 h-4 mr-2" /> Add Income Source
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Add Income Source</DialogTitle></DialogHeader>
                <Form {...incomeForm}>
                  <form onSubmit={incomeForm.handleSubmit((d) => createIncome.mutate(d as any, { 
                    onSuccess: () => {
                      toast({title: "Income added successfully"});
                      incomeForm.reset();
                    }
                  }))} className="space-y-4">
                    <FormField control={incomeForm.control} name="source" render={({field}) => (
                      <FormItem><FormLabel>Source Name</FormLabel><FormControl><Input placeholder="e.g. Local Market" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={incomeForm.control} name="amount" render={({field}) => (
                        <FormItem><FormLabel>Amount (FRW)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={incomeForm.control} name="date" render={({field}) => (
                        <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                    <FormField control={incomeForm.control} name="category" render={({field}) => (
                      <FormItem><FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="Egg Sales">Egg Sales</SelectItem>
                            <SelectItem value="Broiler Sales">Broiler Sales</SelectItem>
                            <SelectItem value="By-products">By-products</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      <FormMessage /></FormItem>
                    )} />
                    <FormField control={incomeForm.control} name="status" render={({field}) => (
                      <FormItem><FormLabel>Payment Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="Paid">Paid</SelectItem>
                            <SelectItem value="Pending">Pending</SelectItem>
                          </SelectContent>
                        </Select>
                      <FormMessage /></FormItem>
                    )} />
                    <FormField control={incomeForm.control} name="description" render={({field}) => (
                      <FormItem><FormLabel>Description</FormLabel><FormControl><Input placeholder="Details..." {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={createIncome.isPending}>Save Income</Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomes?.map((i) => (
                    <TableRow key={i.id}>
                      <TableCell>{format(parseLocalDate(i.date), 'MMM d, yyyy')}</TableCell>
                      <TableCell className="font-medium">{i.source}</TableCell>
                      <TableCell>{i.category}</TableCell>
                      <TableCell>
                        <Badge variant={i.status === "Paid" ? "default" : "secondary"} className={i.status === "Paid" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""}>
                          {i.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-bold text-emerald-600">FRW {Number(i.amount).toLocaleString()}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" onClick={() => deleteIncome.mutate(i.id)} disabled={deleteIncome.isPending}>
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!incomes || incomes.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No income records found.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4 pt-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Financial Expense View</h2>
            <div className="text-sm text-muted-foreground italic">Showing only core financial categories</div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Notes</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {financialExpenses.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell>{format(parseLocalDate(e.date), 'MMM d, yyyy')}</TableCell>
                      <TableCell className="capitalize">{e.category.replace('_', ' ')}</TableCell>
                      <TableCell>{e.notes || "-"}</TableCell>
                      <TableCell className="text-right font-bold text-rose-600">-FRW {Number(e.amount).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                  {financialExpenses.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No core expense records found.</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
