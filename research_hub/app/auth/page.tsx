"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import Link from "next/link";
import SocialLoginButtons from '@/components/SocialLoginButtons';

import {
  LogIn,
  Mail,
  Lock,
  Sparkles,
  ArrowRight,
  Phone,
} from "lucide-react";

export default function AuthPage() {
  const [activeTab, setActiveTab] = useState("login");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState<string | null>(null);

  // LOGIN WITH CREDENTIALS
  const handleCredentialsLogin = async (
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.preventDefault();
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password. Please try again.");
    } else if (result?.url) {
      window.location.href = "/";
    }
  };

  // SIGNUP
  const handleSignUp = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          phone_number: phoneNumber,
          password,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.message || "Registration failed.");
        return;
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Registration successful, but auto-login failed.");
      } else if (result?.url) {
        window.location.href = "/";
      }
    } catch (err) {
      console.error(err);
      setError("Unexpected error during registration.");
    }
  };

  const onTabChange = (tab: string) => {
    setActiveTab(tab);
    setError(null);

    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setPhoneNumber("");
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      {/* BACKGROUND */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md border-0 shadow-2xl bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl overflow-hidden">
          <CardHeader className="space-y-6 pb-8 pt-10 text-center bg-gradient-to-b from-blue-600/5 to-transparent">
            <div className="mx-auto flex flex-col items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold text-2xl shadow-xl">
                  R
                </div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
                  Research Hub
                </h1>
              </div>
              <p className="text-muted-foreground text-sm max-w-xs">
                Join 12,000+ researchers from Cambodia and worldwide
              </p>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-10">
            <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-2 h-12 rounded-xl bg-muted/50 p-1">
                <TabsTrigger
                  value="login"
                  className={cn(
                    "rounded-lg font-medium transition-all",
                    "data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-700 data-[state=active]:text-white data-[state=active]:shadow-lg"
                  )}
                >
                  <LogIn className="mr-2 h-4 w-4" />
                  Login
                </TabsTrigger>

                <TabsTrigger
                  value="signup"
                  className={cn(
                    "rounded-lg font-medium transition-all",
                    "data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-600 data-[state=active]:text-white data-[state=active]:shadow-lg"
                  )}
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Sign Up
                </TabsTrigger>
              </TabsList>

              {/* LOGIN FORM */}
              <TabsContent value="login" className="mt-8 space-y-5">
                {error && (
                  <div className="text-red-500 text-sm text-center py-2">{error}</div>
                )}

                <div className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="your.email@university.edu"
                      type="email"
                      className="pl-11 h-12 bg-background/70 border-muted"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Enter your password"
                      type="password"
                      className="pl-11 h-12 bg-background/70 border-muted"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <Button
                  onClick={handleCredentialsLogin}
                  className="w-full h-12 text-lg font-medium bg-gradient-to-r from-blue-600 to-indigo-700 hover:scale-[1.02] shadow-lg"
                >
                  Login with Password <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <div className="text-center text-sm">
                  <Link href="/auth/forgot-password" className="text-primary">
                    Forgot your password?
                  </Link>
                </div>

                {/* SPLITTER */}
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>
                </div>

                {/* SOCIAL LOGIN */}
                <SocialLoginButtons />
              </TabsContent>

              {/* SIGNUP FORM */}
              <TabsContent value="signup" className="mt-8 space-y-5">
                {error && (
                  <div className="text-red-500 text-sm text-center py-2">{error}</div>
                )}

                <div className="space-y-4">
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="sokha@rupp.edu.kh"
                      type="email"
                      className="pl-11 h-12"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                      placeholder="Phone Number"
                      type="tel"
                      className="pl-11 h-12"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        placeholder="Password"
                        type="password"
                        className="pl-11 h-12"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </div>

                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        placeholder="Confirm"
                        type="password"
                        className="pl-11 h-12"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleSignUp}
                  className="w-full h-12 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:scale-[1.02]"
                >
                  Create Free Account
                  <Sparkles className="ml-2 h-5 w-5" />
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  By signing up, you agree to our{" "}
                  <Link href="/terms" className="text-primary">
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-primary">
                    Privacy Policy
                  </Link>
                </p>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
