import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Redirect } from "wouter";
import { Loader2, Wheat } from "lucide-react";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export default function AuthPage() {
  const { user, loginMutation } = useAuth();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  if (user) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-muted/30">
      <div className="flex items-center justify-center p-8">
        <Card className="w-full max-w-md glass-card border-none shadow-2xl">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-display font-bold text-2xl mb-6">
              <Wheat className="w-8 h-8" />
              <span>PoultryManager</span>
            </div>
            <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
            <CardDescription>Enter your credentials to access your farm dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => loginMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter username" {...field} className="h-12 bg-background/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="••••••••" {...field} className="h-12 bg-background/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all" 
                  disabled={loginMutation.isPending}
                >
                  {loginMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Sign In"}
                </Button>
              </form>
            </Form>

            <div className="mt-6 text-center text-sm text-muted-foreground bg-secondary/50 p-3 rounded-lg border border-secondary">
              <p>Demo Credentials:</p>
              <p className="font-mono mt-1 text-foreground">admin / password</p>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="hidden lg:block relative bg-primary overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-accent/90 mix-blend-multiply" />
        {/* Abstract pattern or illustration could go here */}
        <div className="absolute inset-0 flex flex-col justify-center px-12 text-primary-foreground z-10">
          <h2 className="text-5xl font-display font-bold mb-6">Smart Poultry Management</h2>
          <p className="text-xl opacity-90 leading-relaxed max-w-lg">
            Track flocks, monitor feed consumption, analyze egg production, and maximize your farm's profitability with data-driven insights.
          </p>
        </div>
        
        {/* Decorative circles */}
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20" />
        <div className="absolute bottom-0 left-1/4 w-[30rem] h-[30rem] bg-accent/20 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
