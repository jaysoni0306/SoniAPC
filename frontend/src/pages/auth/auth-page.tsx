import * as React from "react";
import { Loader2, Lock, Mail, UserRound } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

export function AuthPage() {
  const { user, login, register, initializing } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [tab, setTab] = React.useState<"login" | "register">("login");

  const redirectPath = React.useMemo(() => {
    const state = location.state as { from?: string } | null;
    return state?.from ?? "/account";
  }, [location.state]);

  React.useEffect(() => {
    if (!initializing && user) {
      navigate(redirectPath, { replace: true });
    }
  }, [initializing, user, navigate, redirectPath]);

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      toast({
        title: "You're in",
        description: "Welcome back to Journeo."
      });
      navigate(redirectPath, { replace: true });
    },
    onError: (error: unknown) => {
      toast({
        title: "We couldn't sign you in",
        description: getErrorMessage(error),
        variant: "destructive"
      });
    }
  });

  const registerMutation = useMutation({
    mutationFn: register,
    onSuccess: () => {
      toast({
        title: "Account created",
        description: "Let's start curating your next journey."
      });
      navigate("/account", { replace: true });
    },
    onError: (error: unknown) => {
      toast({
        title: "We couldn't create your account",
        description: getErrorMessage(error),
        variant: "destructive"
      });
    }
  });

  const isBusy = loginMutation.isPending || registerMutation.isPending;

  return (
    <div className="bg-gradient-to-br from-white via-slate-50 to-slate-100 py-16">
      <div className="mx-auto grid max-w-5xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.15fr,0.85fr] lg:gap-16">
        <section className="space-y-6">
          <Badge className="bg-primary/10 text-primary">Journeo Collective</Badge>
          <h1 className="text-3xl font-semibold text-slate-900 md:text-4xl">Sign in to keep crafting immersive journeys</h1>
          <p className="text-base text-slate-600">
            Access curated itineraries, manage your bookings, and stay in sync with your travel concierge. New to Journeo? Create an account in seconds.
          </p>
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Mail className="h-5 w-5 text-primary" />
              Use the email linked to your concierge profile to unlock saved journeys and exclusive drops.
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <Lock className="h-5 w-5 text-primary" />
              Multi-factor authentication is enabled for all admin accounts.
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <UserRound className="h-5 w-5 text-primary" />
              Need elevated concierge access? Contact your Journeo partner for admin privileges.
            </div>
          </div>
        </section>

        <Card className="self-start border-slate-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Welcome back</CardTitle>
            <CardDescription>Sign in or register to continue planning unforgettable travel.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={tab} onValueChange={(value) => setTab(value as "login" | "register")} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Sign in</TabsTrigger>
                <TabsTrigger value="register">Join Journeo</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4">
                <form
                  className="space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    const email = (form.get("email") as string | null)?.trim();
                    const password = (form.get("password") as string | null) ?? "";
                    if (!email || !password) {
                      toast({
                        title: "Missing details",
                        description: "Please provide both email and password.",
                        variant: "destructive"
                      });
                      return;
                    }
                    loginMutation.mutate({ email, password });
                  }}
                >
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="email">
                      Email
                    </label>
                    <Input id="email" name="email" type="email" placeholder="you@journeo.com" autoComplete="email" required disabled={isBusy} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="password">
                      Password
                    </label>
                    <Input id="password" name="password" type="password" placeholder="••••••••" autoComplete="current-password" required disabled={isBusy} />
                  </div>
                  <Button type="submit" className="w-full" disabled={isBusy}>
                    {loginMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign in
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register" className="space-y-4">
                <form
                  className="space-y-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    const email = (form.get("reg-email") as string | null)?.trim();
                    const password = (form.get("reg-password") as string | null) ?? "";
                    const firstName = (form.get("reg-first-name") as string | null)?.trim();
                    const lastName = (form.get("reg-last-name") as string | null)?.trim();
                    const preferences = (form.get("reg-preferences") as string | null)?.trim();

                    if (!email || !password || !firstName || !lastName) {
                      toast({
                        title: "Missing details",
                        description: "Please fill in all required fields.",
                        variant: "destructive"
                      });
                      return;
                    }

                    registerMutation.mutate({ email, password, firstName, lastName });

                    if (preferences) {
                      localStorage.setItem("journeo.preferences", preferences);
                    }
                  }}
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="reg-first-name">
                        First name
                      </label>
                      <Input id="reg-first-name" name="reg-first-name" placeholder="Amelia" autoComplete="given-name" required disabled={isBusy} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="reg-last-name">
                        Last name
                      </label>
                      <Input id="reg-last-name" name="reg-last-name" placeholder="Rivera" autoComplete="family-name" required disabled={isBusy} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="reg-email">
                      Email
                    </label>
                    <Input id="reg-email" name="reg-email" type="email" placeholder="you@journeo.com" autoComplete="email" required disabled={isBusy} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="reg-password">
                      Password
                    </label>
                    <Input id="reg-password" name="reg-password" type="password" placeholder="Create a secure password" autoComplete="new-password" required disabled={isBusy} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="reg-preferences">
                      Travel vibes (optional)
                    </label>
                    <Textarea
                      id="reg-preferences"
                      name="reg-preferences"
                      placeholder="Tell us how you love to travel so we can personalize suggestions."
                      disabled={isBusy}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={isBusy}>
                    {registerMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
