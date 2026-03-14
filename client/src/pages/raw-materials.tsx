import { useState, useEffect } from "react";
import {
  useRawMaterials, useCreateRawMaterial, useUpdateRawMaterial, useDeleteRawMaterial,
  useRawMaterialPurchases, useCreateRawMaterialPurchase, useDeleteRawMaterialPurchase,
  useRawMaterialUsage, useCreateRawMaterialUsage, useDeleteRawMaterialUsage,
} from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRawMaterialSchema, insertRawMaterialPurchaseSchema, insertRawMaterialUsageSchema, type RawMaterial } from "@shared/schema";
import { z } from "zod";
import { Plus, Edit2, Trash2, Package, ShoppingCart, FlaskConical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

const UNIT_OPTIONS = ["kg", "liter", "bag", "piece", "box", "ton", "gram", "ml"];

// ── Material form schema ───────────────────────────────────────────────────────
const materialFormSchema = insertRawMaterialSchema.extend({
  currentStock: z.coerce.string(),
});
type MaterialFormValues = z.infer<typeof materialFormSchema>;

// ── Purchase form schema ───────────────────────────────────────────────────────
const purchaseFormSchema = insertRawMaterialPurchaseSchema.extend({
  rawMaterialId: z.coerce.number().min(1, "Select a material"),
  quantity: z.coerce.string(),
  unitPrice: z.coerce.string(),
  totalCost: z.coerce.string(),
  date: z.string(),
});
type PurchaseFormValues = z.infer<typeof purchaseFormSchema>;

// ── Usage form schema ─────────────────────────────────────────────────────────
const usageFormSchema = insertRawMaterialUsageSchema.extend({
  rawMaterialId: z.coerce.number().min(1, "Select a material"),
  quantityUsed: z.coerce.string(),
  date: z.string(),
});
type UsageFormValues = z.infer<typeof usageFormSchema>;

export default function RawMaterialsPage() {
  const { data: materials, isLoading: loadingMaterials } = useRawMaterials();
  const { data: purchases, isLoading: loadingPurchases } = useRawMaterialPurchases();
  const createMaterial = useCreateRawMaterial();
  const updateMaterial = useUpdateRawMaterial();
  const deleteMaterial = useDeleteRawMaterial();
  const createPurchase = useCreateRawMaterialPurchase();
  const deletePurchase = useDeleteRawMaterialPurchase();
  const { data: usageRecords, isLoading: loadingUsage } = useRawMaterialUsage();
  const createUsage = useCreateRawMaterialUsage();
  const deleteUsage = useDeleteRawMaterialUsage();
  const { toast } = useToast();

  const [materialDialogOpen, setMaterialDialogOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<RawMaterial | null>(null);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [usageDialogOpen, setUsageDialogOpen] = useState(false);

  // ── Material form ────────────────────────────────────────────────────────────
  const materialForm = useForm<MaterialFormValues>({
    resolver: zodResolver(materialFormSchema),
    defaultValues: { materialName: "", unit: "kg", currentStock: "0" },
  });

  const openAddMaterial = () => {
    setEditingMaterial(null);
    materialForm.reset({ materialName: "", unit: "kg", currentStock: "0" });
    setMaterialDialogOpen(true);
  };

  const openEditMaterial = (m: RawMaterial) => {
    setEditingMaterial(m);
    materialForm.reset({ materialName: m.materialName, unit: m.unit, currentStock: m.currentStock });
    setMaterialDialogOpen(true);
  };

  const onMaterialSubmit = (data: MaterialFormValues) => {
    if (editingMaterial) {
      updateMaterial.mutate({ id: editingMaterial.id, data }, {
        onSuccess: () => {
          setMaterialDialogOpen(false);
          setEditingMaterial(null);
          toast({ title: "Raw material updated" });
        },
      });
    } else {
      createMaterial.mutate(data, {
        onSuccess: () => {
          setMaterialDialogOpen(false);
          toast({ title: "Raw material added" });
        },
      });
    }
  };

  const handleDeleteMaterial = (id: number) => {
    if (confirm("Delete this raw material? This will also remove its purchase history.")) {
      deleteMaterial.mutate(id, {
        onSuccess: () => toast({ title: "Raw material deleted" }),
      });
    }
  };

  // ── Purchase form ────────────────────────────────────────────────────────────
  const purchaseForm = useForm<PurchaseFormValues>({
    resolver: zodResolver(purchaseFormSchema),
    defaultValues: {
      rawMaterialId: 0,
      materialName: "",
      quantity: "",
      unitPrice: "",
      totalCost: "",
      supplier: "",
      date: new Date().toISOString().split("T")[0],
    },
  });

  const watchedQty = purchaseForm.watch("quantity");
  const watchedPrice = purchaseForm.watch("unitPrice");
  const watchedMaterialId = purchaseForm.watch("rawMaterialId");

  useEffect(() => {
    const q = parseFloat(watchedQty) || 0;
    const p = parseFloat(watchedPrice) || 0;
    purchaseForm.setValue("totalCost", (q * p).toFixed(2));
  }, [watchedQty, watchedPrice, purchaseForm]);

  useEffect(() => {
    if (watchedMaterialId && materials) {
      const mat = materials.find((m) => m.id === Number(watchedMaterialId));
      if (mat) purchaseForm.setValue("materialName", mat.materialName);
    }
  }, [watchedMaterialId, materials, purchaseForm]);

  const openAddPurchase = () => {
    purchaseForm.reset({
      rawMaterialId: 0,
      materialName: "",
      quantity: "",
      unitPrice: "",
      totalCost: "",
      supplier: "",
      date: new Date().toISOString().split("T")[0],
    });
    setPurchaseDialogOpen(true);
  };

  const onPurchaseSubmit = (data: PurchaseFormValues) => {
    createPurchase.mutate(data, {
      onSuccess: () => {
        setPurchaseDialogOpen(false);
        purchaseForm.reset();
        toast({ title: "Purchase recorded — stock updated" });
      },
      onError: () => toast({ title: "Failed to record purchase", variant: "destructive" }),
    });
  };

  const handleDeletePurchase = (id: number) => {
    if (confirm("Delete this purchase record?")) {
      deletePurchase.mutate(id, {
        onSuccess: () => toast({ title: "Purchase deleted" }),
      });
    }
  };

  // ── Usage form ───────────────────────────────────────────────────────────────
  const usageForm = useForm<UsageFormValues>({
    resolver: zodResolver(usageFormSchema),
    defaultValues: {
      rawMaterialId: 0,
      materialName: "",
      quantityUsed: "",
      productionBatch: "",
      date: new Date().toISOString().split("T")[0],
    },
  });

  const watchedUsageMaterialId = usageForm.watch("rawMaterialId");

  useEffect(() => {
    if (watchedUsageMaterialId && materials) {
      const mat = materials.find((m) => m.id === Number(watchedUsageMaterialId));
      if (mat) usageForm.setValue("materialName", mat.materialName);
    }
  }, [watchedUsageMaterialId, materials, usageForm]);

  const openAddUsage = () => {
    usageForm.reset({
      rawMaterialId: 0,
      materialName: "",
      quantityUsed: "",
      productionBatch: "",
      date: new Date().toISOString().split("T")[0],
    });
    setUsageDialogOpen(true);
  };

  const onUsageSubmit = (data: UsageFormValues) => {
    createUsage.mutate(data, {
      onSuccess: () => {
        setUsageDialogOpen(false);
        usageForm.reset();
        toast({ title: "Usage recorded — stock decreased" });
      },
      onError: () => toast({ title: "Failed to record usage", variant: "destructive" }),
    });
  };

  const handleDeleteUsage = (id: number) => {
    if (confirm("Delete this usage record?")) {
      deleteUsage.mutate(id, {
        onSuccess: () => toast({ title: "Usage record deleted" }),
      });
    }
  };

  // ── Stats ────────────────────────────────────────────────────────────────────
  const totalMaterials = materials?.length ?? 0;
  const totalPurchases = purchases?.length ?? 0;
  const totalSpend = purchases?.reduce((s, p) => s + parseFloat(p.totalCost), 0) ?? 0;
  const totalUsed = usageRecords?.reduce((s, u) => s + parseFloat(u.quantityUsed), 0) ?? 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Raw Materials</h1>
        <p className="text-muted-foreground">Manage raw material inventory and purchase entries.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10"><Package className="w-6 h-6 text-primary" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Total Materials</p>
              <p className="text-2xl font-bold" data-testid="text-total-materials">{totalMaterials}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <div className="p-3 rounded-xl bg-blue-500/10"><ShoppingCart className="w-6 h-6 text-blue-600" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Total Purchases</p>
              <p className="text-2xl font-bold" data-testid="text-total-purchases">{totalPurchases}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <div className="p-3 rounded-xl bg-green-500/10"><Package className="w-6 h-6 text-green-600" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Total Spend</p>
              <p className="text-2xl font-bold" data-testid="text-total-spend">FRW {totalSpend.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 flex items-center gap-3">
            <div className="p-3 rounded-xl bg-orange-500/10"><FlaskConical className="w-6 h-6 text-orange-600" /></div>
            <div>
              <p className="text-sm text-muted-foreground">Total Quantity Used</p>
              <p className="text-2xl font-bold" data-testid="text-total-used">{totalUsed.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="inventory">
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="purchases">Purchase History</TabsTrigger>
          <TabsTrigger value="usage">Production Usage</TabsTrigger>
        </TabsList>

        {/* ── Inventory Tab ── */}
        <TabsContent value="inventory" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Materials Inventory</CardTitle>
              <Button onClick={openAddMaterial} data-testid="button-add-material">
                <Plus className="w-4 h-4 mr-2" /> Add Material
              </Button>
            </CardHeader>
            <CardContent>
              {loadingMaterials ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : !materials || materials.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No raw materials added yet.</p>
                  <Button variant="outline" className="mt-4" onClick={openAddMaterial}>Add your first material</Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Material Name</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead className="text-right">Current Stock</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {materials.map((m, idx) => (
                      <TableRow key={m.id} data-testid={`row-material-${m.id}`}>
                        <TableCell className="text-muted-foreground">{idx + 1}</TableCell>
                        <TableCell className="font-medium" data-testid={`text-material-name-${m.id}`}>{m.materialName}</TableCell>
                        <TableCell data-testid={`text-material-unit-${m.id}`}>{m.unit}</TableCell>
                        <TableCell className="text-right font-bold" data-testid={`text-material-stock-${m.id}`}>
                          {parseFloat(m.currentStock).toLocaleString()} {m.unit}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditMaterial(m)} data-testid={`button-edit-material-${m.id}`}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeleteMaterial(m.id)} data-testid={`button-delete-material-${m.id}`}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Purchases Tab ── */}
        <TabsContent value="purchases" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Purchase History</CardTitle>
              <Button onClick={openAddPurchase} data-testid="button-record-purchase">
                <Plus className="w-4 h-4 mr-2" /> Record Purchase
              </Button>
            </CardHeader>
            <CardContent>
              {loadingPurchases ? (
                <div className="text-center py-8 text-muted-foreground">Loading...</div>
              ) : !purchases || purchases.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>No purchase entries yet.</p>
                  <Button variant="outline" className="mt-4" onClick={openAddPurchase}>Record first purchase</Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Unit Price</TableHead>
                      <TableHead className="text-right">Total Cost</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchases.map((p) => (
                      <TableRow key={p.id} data-testid={`row-purchase-${p.id}`}>
                        <TableCell>{format(new Date(p.date), "MMM d, yyyy")}</TableCell>
                        <TableCell className="font-medium">{p.materialName}</TableCell>
                        <TableCell>{p.supplier || "-"}</TableCell>
                        <TableCell className="text-right">{parseFloat(p.quantity).toLocaleString()}</TableCell>
                        <TableCell className="text-right">FRW {parseFloat(p.unitPrice).toLocaleString()}</TableCell>
                        <TableCell className="text-right font-bold">FRW {parseFloat(p.totalCost).toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeletePurchase(p.id)} data-testid={`button-delete-purchase-${p.id}`}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Production Usage Tab ── */}
        <TabsContent value="usage" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Production Usage (Sorties)</CardTitle>
              <Button onClick={openAddUsage} data-testid="button-add-usage">
                <Plus className="w-4 h-4 mr-2" /> Record Usage
              </Button>
            </CardHeader>
            <CardContent>
              {loadingUsage ? (
                <p className="text-center py-8 text-muted-foreground">Loading…</p>
              ) : !usageRecords?.length ? (
                <p className="text-center py-8 text-muted-foreground">No usage records yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Material</TableHead>
                      <TableHead>Production Batch</TableHead>
                      <TableHead className="text-right">Qty Used</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {usageRecords.map((u) => (
                      <TableRow key={u.id} data-testid={`row-usage-${u.id}`}>
                        <TableCell>{format(new Date(u.date), "MMM d, yyyy")}</TableCell>
                        <TableCell className="font-medium">{u.materialName}</TableCell>
                        <TableCell>{u.productionBatch || "-"}</TableCell>
                        <TableCell className="text-right">{parseFloat(u.quantityUsed).toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeleteUsage(u.id)} data-testid={`button-delete-usage-${u.id}`}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Record Usage Dialog ── */}
      <Dialog open={usageDialogOpen} onOpenChange={(open) => {
        setUsageDialogOpen(open);
        if (!open) usageForm.reset();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Production Usage</DialogTitle>
          </DialogHeader>
          <Form {...usageForm}>
            <form onSubmit={usageForm.handleSubmit(onUsageSubmit)} className="space-y-4">
              <FormField control={usageForm.control} name="rawMaterialId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Material</FormLabel>
                  <FormControl>
                    <select {...field} className="w-full border rounded-md px-3 py-2 text-sm bg-background" data-testid="select-usage-material">
                      <option value={0}>Select material…</option>
                      {materials?.map((m) => (
                        <option key={m.id} value={m.id}>{m.materialName} (stock: {parseFloat(m.currentStock).toLocaleString()} {m.unit})</option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={usageForm.control} name="quantityUsed" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity Used</FormLabel>
                    <FormControl><Input type="number" step="0.01" placeholder="0" {...field} data-testid="input-usage-quantity" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={usageForm.control} name="date" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl><Input type="date" {...field} data-testid="input-usage-date" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={usageForm.control} name="productionBatch" render={({ field }) => (
                <FormItem>
                  <FormLabel>Production Batch (optional)</FormLabel>
                  <FormControl><Input placeholder="e.g. Batch-2024-01" {...field} value={field.value ?? ""} data-testid="input-usage-batch" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setUsageDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createUsage.isPending} data-testid="button-submit-usage">
                  {createUsage.isPending ? "Saving…" : "Record Usage"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* ── Add/Edit Material Dialog ── */}
      <Dialog open={materialDialogOpen} onOpenChange={(open) => {
        setMaterialDialogOpen(open);
        if (!open) { setEditingMaterial(null); materialForm.reset(); }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingMaterial ? "Edit Raw Material" : "Add Raw Material"}</DialogTitle>
          </DialogHeader>
          <Form {...materialForm}>
            <form onSubmit={materialForm.handleSubmit(onMaterialSubmit)} className="space-y-4">
              <FormField control={materialForm.control} name="materialName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Material Name</FormLabel>
                  <FormControl><Input placeholder="e.g. Corn, Soybean Meal" {...field} data-testid="input-material-name" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={materialForm.control} name="unit" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-material-unit"><SelectValue placeholder="Select unit" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {UNIT_OPTIONS.map((u) => <SelectItem key={u} value={u}>{u}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={materialForm.control} name="currentStock" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Stock</FormLabel>
                    <FormControl><Input type="number" step="0.01" min="0" {...field} data-testid="input-material-stock" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <Button type="submit" className="w-full" disabled={createMaterial.isPending || updateMaterial.isPending} data-testid="button-submit-material">
                {editingMaterial ? "Update Material" : "Add Material"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* ── Record Purchase Dialog ── */}
      <Dialog open={purchaseDialogOpen} onOpenChange={(open) => {
        setPurchaseDialogOpen(open);
        if (!open) purchaseForm.reset();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Purchase</DialogTitle>
          </DialogHeader>
          <Form {...purchaseForm}>
            <form onSubmit={purchaseForm.handleSubmit(onPurchaseSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={purchaseForm.control} name="rawMaterialId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material</FormLabel>
                    <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value ? String(field.value) : ""}>
                      <FormControl>
                        <SelectTrigger data-testid="select-purchase-material"><SelectValue placeholder="Select material" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {materials?.map((m) => <SelectItem key={m.id} value={String(m.id)}>{m.materialName}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={purchaseForm.control} name="date" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl><Input type="date" {...field} data-testid="input-purchase-date" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={purchaseForm.control} name="supplier" render={({ field }) => (
                <FormItem>
                  <FormLabel>Supplier</FormLabel>
                  <FormControl><Input placeholder="Supplier name" {...field} value={field.value || ""} data-testid="input-purchase-supplier" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <div className="grid grid-cols-3 gap-4">
                <FormField control={purchaseForm.control} name="quantity" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl><Input type="number" step="0.01" min="0" placeholder="0" {...field} data-testid="input-purchase-quantity" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={purchaseForm.control} name="unitPrice" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit Price</FormLabel>
                    <FormControl><Input type="number" step="0.01" min="0" placeholder="0" {...field} data-testid="input-purchase-unit-price" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={purchaseForm.control} name="totalCost" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Cost</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} readOnly data-testid="input-purchase-total" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <Button type="submit" className="w-full" disabled={createPurchase.isPending} data-testid="button-submit-purchase">
                {createPurchase.isPending ? "Recording…" : "Record Purchase"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
