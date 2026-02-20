import { useFlocks, useCreateFlock, useUpdateFlock, useDeleteFlock, useApproveFlock } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFlockSchema, type Flock } from "@shared/schema";
import { Plus, Bird, Calendar, Hash, Edit2, Trash2, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function FlocksPage() {
  const { data: flocks, isLoading } = useFlocks();
  const createFlock = useCreateFlock();
  const updateFlock = useUpdateFlock();
  const deleteFlock = useDeleteFlock();
  const approveFlock = useApproveFlock();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editingFlock, setEditingFlock] = useState<Flock | null>(null);

  const formSchema = insertFlockSchema.extend({
    birdCount: z.coerce.number().min(0),
    farmId: z.coerce.number().default(1),
    startDate: z.string().transform(str => new Date(str).toISOString().split('T')[0]).or(z.date()), 
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      breed: "",
      birdCount: 0,
      farmId: 1,
      startDate: new Date().toISOString().split('T')[0],
    },
  });

  function onSubmit(data: z.infer<typeof formSchema>) {
    if (editingFlock) {
      updateFlock.mutate({ id: editingFlock.id, data: data as any }, {
        onSuccess: () => {
          setIsOpen(false);
          setEditingFlock(null);
          form.reset();
          toast({ title: "Flock updated successfully" });
        },
      });
    } else {
      createFlock.mutate(data as any, {
        onSuccess: () => {
          setIsOpen(false);
          form.reset();
          toast({ title: "Flock created successfully" });
        },
      });
    }
  }

  const handleEdit = (flock: Flock) => {
    setEditingFlock(flock);
    form.reset({
      name: flock.name,
      breed: flock.breed || "",
      birdCount: flock.birdCount,
      farmId: flock.farmId,
      startDate: flock.startDate ? new Date(flock.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    });
    setIsOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this flock?")) {
      deleteFlock.mutate(id, {
        onSuccess: () => toast({ title: "Flock deleted" }),
      });
    }
  };

  const handleApprove = (id: number, status: 'approved' | 'rejected') => {
    approveFlock.mutate({ id, status }, {
      onSuccess: () => toast({ title: `Flock ${status}` }),
    });
  };

  const isAdminOrManager = user?.role === 'admin' || user?.role === 'manager';

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Flock Management</h1>
          <p className="text-muted-foreground">Manage your bird populations and batches.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => {
          setIsOpen(open);
          if (!open) {
            setEditingFlock(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Add Flock
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingFlock ? "Edit Flock" : "Register New Flock"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Flock Name/Batch ID</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Batch A-2024" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="breed"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Breed</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Lohmann Brown" {...field} value={field.value || ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="birdCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Initial Count</FormLabel>
                        <FormControl>
                          <Input type="number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value as string} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={createFlock.isPending || updateFlock.isPending}>
                  {editingFlock ? (updateFlock.isPending ? "Updating..." : "Update Flock") : (createFlock.isPending ? "Creating..." : "Create Flock")}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          [1, 2, 3].map(i => <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />)
        ) : flocks?.map((flock) => (
          <Card key={flock.id} className="group hover:border-primary/50 transition-all duration-300 hover:shadow-lg">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl font-bold">{flock.name}</CardTitle>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold ${
                    flock.status === 'approved' ? 'bg-green-100 text-green-700' : 
                    flock.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {flock.status}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground font-medium">{flock.breed || 'Mixed Breed'}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => handleEdit(flock)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDelete(flock.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 p-2 bg-secondary/50 rounded-lg">
                  <Hash className="w-4 h-4 text-accent" />
                  <div>
                    <p className="text-xs text-muted-foreground">Current Count</p>
                    <p className="font-bold text-lg">{flock.birdCount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-2 bg-secondary/50 rounded-lg">
                  <Calendar className="w-4 h-4 text-accent" />
                  <div>
                    <p className="text-xs text-muted-foreground">Started</p>
                    <p className="font-bold text-sm">
                      {flock.startDate ? format(new Date(flock.startDate), 'MMM d, yyyy') : 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="pt-2 gap-2">
              {isAdminOrManager && flock.status === 'pending' && (
                <>
                  <Button variant="outline" className="flex-1 text-xs border-green-200 hover:bg-green-50 text-green-700" onClick={() => handleApprove(flock.id, 'approved')}>
                    <CheckCircle className="w-3 h-3 mr-1" /> Approve
                  </Button>
                  <Button variant="outline" className="flex-1 text-xs border-red-200 hover:bg-red-50 text-red-700" onClick={() => handleApprove(flock.id, 'rejected')}>
                    <XCircle className="w-3 h-3 mr-1" /> Reject
                  </Button>
                </>
              )}
              {flock.status !== 'pending' && (
                <Button variant="outline" className="w-full text-xs" disabled>View Details</Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
