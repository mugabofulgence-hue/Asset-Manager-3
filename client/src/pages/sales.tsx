import { useSales, useCreateSale, useFlocks } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSaleSchema } from "@shared/schema";
import { Plus, BadgeDollarSign } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";
import { z } from "zod";

export default function SalesPage() {
  const { data: sales } = useSales();
  const { data: flocks } = useFlocks();
  const createSale = useCreateSale();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertSaleSchema.extend({
      flockId: z.coerce.number().nullable(),
      quantity: z.coerce.number(),
      pricePerUnit: z.coerce.string(),
      totalAmount: z.coerce.string(),
    })),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      flockId: null,
      quantity: 0,
      pricePerUnit: "0",
      totalAmount: "0",
      buyer: "",
      type: "eggs",
    }
  });

  const qty = form.watch("quantity");
  const price = form.watch("pricePerUnit");

  useEffect(() => {
    form.setValue("totalAmount", (Number(qty) * Number(price)).toFixed(2));
  }, [qty, price, form]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Sales</h1>
          <p className="text-muted-foreground">Track revenue from eggs and other farm products.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Record Sale</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>New Sale Record</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((d) => createSale.mutate(d as any, { onSuccess: () => toast({title: "Sale recorded"}) }))} className="space-y-4">
                <FormField control={form.control} name="date" render={({field}) => (
                  <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="type" render={({field}) => (
                  <FormItem><FormLabel>Product Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || "eggs"}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="eggs">Eggs</SelectItem>
                        <SelectItem value="chicken">Chicken</SelectItem>
                        <SelectItem value="manure">Manure</SelectItem>
                      </SelectContent>
                    </Select>
                  <FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="quantity" render={({field}) => (
                    <FormItem><FormLabel>Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="pricePerUnit" render={({field}) => (
                    <FormItem><FormLabel>Price/Unit</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="totalAmount" render={({field}) => (
                  <FormItem><FormLabel>Total Amount</FormLabel><FormControl><Input type="number" step="0.01" {...field} readOnly /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="buyer" render={({field}) => (
                  <FormItem><FormLabel>Buyer</FormLabel><FormControl><Input placeholder="Customer name" {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createSale.isPending}>Save</Button>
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
                <TableHead>Product</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales?.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{format(new Date(s.date), 'MMM d, yyyy')}</TableCell>
                  <TableCell className="capitalize">{s.type}</TableCell>
                  <TableCell>{s.buyer || "-"}</TableCell>
                  <TableCell className="text-right">{s.quantity}</TableCell>
                  <TableCell className="text-right font-bold text-green-600">FRW {s.totalAmount}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}