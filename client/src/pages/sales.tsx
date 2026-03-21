import { useState, useEffect, useRef } from "react";
import { useSales, useCreateSale, useUpdateSale, useDeleteSale, useFlocks } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSaleSchema } from "@shared/schema";
import { Plus, Edit2, Trash2, Download, Printer } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type { Sale } from "@shared/schema";
import * as XLSX from "xlsx";

const PRODUCT_TYPES = [
  { value: "eggs", label: "Eggs" },
  { value: "chicken", label: "Chicken" },
  { value: "manure", label: "Manure" },
];

const TYPE_COLORS: Record<string, string> = {
  eggs: "bg-yellow-100 text-yellow-800",
  chicken: "bg-orange-100 text-orange-800",
  manure: "bg-green-100 text-green-800",
};

const formSchema = insertSaleSchema.extend({
  flockId: z.coerce.number().nullable(),
  quantity: z.coerce.number().min(1),
  pricePerUnit: z.coerce.string(),
  totalAmount: z.coerce.string(),
});
type FormValues = z.infer<typeof formSchema>;

function todayLocal() {
  return format(new Date(), "yyyy-MM-dd");
}

function parseLocalDate(dateStr: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export default function SalesPage() {
  const { data: sales } = useSales();
  const { data: flocks } = useFlocks();
  const createSale = useCreateSale();
  const updateSale = useUpdateSale();
  const deleteSale = useDeleteSale();
  const { toast } = useToast();
  const printRef = useRef<HTMLDivElement>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Sale | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: todayLocal(),
      flockId: null,
      quantity: 0,
      pricePerUnit: "0",
      totalAmount: "0",
      buyer: "",
      type: "eggs",
    },
  });

  const qty = form.watch("quantity");
  const price = form.watch("pricePerUnit");

  useEffect(() => {
    form.setValue("totalAmount", (Number(qty) * Number(price)).toFixed(2));
  }, [qty, price, form]);

  const openAdd = () => {
    setEditingRecord(null);
    form.reset({
      date: todayLocal(),
      flockId: null,
      quantity: 0,
      pricePerUnit: "0",
      totalAmount: "0",
      buyer: "",
      type: "eggs",
    });
    setDialogOpen(true);
  };

  const openEdit = (record: Sale) => {
    setEditingRecord(record);
    form.reset({
      date: record.date,
      flockId: record.flockId ?? null,
      quantity: record.quantity,
      pricePerUnit: record.pricePerUnit,
      totalAmount: record.totalAmount,
      buyer: record.buyer ?? "",
      type: record.type,
    });
    setDialogOpen(true);
  };

  const onSubmit = (data: FormValues) => {
    if (editingRecord) {
      updateSale.mutate(
        { id: editingRecord.id, data },
        {
          onSuccess: () => {
            setDialogOpen(false);
            toast({ title: "Sale updated" });
          },
          onError: () => toast({ title: "Failed to update sale", variant: "destructive" }),
        }
      );
    } else {
      createSale.mutate(data as any, {
        onSuccess: () => {
          setDialogOpen(false);
          form.reset();
          toast({ title: "Sale recorded" });
        },
        onError: () => toast({ title: "Failed to record sale", variant: "destructive" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this sale record?")) {
      deleteSale.mutate(id, {
        onSuccess: () => toast({ title: "Sale deleted" }),
        onError: () => toast({ title: "Failed to delete sale", variant: "destructive" }),
      });
    }
  };

  const exportToExcel = () => {
    if (!sales?.length) return;
    const rows = sales.map((s) => ({
      Date: format(parseLocalDate(s.date), "MMM d, yyyy"),
      Product: PRODUCT_TYPES.find((t) => t.value === s.type)?.label ?? s.type,
      Flock: flocks?.find((f) => f.id === s.flockId)?.name ?? "-",
      Buyer: s.buyer ?? "-",
      Quantity: s.quantity,
      "Price/Unit (FRW)": parseFloat(s.pricePerUnit).toLocaleString(),
      "Total Amount (FRW)": parseFloat(s.totalAmount).toLocaleString(),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sales");
    const totalRow = [["", "", "", "TOTAL", "", "", sales.reduce((s, r) => s + parseFloat(r.totalAmount), 0).toLocaleString()]];
    XLSX.utils.sheet_add_aoa(ws, totalRow, { origin: -1 });
    XLSX.writeFile(wb, `sales-${format(new Date(), "yyyy-MM-dd")}.xlsx`);
    toast({ title: "Exported to Excel" });
  };

  const handlePrint = () => {
    window.print();
  };

  const totalRevenue = sales?.reduce((s, r) => s + parseFloat(r.totalAmount), 0) ?? 0;
  const totalQty = sales?.reduce((s, r) => s + r.quantity, 0) ?? 0;
  const totalRecords = sales?.length ?? 0;

  return (
    <>
      {/* Print styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #sales-print-area, #sales-print-area * { visibility: visible; }
          #sales-print-area { position: absolute; inset: 0; padding: 24px; }
          .no-print { display: none !important; }
        }
      `}</style>

      <div className="space-y-8">
        <div className="flex justify-between items-center no-print">
          <div>
            <h1 className="text-3xl font-display font-bold">Sales</h1>
            <p className="text-muted-foreground">Track revenue from eggs and other farm products.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint} data-testid="button-print">
              <Printer className="w-4 h-4 mr-2" /> Print
            </Button>
            <Button variant="outline" onClick={exportToExcel} data-testid="button-export-excel">
              <Download className="w-4 h-4 mr-2" /> Export Excel
            </Button>
            <Button onClick={openAdd} data-testid="button-record-sale">
              <Plus className="w-4 h-4 mr-2" /> Record Sale
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4 no-print">
          <Card>
            <CardContent className="pt-5">
              <p className="text-sm text-muted-foreground">Total Revenue</p>
              <p className="text-2xl font-bold text-green-600" data-testid="text-total-revenue">
                FRW {totalRevenue.toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-sm text-muted-foreground">Total Records</p>
              <p className="text-2xl font-bold" data-testid="text-total-records">{totalRecords}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-sm text-muted-foreground">Total Quantity Sold</p>
              <p className="text-2xl font-bold" data-testid="text-total-qty">{totalQty.toLocaleString()}</p>
            </CardContent>
          </Card>
        </div>

        {/* Sales Table (printable area) */}
        <div id="sales-print-area">
          <div className="mb-4 hidden print:block">
            <h1 className="text-2xl font-bold">Sales Report</h1>
            <p className="text-sm text-muted-foreground">Printed: {format(new Date(), "MMM d, yyyy")}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sales Record</CardTitle>
            </CardHeader>
            <CardContent>
              {!sales?.length ? (
                <p className="text-center py-8 text-muted-foreground">No sales recorded yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Flock</TableHead>
                      <TableHead>Buyer</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Price/Unit</TableHead>
                      <TableHead className="text-right">Total (FRW)</TableHead>
                      <TableHead className="text-right no-print">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sales.map((s) => (
                      <TableRow key={s.id} data-testid={`row-sale-${s.id}`}>
                        <TableCell>{format(parseLocalDate(s.date), "MMM d, yyyy")}</TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[s.type] ?? "bg-gray-100 text-gray-800"}`}>
                            {PRODUCT_TYPES.find((t) => t.value === s.type)?.label ?? s.type}
                          </span>
                        </TableCell>
                        <TableCell>{flocks?.find((f) => f.id === s.flockId)?.name ?? "-"}</TableCell>
                        <TableCell>{s.buyer ?? "-"}</TableCell>
                        <TableCell className="text-right font-medium">{s.quantity.toLocaleString()}</TableCell>
                        <TableCell className="text-right">{parseFloat(s.pricePerUnit).toLocaleString()}</TableCell>
                        <TableCell className="text-right font-bold text-green-600">
                          {parseFloat(s.totalAmount).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right no-print">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => openEdit(s)}
                              data-testid={`button-edit-sale-${s.id}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-destructive"
                              onClick={() => handleDelete(s.id)}
                              data-testid={`button-delete-sale-${s.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {/* Totals row */}
                    <TableRow className="font-bold border-t-2">
                      <TableCell colSpan={4} className="text-right">TOTAL</TableCell>
                      <TableCell className="text-right">{totalQty.toLocaleString()}</TableCell>
                      <TableCell />
                      <TableCell className="text-right text-green-600">
                        FRW {totalRevenue.toLocaleString()}
                      </TableCell>
                      <TableCell className="no-print" />
                    </TableRow>
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Add / Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) setEditingRecord(null); }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingRecord ? "Edit Sale Record" : "New Sale Record"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="date" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl><Input type="date" {...field} data-testid="input-sale-date" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="type" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? "eggs"}>
                      <FormControl>
                        <SelectTrigger data-testid="select-sale-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PRODUCT_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="flockId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Flock (optional)</FormLabel>
                    <Select
                      onValueChange={(v) => field.onChange(v === "none" ? null : Number(v))}
                      value={field.value != null ? String(field.value) : "none"}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-sale-flock">
                          <SelectValue placeholder="No specific flock" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">— No specific flock —</SelectItem>
                        {flocks?.map((f) => (
                          <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="quantity" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity</FormLabel>
                      <FormControl><Input type="number" {...field} data-testid="input-sale-qty" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="pricePerUnit" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price / Unit (FRW)</FormLabel>
                      <FormControl><Input type="number" step="0.01" {...field} data-testid="input-sale-price" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="totalAmount" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Amount (FRW) — auto-calculated</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} readOnly className="bg-muted" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="buyer" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Buyer</FormLabel>
                    <FormControl>
                      <Input placeholder="Customer name" {...field} value={field.value ?? ""} data-testid="input-sale-buyer" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                  <Button
                    type="submit"
                    disabled={createSale.isPending || updateSale.isPending}
                    data-testid="button-submit-sale"
                  >
                    {createSale.isPending || updateSale.isPending ? "Saving…" : editingRecord ? "Update" : "Save"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}
