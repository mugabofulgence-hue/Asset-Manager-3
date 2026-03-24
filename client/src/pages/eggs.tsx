import { useState } from "react";
import { useEggProduction, useCreateEggProduction, useUpdateEggProduction, useDeleteEggProduction, useFlocks } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEggProductionSchema } from "@shared/schema";
import { Plus, Edit2, Trash2, Download, Printer } from "lucide-react";
import { format } from "date-fns";
import { parseLocalDate, todayLocal } from "@/lib/date-utils";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type { EggProduction } from "@shared/schema";
import * as XLSX from "xlsx";

const formSchema = insertEggProductionSchema.extend({
  flockId: z.coerce.number().min(1, "Select a flock"),
  quantity: z.coerce.number().min(0),
  damaged: z.coerce.number().min(0).default(0),
});
type FormValues = z.infer<typeof formSchema>;

export default function EggsPage() {
  const { data: production } = useEggProduction();
  const { data: flocks } = useFlocks();
  const createProduction = useCreateEggProduction();
  const updateProduction = useUpdateEggProduction();
  const deleteProduction = useDeleteEggProduction();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<EggProduction | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      flockId: 0,
      date: todayLocal(),
      quantity: 0,
      damaged: 0,
    },
  });

  const openAdd = () => {
    setEditingRecord(null);
    form.reset({
      flockId: 0,
      date: todayLocal(),
      quantity: 0,
      damaged: 0,
    });
    setDialogOpen(true);
  };

  const openEdit = (record: EggProduction) => {
    setEditingRecord(record);
    form.reset({
      flockId: record.flockId,
      date: record.date,
      quantity: record.quantity,
      damaged: record.damaged ?? 0,
    });
    setDialogOpen(true);
  };

  const onSubmit = (data: FormValues) => {
    if (editingRecord) {
      updateProduction.mutate(
        { id: editingRecord.id, data },
        {
          onSuccess: () => {
            setDialogOpen(false);
            toast({ title: "Record updated" });
          },
          onError: () => toast({ title: "Failed to update record", variant: "destructive" }),
        }
      );
    } else {
      createProduction.mutate(data as any, {
        onSuccess: () => {
          setDialogOpen(false);
          form.reset();
          toast({ title: "Production recorded" });
        },
        onError: () => toast({ title: "Failed to log production", variant: "destructive" }),
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this production record?")) {
      deleteProduction.mutate(id, {
        onSuccess: () => toast({ title: "Record deleted" }),
        onError: () => toast({ title: "Failed to delete record", variant: "destructive" }),
      });
    }
  };

  const handlePrint = () => window.print();

  const exportToExcel = () => {
    if (!production?.length) return;
    const rows = production.map((p) => ({
      Date: format(parseLocalDate(p.date), "MMM d, yyyy"),
      Flock: flocks?.find((f) => f.id === p.flockId)?.name ?? p.flockId,
      "Total Eggs": p.quantity,
      Damaged: p.damaged ?? 0,
      "Net Good": p.quantity - (p.damaged ?? 0),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Egg Production");
    XLSX.writeFile(wb, `egg-production-${format(new Date(), "yyyy-MM-dd")}.xlsx`);
    toast({ title: "Exported to Excel" });
  };

  const totalEggs = production?.reduce((s, p) => s + p.quantity, 0) ?? 0;
  const totalDamaged = production?.reduce((s, p) => s + (p.damaged ?? 0), 0) ?? 0;
  const totalNet = totalEggs - totalDamaged;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h1 className="text-3xl font-display font-bold">Egg Production</h1>
          <p className="text-muted-foreground">Monitor daily egg collection across flocks.</p>
        </div>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" onClick={handlePrint} data-testid="button-print-eggs">
            <Printer className="w-4 h-4 mr-2" /> Print
          </Button>
          <Button variant="outline" onClick={exportToExcel} data-testid="button-export-excel">
            <Download className="w-4 h-4 mr-2" /> Export Excel
          </Button>
          <Button onClick={openAdd} data-testid="button-log-production">
            <Plus className="w-4 h-4 mr-2" /> Log Production
          </Button>
        </div>
      </div>

      {/* Print-only header */}
      <div className="hidden print:block mb-6">
        <h2 className="text-2xl font-bold">Egg Production Report</h2>
        <p className="text-sm text-gray-600">Printed on: {format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
        <div className="flex gap-8 mt-1">
          <p className="text-sm text-gray-600">Total Eggs: <strong>{totalEggs.toLocaleString()}</strong></p>
          <p className="text-sm text-gray-600">Damaged: <strong>{totalDamaged.toLocaleString()}</strong></p>
          <p className="text-sm text-gray-600">Net Good: <strong>{totalNet.toLocaleString()}</strong></p>
        </div>
        <hr className="my-3" />
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-4 print:hidden">
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Total Eggs</p>
            <p className="text-2xl font-bold" data-testid="text-total-eggs">{totalEggs.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Damaged</p>
            <p className="text-2xl font-bold text-destructive" data-testid="text-total-damaged">{totalDamaged.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-sm text-muted-foreground">Net Good Eggs</p>
            <p className="text-2xl font-bold text-primary" data-testid="text-total-net">{totalNet.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Production Log</CardTitle>
        </CardHeader>
        <CardContent>
          {!production?.length ? (
            <p className="text-center py-8 text-muted-foreground">No production records yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Flock</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="text-right">Damaged</TableHead>
                  <TableHead className="text-right">Net Good</TableHead>
                  <TableHead className="text-right print:hidden">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {production.map((p) => (
                  <TableRow key={p.id} data-testid={`row-egg-${p.id}`}>
                    <TableCell>{format(parseLocalDate(p.date), "MMM d, yyyy")}</TableCell>
                    <TableCell>{flocks?.find((f) => f.id === p.flockId)?.name ?? "-"}</TableCell>
                    <TableCell className="text-right font-medium">{p.quantity}</TableCell>
                    <TableCell className="text-right text-destructive">{p.damaged ?? 0}</TableCell>
                    <TableCell className="text-right font-bold text-primary">{p.quantity - (p.damaged ?? 0)}</TableCell>
                    <TableCell className="text-right print:hidden">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => openEdit(p)}
                          data-testid={`button-edit-egg-${p.id}`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => handleDelete(p.id)}
                          data-testid={`button-delete-egg-${p.id}`}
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
                  <td colSpan={2} className="px-4 py-3 text-sm font-bold text-right">TOTAL</td>
                  <td className="px-4 py-3 text-right font-bold text-base">{totalEggs.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-bold text-destructive text-base">{totalDamaged.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-bold text-primary text-base">{totalNet.toLocaleString()}</td>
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
            <DialogTitle>{editingRecord ? "Edit Production Record" : "Record Egg Production"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl><Input type="date" {...field} data-testid="input-egg-date" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="flockId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Flock</FormLabel>
                  <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString()}>
                    <FormControl>
                      <SelectTrigger data-testid="select-egg-flock">
                        <SelectValue placeholder="Select flock" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {flocks?.map((f) => (
                        <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="quantity" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Eggs</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-egg-quantity" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="damaged" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Damaged</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-egg-damaged" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button
                  type="submit"
                  disabled={createProduction.isPending || updateProduction.isPending}
                  data-testid="button-submit-egg"
                >
                  {createProduction.isPending || updateProduction.isPending ? "Saving…" : editingRecord ? "Update" : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
