import { useFeedTypes, useCreateFeedType, useUpdateFeedType, useDeleteFeedType, useFeedPurchases, useCreateFeedPurchase, useUpdateFeedPurchase, useDeleteFeedPurchase, useApproveFeedPurchase, useFeedStockSummary, useFeedConsumption, useCreateFeedConsumption, useDeleteFeedConsumption, useFlocks } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFeedTypeSchema, insertFeedPurchaseSchema, insertFeedConsumptionSchema, type FeedPurchase } from "@shared/schema";
import { Plus, Wheat, ShoppingCart, Edit2, Trash2, CheckCircle, XCircle, Printer, FileSpreadsheet } from "lucide-react";
import * as XLSX from "xlsx";
import { z } from "zod";
import { format } from "date-fns";
import { parseLocalDate, todayLocal } from "@/lib/date-utils";
import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function FeedPage() {
  const { data: feedTypes } = useFeedTypes();
  const { data: purchases } = useFeedPurchases();
  const { data: stockSummary } = useFeedStockSummary();
  const { data: consumption } = useFeedConsumption();
  const { data: flocks } = useFlocks();
  const createType = useCreateFeedType();
  const updateType = useUpdateFeedType();
  const deleteType = useDeleteFeedType();
  const createPurchase = useCreateFeedPurchase();
  const updatePurchase = useUpdateFeedPurchase();
  const deletePurchase = useDeleteFeedPurchase();
  const approvePurchase = useApproveFeedPurchase();
  const createConsumption = useCreateFeedConsumption();
  const deleteConsumption = useDeleteFeedConsumption();
  const { user } = useAuth();
  const { toast } = useToast();
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<FeedPurchase | null>(null);
  const [feedOutDialogOpen, setFeedOutDialogOpen] = useState(false);
  const [typeDialogOpen, setTypeDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState<any | null>(null);

  // --- Type Form ---
  const typeFormSchema = insertFeedTypeSchema.extend({
    reorderPoint: z.coerce.number(),
    minimumStockLevel: z.coerce.number(),
    costPerUnit: z.coerce.string(),
    leadTimeDays: z.coerce.number().optional(),
  });

  const typeForm = useForm({
    resolver: zodResolver(typeFormSchema),
    defaultValues: {
      name: "",
      unit: "kg",
      reorderPoint: 100,
      minimumStockLevel: 50,
      costPerUnit: "0",
      leadTimeDays: 3,
      category: "Layer",
    }
  });

  const openEditType = (type: any) => {
    setEditingType(type);
    typeForm.reset({
      name: type.name,
      unit: type.unit,
      reorderPoint: type.reorderPoint,
      minimumStockLevel: type.minimumStockLevel,
      costPerUnit: type.costPerUnit,
      leadTimeDays: type.leadTimeDays ?? 3,
      category: type.category,
    });
    setTypeDialogOpen(true);
  };

  const openAddType = () => {
    setEditingType(null);
    typeForm.reset({ name: "", unit: "kg", reorderPoint: 100, minimumStockLevel: 50, costPerUnit: "0", leadTimeDays: 3, category: "Layer" });
    setTypeDialogOpen(true);
  };

  const onTypeSubmit = (data: any) => {
    if (editingType) {
      updateType.mutate({ id: editingType.id, data }, {
        onSuccess: () => {
          setTypeDialogOpen(false);
          setEditingType(null);
          toast({ title: "Feed type updated" });
        },
        onError: () => toast({ title: "Failed to update feed type", variant: "destructive" }),
      });
    } else {
      createType.mutate(data as any, {
        onSuccess: () => {
          setTypeDialogOpen(false);
          typeForm.reset();
          toast({ title: "Feed type added" });
        },
        onError: () => toast({ title: "Failed to add feed type", variant: "destructive" }),
      });
    }
  };

  const handleDeleteType = (id: number) => {
    if (confirm("Delete this feed type? This cannot be undone.")) {
      deleteType.mutate(id, {
        onSuccess: () => toast({ title: "Feed type deleted" }),
        onError: () => toast({ title: "Failed to delete feed type", variant: "destructive" }),
      });
    }
  };

  // --- Purchase Form ---
  const purchaseFormSchema = insertFeedPurchaseSchema.extend({
    feedTypeId: z.coerce.number(),
    feedType: z.string().min(1, "Required"),
    quantity: z.coerce.string(),
    unitPrice: z.coerce.string(),
    totalCost: z.coerce.string(),
    date: z.string(),
    expiryDate: z.preprocess((arg) => {
      if (typeof arg === "string" && arg === "") return null;
      return arg;
    }, z.string().nullable().or(z.date().nullable())),
  });

  const purchaseForm = useForm<z.infer<typeof purchaseFormSchema>>({
    resolver: zodResolver(purchaseFormSchema),
    defaultValues: {
      feedTypeId: 0,
      feedName: "",
      feedType: "",
      quantity: "0",
      unitPrice: "0",
      totalCost: "0",
      supplier: "",
      date: todayLocal(),
      batchNo: "",
      expiryDate: null,
      storageLocation: "",
    }
  });

  const quantity = purchaseForm.watch("quantity");
  const unitPrice = purchaseForm.watch("unitPrice");

  useEffect(() => {
    const q = parseFloat(quantity) || 0;
    const u = parseFloat(unitPrice) || 0;
    purchaseForm.setValue("totalCost", (q * u).toFixed(2));
  }, [quantity, unitPrice, purchaseForm]);

  const onPurchaseSubmit = (data: any) => {
    if (editingPurchase) {
      updatePurchase.mutate({ id: editingPurchase.id, data }, {
        onSuccess: () => {
          setPurchaseDialogOpen(false);
          setEditingPurchase(null);
          purchaseForm.reset();
          toast({ title: "Purchase updated" });
        }
      });
    } else {
      createPurchase.mutate(data, {
        onSuccess: () => {
          setPurchaseDialogOpen(false);
          purchaseForm.reset();
          toast({ title: "Purchase recorded" });
        }
      });
    }
  };

  const handleEditPurchase = (purchase: FeedPurchase) => {
    setEditingPurchase(purchase);
    purchaseForm.reset({
      feedTypeId: purchase.feedTypeId,
      feedName: purchase.feedName || "",
      feedType: purchase.feedType || "",
      quantity: purchase.quantity,
      unitPrice: purchase.unitPrice,
      totalCost: purchase.totalCost,
      supplier: purchase.supplier || "",
      date: purchase.date ? purchase.date : todayLocal(),
      batchNo: purchase.batchNo || "",
      expiryDate: purchase.expiryDate ? new Date(purchase.expiryDate).toISOString().split('T')[0] : null,
      storageLocation: purchase.storageLocation || "",
    });
    setPurchaseDialogOpen(true);
  };

  const handleDeletePurchase = (id: number) => {
    if (confirm("Delete this purchase?")) {
      deletePurchase.mutate(id, {
        onSuccess: () => toast({ title: "Purchase deleted" })
      });
    }
  };

  const handleApprovePurchase = (id: number, status: string) => {
    approvePurchase.mutate({ id, status }, {
      onSuccess: () => toast({ title: `Purchase ${status}` })
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (!purchases || !feedTypes) return;

    const data = purchases.map((p) => {
      const type = feedTypes.find((t) => t.id === p.feedTypeId);
      return {
        Date: format(parseLocalDate(p.date), "MMM d, yyyy"),
        "Feed Type": type?.name || "Unknown",
        "Feed Name": p.feedName || "-",
        Supplier: p.supplier || "-",
        Quantity: `${p.quantity} ${type?.unit || ""}`,
        "Unit Price": `FRW ${p.unitPrice}`,
        "Total Cost": `FRW ${p.totalCost}`,
        Status: p.status,
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    
    // Add totals row
    const totalCost = purchases.reduce((sum, p) => sum + parseFloat(p.totalCost), 0);
    XLSX.utils.sheet_add_aoa(worksheet, [["", "", "", "", "", "TOTAL:", `FRW ${totalCost.toFixed(2)}`]], { origin: -1 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Stock Report");

    // Auto-adjust column width
    const maxWidths = data.reduce((acc: any, row: any) => {
      Object.keys(row).forEach((key, i) => {
        const value = String(row[key]);
        acc[i] = Math.max(acc[i] || 0, value.length, key.length);
      });
      return acc;
    }, []);
    worksheet["!cols"] = maxWidths.map((w: number) => ({ w: w + 2 }));

    const dateStr = format(new Date(), "yyyy_MM_dd");
    XLSX.writeFile(workbook, `Stock_Report_${dateStr}.xlsx`);
  };

  // --- Feed Out Form ---
  const feedOutForm = useForm({
    resolver: zodResolver(insertFeedConsumptionSchema.extend({
      flockId: z.coerce.number().min(1, "Select a flock"),
      feedTypeId: z.coerce.number().min(1, "Select a feed type"),
      quantity: z.coerce.number().min(1, "Must be at least 1"),
    })),
    defaultValues: {
      flockId: 0,
      feedTypeId: 0,
      quantity: 0,
      date: todayLocal(),
    },
  });

  const onFeedOutSubmit = (data: any) => {
    createConsumption.mutate(data, {
      onSuccess: () => {
        setFeedOutDialogOpen(false);
        feedOutForm.reset();
        toast({ title: "Feed out recorded — stock updated" });
      },
      onError: () => toast({ title: "Failed to record feed out", variant: "destructive" }),
    });
  };

  const handleDeleteConsumption = (id: number) => {
    if (confirm("Delete this feed out record?")) {
      deleteConsumption.mutate(id, {
        onSuccess: () => toast({ title: "Feed out record deleted" }),
      });
    }
  };

  const isAdminOrManager = user?.role === 'admin' || user?.role === 'manager';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold">Feed Inventory</h1>
        <p className="text-muted-foreground">Track feed stock levels, purchases, and costs.</p>
      </div>

      <Tabs defaultValue="inventory" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-[560px] mb-8">
          <TabsTrigger value="inventory">Inventory Types</TabsTrigger>
          <TabsTrigger value="purchases">Purchase History</TabsTrigger>
          <TabsTrigger value="feedout">Feed Out</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-6">
          <div className="flex justify-end">
            <Button className="shadow-md" onClick={openAddType} data-testid="button-add-feed-type">
              <Plus className="w-4 h-4 mr-2" /> Add Feed Type
            </Button>
          </div>

          {/* Add / Edit Feed Type Dialog */}
          <Dialog open={typeDialogOpen} onOpenChange={(open) => { setTypeDialogOpen(open); if (!open) setEditingType(null); }}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingType ? "Edit Feed Type" : "New Feed Type"}</DialogTitle>
              </DialogHeader>
              <Form {...typeForm}>
                <form onSubmit={typeForm.handleSubmit(onTypeSubmit)} className="space-y-4">
                  <FormField
                    control={typeForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl><Input placeholder="Starter Crumble" {...field} data-testid="input-feedtype-name" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={typeForm.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-feedtype-category">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Starter">Starter</SelectItem>
                            <SelectItem value="Grower">Grower</SelectItem>
                            <SelectItem value="Layer">Layer</SelectItem>
                            <SelectItem value="Ingredient">Ingredient</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={typeForm.control}
                      name="unit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit</FormLabel>
                          <FormControl><Input placeholder="kg" {...field} data-testid="input-feedtype-unit" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={typeForm.control}
                      name="minimumStockLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Min Stock Level</FormLabel>
                          <FormControl><Input type="number" {...field} data-testid="input-feedtype-minstockLevel" /></FormControl>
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
                          <FormControl><Input type="number" {...field} data-testid="input-feedtype-reorderPoint" /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <Button type="button" variant="outline" onClick={() => setTypeDialogOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={createType.isPending || updateType.isPending} data-testid="button-submit-feedtype">
                      {createType.isPending || updateType.isPending ? "Saving…" : editingType ? "Update" : "Save"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {/* Summary row */}
          {stockSummary && (
            <div className="grid grid-cols-3 gap-4 mb-2">
              <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Products</p>
                  <p className="text-2xl font-bold mt-1">{stockSummary.length}</p>
                </CardContent>
              </Card>
              <Card className="bg-amber-50 dark:bg-amber-950/30 border-amber-200">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Low Stock Items</p>
                  <p className="text-2xl font-bold mt-1 text-amber-600">{stockSummary.filter((s: any) => s.isLowStock).length}</p>
                </CardContent>
              </Card>
              <Card className="bg-red-50 dark:bg-red-950/30 border-red-200">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Critical Stock</p>
                  <p className="text-2xl font-bold mt-1 text-red-600">{stockSummary.filter((s: any) => s.isCriticalStock).length}</p>
                </CardContent>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(stockSummary ?? feedTypes)?.map((type: any) => {
              const balance = type.stockBalance ?? 0;
              const isCritical = type.isCriticalStock;
              const isLow = type.isLowStock;
              const borderColor = isCritical ? "border-l-red-500" : isLow ? "border-l-amber-500" : "border-l-primary";
              return (
                <Card key={type.id} className={`border-l-4 ${borderColor} shadow-sm hover:shadow-md transition-shadow`} data-testid={`card-feedtype-${type.id}`}>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div className="space-y-1">
                      <CardTitle className="text-lg font-bold">{type.name}</CardTitle>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">{type.category}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {isCritical && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 uppercase">Critical</span>
                      )}
                      {!isCritical && isLow && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 uppercase">Low Stock</span>
                      )}
                      {!isLow && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 uppercase">OK</span>
                      )}
                      <Wheat className="w-5 h-5 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Stock Balance:</span>
                        <span className={`font-bold ${isCritical ? "text-red-600" : isLow ? "text-amber-600" : "text-green-600"}`}>
                          {balance} {type.unit}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Min Level:</span>
                        <span className="font-medium text-red-500">{type.minimumStockLevel ?? 50} {type.unit}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Reorder at:</span>
                        <span className="font-medium text-amber-600">{type.reorderPoint} {type.unit}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Unit Cost:</span>
                        <span className="font-medium">FRW {type.costPerUnit}/{type.unit}</span>
                      </div>
                    </div>
                    <div className="flex justify-end gap-1 mt-3 pt-3 border-t">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => openEditType(type)}
                        data-testid={`button-edit-feedtype-${type.id}`}
                      >
                        <Edit2 className="w-3 h-3 mr-1" /> Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-destructive hover:text-destructive"
                        onClick={() => handleDeleteType(type.id)}
                        data-testid={`button-delete-feedtype-${type.id}`}
                      >
                        <Trash2 className="w-3 h-3 mr-1" /> Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="purchases" className="space-y-6">
          <div className="flex justify-end gap-2 print:hidden">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-2" /> Print Report
            </Button>
            <Button variant="outline" onClick={handleExportExcel}>
              <FileSpreadsheet className="w-4 h-4 mr-2" /> Export to Excel
            </Button>
            <Dialog open={purchaseDialogOpen} onOpenChange={(open) => {
              setPurchaseDialogOpen(open);
              if (!open) {
                setEditingPurchase(null);
                purchaseForm.reset();
              }
            }}>
              <DialogTrigger asChild>
                <Button className="shadow-md">
                  <Plus className="w-4 h-4 mr-2" /> Log Purchase
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingPurchase ? "Edit Feed Purchase" : "Log Feed Purchase"}</DialogTitle>
                </DialogHeader>
                <Form {...purchaseForm}>
                  <form onSubmit={purchaseForm.handleSubmit(onPurchaseSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={purchaseForm.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Entry Date</FormLabel>
                            <FormControl><Input type="date" {...field} value={field.value as string} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={purchaseForm.control}
                        name="supplier"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Supplier</FormLabel>
                            <FormControl><Input placeholder="Supplier name" {...field} value={field.value || ''} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={purchaseForm.control}
                        name="feedTypeId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Feed Product</FormLabel>
                            <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value ? String(field.value) : ""}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select feed product" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {feedTypes?.map((ft) => (
                                  <SelectItem key={ft.id} value={String(ft.id)}>{ft.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={purchaseForm.control}
                        name="feedType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Feed Category</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value || ""}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Starter">Starter</SelectItem>
                                <SelectItem value="Grower">Grower</SelectItem>
                                <SelectItem value="Layer">Layer</SelectItem>
                                <SelectItem value="Ingredient">Ingredient</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={purchaseForm.control}
                        name="feedName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Feed Name (Brand/Description)</FormLabel>
                            <FormControl><Input placeholder="e.g. Brand X Broiler" {...field} value={field.value || ''} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={purchaseForm.control}
                        name="quantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity (kg/bags)</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={purchaseForm.control}
                        name="unitPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit Price</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={purchaseForm.control}
                        name="totalCost"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Total Cost (Calculated)</FormLabel>
                            <FormControl><Input type="number" step="0.01" {...field} readOnly /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <FormField
                        control={purchaseForm.control}
                        name="batchNo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Batch No.</FormLabel>
                            <FormControl><Input placeholder="Batch ID" {...field} value={field.value || ''} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={purchaseForm.control}
                        name="expiryDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry Date</FormLabel>
                            <FormControl><Input type="date" {...field} value={(field.value as string) || ''} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={purchaseForm.control}
                        name="storageLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Storage Location</FormLabel>
                            <FormControl><Input placeholder="e.g. Silo A" {...field} value={field.value || ''} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <Button type="submit" className="w-full" disabled={createPurchase.isPending || updatePurchase.isPending}>
                      {editingPurchase ? "Update Purchase" : "Record Purchase"}
                    </Button>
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
                    <TableHead>Feed Type/Name</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Total Cost</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                    <TableHead className="text-right print:hidden">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchases?.map((purchase) => {
                    const type = feedTypes?.find(t => t.id === purchase.feedTypeId);
                    return (
                      <TableRow key={purchase.id}>
                        <TableCell>{format(parseLocalDate(purchase.date), 'MMM d, yyyy')}</TableCell>
                        <TableCell>
                          <div className="font-medium">{type?.name || 'Unknown'}</div>
                          <div className="text-xs text-muted-foreground">{purchase.feedName || '-'}</div>
                        </TableCell>
                        <TableCell>{purchase.supplier || '-'}</TableCell>
                        <TableCell className="text-right font-bold">{purchase.quantity} {type?.unit}</TableCell>
                        <TableCell className="text-right">FRW {purchase.unitPrice}</TableCell>
                        <TableCell className="text-right font-bold">FRW {purchase.totalCost}</TableCell>
                        <TableCell className="text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold FRW {
                            purchase.status === 'approved' ? 'bg-green-100 text-green-700' : 
                            purchase.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {purchase.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right print:hidden">
                          <div className="flex justify-end gap-1">
                            {isAdminOrManager && purchase.status === 'pending' && (
                              <>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-green-600" onClick={() => handleApprovePurchase(purchase.id, 'approved')}>
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => handleApprovePurchase(purchase.id, 'rejected')}>
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEditPurchase(purchase)}>
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeletePurchase(purchase.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ── Feed Out Tab ── */}
        <TabsContent value="feedout" className="space-y-6">
          <div className="flex justify-end">
            <Button onClick={() => {
              feedOutForm.reset({
                flockId: 0,
                feedTypeId: 0,
                quantity: 0,
                date: todayLocal(),
              });
              setFeedOutDialogOpen(true);
            }} data-testid="button-add-feed-out">
              <Plus className="w-4 h-4 mr-2" /> Record Feed Out
            </Button>
          </div>

          {/* Summary strip */}
          {consumption && consumption.length > 0 && (
            <div className="grid grid-cols-2 gap-4 mb-2">
              <Card className="bg-orange-50 dark:bg-orange-950/30 border-orange-200">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Records</p>
                  <p className="text-2xl font-bold mt-1">{consumption.length}</p>
                </CardContent>
              </Card>
              <Card className="bg-red-50 dark:bg-red-950/30 border-red-200">
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Total Fed Out (kg)</p>
                  <p className="text-2xl font-bold mt-1 text-red-600">
                    {consumption.reduce((s, c) => s + c.quantity, 0).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          <Card className="shadow-lg border-none">
            <CardHeader>
              <CardTitle>Feed Out History</CardTitle>
            </CardHeader>
            <CardContent>
              {!consumption?.length ? (
                <p className="text-center py-8 text-muted-foreground">No feed out records yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Flock</TableHead>
                      <TableHead>Feed Type</TableHead>
                      <TableHead className="text-right">Quantity (kg)</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {consumption.map((c) => (
                      <TableRow key={c.id} data-testid={`row-feedout-${c.id}`}>
                        <TableCell>{format(parseLocalDate(c.date), "MMM d, yyyy")}</TableCell>
                        <TableCell>{flocks?.find((f) => f.id === c.flockId)?.name ?? "-"}</TableCell>
                        <TableCell>{feedTypes?.find((t) => t.id === c.feedTypeId)?.name ?? "-"}</TableCell>
                        <TableCell className="text-right font-bold">{c.quantity.toLocaleString()}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive"
                            onClick={() => handleDeleteConsumption(c.id)}
                            data-testid={`button-delete-feedout-${c.id}`}
                          >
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

      {/* ── Feed Out Dialog ── */}
      <Dialog open={feedOutDialogOpen} onOpenChange={(open) => {
        setFeedOutDialogOpen(open);
        if (!open) feedOutForm.reset();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Feed Out</DialogTitle>
          </DialogHeader>
          <Form {...feedOutForm}>
            <form onSubmit={feedOutForm.handleSubmit(onFeedOutSubmit)} className="space-y-4">
              <FormField control={feedOutForm.control} name="date" render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl><Input type="date" {...field} data-testid="input-feedout-date" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={feedOutForm.control} name="flockId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Flock</FormLabel>
                  <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value ? String(field.value) : ""}>
                    <FormControl>
                      <SelectTrigger data-testid="select-feedout-flock">
                        <SelectValue placeholder="Select flock" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {flocks?.map((f) => (
                        <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={feedOutForm.control} name="feedTypeId" render={({ field }) => (
                <FormItem>
                  <FormLabel>Feed Type</FormLabel>
                  <Select onValueChange={(v) => field.onChange(Number(v))} value={field.value ? String(field.value) : ""}>
                    <FormControl>
                      <SelectTrigger data-testid="select-feedout-type">
                        <SelectValue placeholder="Select feed type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {stockSummary?.map((s: any) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.name} — stock: {s.stockBalance} {s.unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={feedOutForm.control} name="quantity" render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantity (kg)</FormLabel>
                  <FormControl>
                    <Input type="number" min="1" {...field} data-testid="input-feedout-quantity" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setFeedOutDialogOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createConsumption.isPending} data-testid="button-submit-feedout">
                  {createConsumption.isPending ? "Saving…" : "Record Feed Out"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}