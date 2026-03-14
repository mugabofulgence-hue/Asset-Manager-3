import { useState } from "react";
import { useRawMaterials, useCreateRawMaterial, useUpdateRawMaterial, useDeleteRawMaterial } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRawMaterialSchema, type RawMaterial } from "@shared/schema";
import { z } from "zod";
import { Plus, Edit2, Trash2, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const UNIT_OPTIONS = ["kg", "liter", "bag", "piece", "box", "ton", "gram", "ml"];

const formSchema = insertRawMaterialSchema.extend({
  currentStock: z.coerce.string(),
});

type FormValues = z.infer<typeof formSchema>;

export default function RawMaterialsPage() {
  const { data: materials, isLoading } = useRawMaterials();
  const createMaterial = useCreateRawMaterial();
  const updateMaterial = useUpdateRawMaterial();
  const deleteMaterial = useDeleteRawMaterial();
  const { toast } = useToast();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<RawMaterial | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      materialName: "",
      unit: "kg",
      currentStock: "0",
    },
  });

  const openAdd = () => {
    setEditing(null);
    form.reset({ materialName: "", unit: "kg", currentStock: "0" });
    setDialogOpen(true);
  };

  const openEdit = (m: RawMaterial) => {
    setEditing(m);
    form.reset({
      materialName: m.materialName,
      unit: m.unit,
      currentStock: m.currentStock,
    });
    setDialogOpen(true);
  };

  const onSubmit = (data: FormValues) => {
    if (editing) {
      updateMaterial.mutate({ id: editing.id, data }, {
        onSuccess: () => {
          setDialogOpen(false);
          setEditing(null);
          form.reset();
          toast({ title: "Raw material updated" });
        },
      });
    } else {
      createMaterial.mutate(data, {
        onSuccess: () => {
          setDialogOpen(false);
          form.reset();
          toast({ title: "Raw material added" });
        },
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this raw material?")) {
      deleteMaterial.mutate(id, {
        onSuccess: () => toast({ title: "Raw material deleted" }),
      });
    }
  };

  const totalItems = materials?.length ?? 0;
  const totalStock = materials?.reduce((sum, m) => sum + parseFloat(m.currentStock), 0) ?? 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Raw Materials</h1>
        <p className="text-muted-foreground">Manage raw material inventory and stock levels.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Materials</p>
                <p className="text-2xl font-bold" data-testid="text-total-materials">{totalItems}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-green-500/10">
                <Package className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Stock Units</p>
                <p className="text-2xl font-bold" data-testid="text-total-stock">{totalStock.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Materials Inventory</CardTitle>
          <Button onClick={openAdd} data-testid="button-add-material">
            <Plus className="w-4 h-4 mr-2" /> Add Material
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : !materials || materials.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No raw materials added yet.</p>
              <Button variant="outline" className="mt-4" onClick={openAdd}>Add your first material</Button>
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
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)} data-testid={`button-edit-material-${m.id}`}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(m.id)} data-testid={`button-delete-material-${m.id}`}>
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

      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) { setEditing(null); form.reset(); }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Raw Material" : "Add Raw Material"}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="materialName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Corn, Soybean Meal" {...field} data-testid="input-material-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="unit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unit</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-material-unit">
                            <SelectValue placeholder="Select unit" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {UNIT_OPTIONS.map((u) => (
                            <SelectItem key={u} value={u}>{u}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currentStock"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Stock</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" min="0" {...field} data-testid="input-material-stock" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={createMaterial.isPending || updateMaterial.isPending}
                data-testid="button-submit-material"
              >
                {editing ? "Update Material" : "Add Material"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
