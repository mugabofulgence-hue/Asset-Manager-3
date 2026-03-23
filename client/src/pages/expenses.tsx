import { useState } from "react";
import { useExpenses, useCreateExpense, useUpdateExpense, useDeleteExpense } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertExpenseSchema } from "@shared/schema";
import { Plus, Edit2, Trash2, Download, Printer } from "lucide-react";
import { format } from "date-fns";
import { parseLocalDate, todayLocal } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type { Expense } from "@shared/schema";
import * as XLSX from "xlsx";

const CATEGORIES = [
  { value: "feed", label: "Feed" },
  { value: "chicks_purchase", label: "Chicks/Pullets Purchase" },
  { value: "labor", label: "Labor" },
  { value: "medicine", label: "Medicine" },
  { value: "utility", label: "Utility" },
  { value: "other", label: "Other" },
];

const CATEGORY_COLORS: Record<string, string> = {
  feed: "bg-amber-100 text-amber-800",
  chicks_purchase: "bg-yellow-100 text-yellow-800",
  labor: "bg-blue-100 text-blue-800",
  medicine: "bg-green-100 text-green-800",
  utility: "bg-purple-100 text-purple-800",
  other: "bg-gray-100 text-gray-800",
};

const formSchema = insertExpenseSchema.extend({
  amount: z.coerce.string(),
  date: z.string(),
  category: z.string(),
});
type FormValues = z.infer<typeof formSchema>;

export default function ExpensesPage() {
  const { data: expenses } = useExpenses();
  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Expense | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: todayLocal(),
      category: "feed",
      amount: "0",
      notes: "",
    },
  });

  const openAdd = () => {
    setEditingRecord(null);
    form.reset({
      date: todayLocal(),
      category: "feed",
      amount: "0",
      notes: "",
    });
    setDialogOpen(true);
  };

  const openEdit = (record: Expense) => {
    setEditingRecord(record);
    form.reset({
      date: record.date,
      category: record.category,
      amount: record.amount,
      notes: record.notes ?? "",
    });
    setDialogOpen(true);
  };

  const onSubmit = (data: FormValues) => {
    if (editingRecord) {
      updateExpense.mutate(
        { id: editingRecord.id, data },
        {
          onSuccess: () => {
            setDialogOpen(false);
            toast({ title: "Expense updated" });
          },
          onError: () => toast({ title: "Failed to update expense", variant: "destructive" }),
        }
      );
    } else {
      createExpense.mutate(data as any, {
        onSuccess: () => {
          setDialogOpen(false);
          form.reset();
          toast({ title: "Expense recorded" });
        },
        onError: () => toast({ title: "Failed to record expense", variant: "destructive" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this expense record?")) {
      deleteExpense.mutate(id, {
        onSuccess: () => toast({ title: "Expense deleted" }),
        onError: () => toast({ title: "Failed to delete expense", variant: "destructive" }),
      });
    }
  };

  const handlePrint = () => window.print();

  const exportToExcel = () => {
    if (!expenses?.length) return;
    const rows = expenses.map((e) => ({
      Date: format(parseLocalDate(e.date), "MMM d, yyyy"),
      Category: CATEGORIES.find((c) => c.value === e.category)?.label ?? e.category,
      Notes: e.notes ?? "",
      "Amount (FRW)": parseFloat(e.amount).toLocaleString(),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Expenses");
    XLSX.writeFile(wb, `expenses-${format(new Date(), "yyyy-MM-dd")}.xlsx`);
    toast({ title: "Exported to Excel" });
  };

  const totalAmount = expenses?.reduce((s, e) => s + parseFloat(e.amount), 0) ?? 0;
  const byCategory = CATEGORIES.map((c) => ({
    ...c,
    total: expenses?.filter((e) => e.category === c.value).reduce((s, e) => s + parseFloat(e.amount), 0) ?? 0,
  })).filter((c) => c.total > 0);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-3xl font-display font-bold">Expenses</h1>
          <p className="text-muted-foreground">Manage farm expenditures and overheads.</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" onClick={handlePrint} data-testid="button-print-expenses">
            <Printer className="w-4 h-4 mr-2" /> Print
          </Button>
          <Button variant="outline" onClick={exportToExcel} data-testid="button-export-excel">
            <Download className="w-4 h-4 mr-2" /> Export Excel
          </Button>
          <Button onClick={openAdd} data-testid="button-log-expense">
            <Plus className="w-4 h-4 mr-2" /> Log Expense
          </Button>
        </div>
      </div>

      {/* Print-only header */}
      <div className="hidden print:block mb-6">
        <h2 className="text-2xl font-bold">Expense Report</h2>
        <p className="text-sm text-gray-600">Printed on: {format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
        <p className="text-sm text-gray-600">Total Expenses: FRW {totalAmount.toLocaleString()}</p>
        <hr className="my-3" />
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        <Card className="lg:col-span-1">
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Total Expenses</p>
            <p className="text-2xl font-bold text-destructive" data-testid="text-total-expenses">
              FRW {totalAmount.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        {byCategory.slice(0, 3).map((c) => (
          <Card key={c.value}>
            <CardContent className="pt-5">
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <p className="text-2xl font-bold" data-testid={`text-cat-${c.value}`}>
                FRW {c.total.toLocaleString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Expense Log Table */}
      <Card>
        <CardHeader>
          <CardTitle>Expense Log</CardTitle>
        </CardHeader>
        <CardContent>
          {!expenses?.length ? (
            <p className="text-center py-8 text-muted-foreground">No expenses recorded yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Amount (FRW)</TableHead>
                  <TableHead className="text-right print:hidden">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((e) => (
                  <TableRow key={e.id} data-testid={`row-expense-${e.id}`}>
                    <TableCell>{format(parseLocalDate(e.date), "MMM d, yyyy")}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_COLORS[e.category] ?? CATEGORY_COLORS.other}`}>
                        {CATEGORIES.find((c) => c.value === e.category)?.label ?? e.category}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{e.notes || "-"}</TableCell>
                    <TableCell className="text-right font-bold text-destructive">
                      {parseFloat(e.amount).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right print:hidden">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(e)}
                          data-testid={`button-edit-expense-${e.id}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => handleDelete(e.id)}
                          data-testid={`button-delete-expense-${e.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <tfoot>
                <tr className="border-t-2 border-border bg-muted/40">
                  <td colSpan={3} className="px-4 py-3 text-sm font-bold text-right">TOTAL</td>
                  <td className="px-4 py-3 text-right font-bold text-destructive text-base">
                    FRW {totalAmount.toLocaleString()}
                  </td>
                  <td className="print:hidden" />
                </tr>
              </tfoot>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setEditingRecord(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRecord ? "Edit Expense" : "Record New Expense"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl><Input type="date" {...field} data-testid="input-expense-date" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="category" render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-expense-category">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="amount" render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (FRW)</FormLabel>
                  <FormControl><Input type="number" step="0.01" {...field} data-testid="input-expense-amount" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Input placeholder="Details..." {...field} value={field.value ?? ""} data-testid="input-expense-notes" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button
                  type="submit"
                  disabled={createExpense.isPending || updateExpense.isPending}
                  data-testid="button-submit-expense"
                >
                  {createExpense.isPending || updateExpense.isPending ? "Saving…" : editingRecord ? "Update" : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
