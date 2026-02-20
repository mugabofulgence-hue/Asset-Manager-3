import { useEggProduction, useCreateEggProduction, useFlocks } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEggProductionSchema } from "@shared/schema";
import { Plus, Egg } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export default function EggsPage() {
  const { data: production } = useEggProduction();
  const { data: flocks } = useFlocks();
  const createProduction = useCreateEggProduction();
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertEggProductionSchema.extend({
      flockId: z.coerce.number(),
      quantity: z.coerce.number(),
      damaged: z.coerce.number().default(0),
    })),
    defaultValues: {
      flockId: 0,
      date: new Date().toISOString().split('T')[0],
      quantity: 0,
      damaged: 0,
    }
  });

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Egg Production</h1>
          <p className="text-muted-foreground">Monitor daily egg collection across flocks.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Log Production</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Record Egg Production</DialogTitle></DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((d) => createProduction.mutate(d as any, { onSuccess: () => toast({title: "Production recorded"}) }))} className="space-y-4">
                <FormField control={form.control} name="date" render={({field}) => (
                  <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="flockId" render={({field}) => (
                  <FormItem><FormLabel>Flock</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value?.toString()}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select flock" /></SelectTrigger></FormControl>
                      <SelectContent>{flocks?.map(f => <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>)}</SelectContent>
                    </Select>
                  <FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="quantity" render={({field}) => (
                    <FormItem><FormLabel>Total Eggs</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="damaged" render={({field}) => (
                    <FormItem><FormLabel>Damaged</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <Button type="submit" className="w-full" disabled={createProduction.isPending}>Save</Button>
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
                <TableHead>Flock</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Damaged</TableHead>
                <TableHead className="text-right">Net Good</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {production?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{format(new Date(p.date), 'MMM d, yyyy')}</TableCell>
                  <TableCell>{flocks?.find(f => f.id === p.flockId)?.name}</TableCell>
                  <TableCell className="text-right font-medium">{p.quantity}</TableCell>
                  <TableCell className="text-right text-destructive">{p.damaged}</TableCell>
                  <TableCell className="text-right font-bold text-primary">{p.quantity - (p.damaged || 0)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}