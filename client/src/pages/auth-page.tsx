import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Redirect } from "wouter";
import { Loader2, Wheat, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  name: z.string().min(1, "Full name is required"),
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export default function AuthPage() {
  const { user, loginMutation, registerMutation } = useAuth();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [registered, setRegistered] = useState(false);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const registerForm = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", username: "", password: "", confirmPassword: "" },
  });

  if (user) return <Redirect to="/" />;

  const handleRegister = (data: z.infer<typeof registerSchema>) => {
    registerMutation.mutate(
      { username: data.username, password: data.password, name: data.name },
      {
        onSuccess: () => {
          setRegistered(true);
          registerForm.reset();
        },
      }
    );
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-muted/30">
      <div className="flex items-center justify-center p-8">
        <Card className="w-full max-w-md glass-card border-none shadow-2xl">
          <CardHeader className="space-y-1">
            <div className="flex items-center gap-2 text-primary font-display font-bold text-2xl mb-4">
              <Wheat className="w-8 h-8" />
              <span>PoultryManager</span>
            </div>

            {/* Tab switcher */}
            <div className="flex bg-secondary/60 rounded-lg p-1 gap-1">
              <button
                data-testid="tab-login"
                onClick={() => { setTab('login'); setRegistered(false); }}
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${tab === 'login' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Sign In
              </button>
              <button
                data-testid="tab-register"
                onClick={() => { setTab('register'); setRegistered(false); }}
                className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${tab === 'register' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Register
              </button>
            </div>
          </CardHeader>

          <CardContent>
            {/* LOGIN TAB */}
            {tab === 'login' && (
              <>
                <CardTitle className="text-xl font-bold mb-1">Welcome back</CardTitle>
                <CardDescription className="mb-4">Enter your credentials to access your farm dashboard.</CardDescription>

                {loginMutation.isError && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertDescription data-testid="login-error">{loginMutation.error?.message}</AlertDescription>
                  </Alert>
                )}

                <Form {...loginForm}>
                  <form onSubmit={loginForm.handleSubmit((d) => loginMutation.mutate(d))} className="space-y-4">
                    <FormField
                      control={loginForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input data-testid="input-username" placeholder="Enter username" {...field} className="h-12 bg-background/50" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={loginForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input data-testid="input-password" type="password" placeholder="••••••••" {...field} className="h-12 bg-background/50" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      data-testid="button-login"
                      type="submit"
                      className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Sign In"}
                    </Button>
                  </form>
                </Form>

                <p className="mt-4 text-center text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <button onClick={() => setTab('register')} className="text-primary font-semibold hover:underline">
                    Register here
                  </button>
                </p>
              </>
            )}

            {/* REGISTER TAB */}
            {tab === 'register' && (
              <>
                <CardTitle className="text-xl font-bold mb-1">Create an account</CardTitle>
                <CardDescription className="mb-4">Register and wait for admin approval before you can log in.</CardDescription>

                {registered && (
                  <Alert className="mb-4 border-green-200 bg-green-50 dark:bg-green-950/20">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertDescription data-testid="register-success" className="text-green-700 dark:text-green-400">
                      Registration successful! Your account is pending approval by the administrator. You will be able to log in once approved.
                    </AlertDescription>
                  </Alert>
                )}

                {registerMutation.isError && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertDescription data-testid="register-error">{registerMutation.error?.message}</AlertDescription>
                  </Alert>
                )}

                {!registered && (
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                      <FormField
                        control={registerForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input data-testid="input-name" placeholder="Your full name" {...field} className="h-12 bg-background/50" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Username</FormLabel>
                            <FormControl>
                              <Input data-testid="input-reg-username" placeholder="Choose a username" {...field} className="h-12 bg-background/50" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input data-testid="input-reg-password" type="password" placeholder="Min. 6 characters" {...field} className="h-12 bg-background/50" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm Password</FormLabel>
                            <FormControl>
                              <Input data-testid="input-confirm-password" type="password" placeholder="Re-enter password" {...field} className="h-12 bg-background/50" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        data-testid="button-register"
                        type="submit"
                        className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all"
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create Account"}
                      </Button>
                    </form>
                  </Form>
                )}

                <p className="mt-4 text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <button onClick={() => setTab('login')} className="text-primary font-semibold hover:underline">
                    Sign in
                  </button>
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="hidden lg:block relative bg-primary overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-accent/90 mix-blend-multiply" />
        <div className="absolute inset-0 flex flex-col justify-center px-12 text-primary-foreground z-10">
          <h2 className="text-5xl font-display font-bold mb-6">Smart Poultry Management</h2>
          <p className="text-xl opacity-90 leading-relaxed max-w-lg">
            Track flocks, monitor feed consumption, analyze egg production, and maximize your farm's profitability with data-driven insights.
          </p>
          <div className="mt-8 space-y-3 text-primary-foreground/80">
            <p className="flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4" /> Register your account in seconds</p>
            <p className="flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4" /> Admin review and approval process</p>
            <p className="flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4" /> Your own isolated farm data</p>
          </div>
        </div>
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20" />
        <div className="absolute bottom-0 left-1/4 w-[30rem] h-[30rem] bg-accent/20 rounded-full blur-3xl" />
      </div>
    </div>
  );
}
