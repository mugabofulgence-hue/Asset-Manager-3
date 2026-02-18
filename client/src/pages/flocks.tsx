import { useFlocks, useCreateFlock } from "@/hooks/use-farm-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFlockSchema } from "@shared/schema";
import { Plus, Bird, Calendar, Hash } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";
import { z } from "zod";

export default function FlocksPage() {
  const { data: flocks, isLoading } = useFlocks();
  const createFlock = useCreateFlock();
  const [isOpen, setIsOpen] = useState(false);

  // Schema expects number for farmId, handling form string input
  const formSchema = insertFlockSchema.extend({
    birdCount: z.coerce.number().min(0),
    farmId: z.coerce.number().default(1), // Defaulting to farm 1 for this single-tenant implementation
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
    createFlock.mutate(data as any, { // Type casting due to date handling differences
      onSuccess: () => {
        setIsOpen(false);
        form.reset();
      },
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold">Flock Management</h1>
          <p className="text-muted-foreground">Manage your bird populations and batches.</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4 mr-2" /> Add Flock
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Register New Flock</DialogTitle>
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
                <Button type="submit" className="w-full" disabled={createFlock.isPending}>
                  {createFlock.isPending ? "Creating..." : "Create Flock"}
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
                <CardTitle className="text-xl font-bold">{flock.name}</CardTitle>
                <p className="text-sm text-muted-foreground font-medium">{flock.breed || 'Mixed Breed'}</p>
              </div>
              <div className="p-2 bg-primary/10 rounded-lg text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                <Bird className="w-5 h-5" />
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
            <CardFooter className="pt-2">
              <Button variant="outline" className="w-full text-xs">View Details</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
