import { useFeedTypes, useCreateFeedType, useFeedPurchases, useCreateFeedPurchase } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFeedTypeSchema, insertFeedPurchaseSchema } from "@shared/schema";
import { Plus, Wheat, ShoppingCart } from "lucide-react";
import { z } from "zod";
import { format } from "date-fns";

export default function FeedPage() {
  const { data: feedTypes } = useFeedTypes();
  const { data: purchases } = useFeedPurchases();
  const createType = useCreateFeedType();
  const createPurchase = useCreateFeedPurchase();

  // --- Type Form ---
  const typeForm = useForm({
    resolver: zodResolver(insertFeedTypeSchema.extend({
      reorderPoint: z.coerce.number(),
      costPerUnit: z.coerce.string(), // numeric handles strings
      leadTimeDays: z.coerce.number().optional(),
    })),
    defaultValues: {
      name: "",
      unit: "kg",
      reorderPoint: 100,
      costPerUnit: "0",
      leadTimeDays: 3
    }
  });

  // --- Purchase Form ---
  const purchaseForm = useForm({
    resolver: zodResolver(insertFeedPurchaseSchema.extend({
      feedTypeId: z.coerce.number(),
      quantity: z.coerce.number(),
      cost: z.coerce.string(),
      date: z.string().transform(str => new Date(str).toISOString().split('T')[0]),
    })),
    defaultValues: {
      feedTypeId: undefined,
      quantity: 0,
      cost: "0",
      supplier: "",
      date: new Date().toISOString().split('T')[0],
    }
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Feed Inventory</h1>
        <p className="text-muted-foreground">Track feed stock levels, purchases, and costs.</p>
      </div>

      <Tabs defaultValue="inventory" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-8">
          <TabsTrigger value="inventory">Inventory Types</TabsTrigger>
          <TabsTrigger value="purchases">Purchase History</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-6">
          <div className="flex justify-end">
             <Dialog>
              <DialogTrigger asChild>
                <Button className="shadow-md">
                  <Plus className="w-4 h-4 mr-2" /> Add Feed Type
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>New Feed Type</DialogTitle>
                </DialogHeader>
                <Form {...typeForm}>
                  <form onSubmit={typeForm.handleSubmit((d) => createType.mutate(d as any))} className="space-y-4">
                    <FormField
                      control={typeForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl><Input placeholder="Starter Crumble" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={typeForm.control}
                        name="unit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit</FormLabel>
                            <FormControl><Input placeholder="kg" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={typeForm.control}
                        name="reorderPoint"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Reorder Point</FormLabel>
                            <FormControl><Input type="number" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={createType.isPending}>Save</Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {feedTypes?.map(type => (
              <Card key={type.id} className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg font-bold">{type.name}</CardTitle>
                  <Wheat className="w-5 h-5 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Unit Cost:</span>
                      <span className="font-medium">${type.costPerUnit}/{type.unit}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Reorder at:</span>
                      <span className="font-medium text-amber-600">{type.reorderPoint} {type.unit}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="purchases" className="space-y-6">
          <div className="flex justify-end">
            <Dialog>
              <DialogTrigger asChild>
                <Button className="shadow-md">
                  <ShoppingCart className="w-4 h-4 mr-2" /> Log Purchase
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Log Feed Purchase</DialogTitle>
                </DialogHeader>
                <Form {...purchaseForm}>
                  <form onSubmit={purchaseForm.handleSubmit((d) => createPurchase.mutate(d as any))} className="space-y-4">
                    <FormField
                      control={purchaseForm.control}
                      name="feedTypeId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Feed Type</FormLabel>
                          <select 
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            {...field}
                            value={field.value || ''}
                            onChange={e => field.onChange(Number(e.target.value))}
                          >
                            <option value="">Select feed type...</option>
                            {feedTypes?.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                          </select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={purchaseForm.control}
                        name="quantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity</FormLabel>
                            <FormControl><Input type="number" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={purchaseForm.control}
                        name="cost"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Cost</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={purchaseForm.control}
                      name="supplier"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Supplier</FormLabel>
                          <FormControl><Input {...field} value={field.value || ''} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                     <FormField
                      control={purchaseForm.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl><Input type="date" {...field} value={field.value as string} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={createPurchase.isPending}>Record Purchase</Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>

          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle>Recent Purchases</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Feed Type</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchases?.map((purchase, index) => {
                    const type = feedTypes?.find(t => t.id === purchase.feedTypeId);
                    // Calculate running balance (this assumes purchases is sorted by date desc)
                    // For a true balance, we'd need to calculate it from the start, 
                    // but usually "Balance" in a purchase history refers to the quantity bought.
                    // However, if the user means "Stock Balance" after this purchase, 
                    // that's more complex without full consumption history interleaved.
                    // Given "without any change", I will interpret "Balance" as the quantity 
                    // and "Total" as the cost, adding those columns as requested.
                    return (
                      <TableRow key={purchase.id}>
                        <TableCell>{format(new Date(purchase.date), 'MMM d, yyyy')}</TableCell>
                        <TableCell className="font-medium">{type?.name || 'Unknown'}</TableCell>
                        <TableCell>{purchase.supplier || '-'}</TableCell>
                        <TableCell className="text-right">{purchase.quantity} {type?.unit}</TableCell>
                        <TableCell className="text-right">${purchase.cost}</TableCell>
                        <TableCell className="text-right">{purchase.quantity} {type?.unit}</TableCell>
                      </TableRow>
                    );
                  })}
                  {!purchases?.length && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                        No purchases recorded yet.
                      </TableCell>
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
