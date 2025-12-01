"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Mail, CheckCircle, Sparkles } from "lucide-react"
import Link from "next/link"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (email) setSubmitted(true)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
      {/* Floating gradient orbs */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
      </div>

      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md overflow-hidden border-0 shadow-2xl bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl">
          {/* Header */}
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
              <h2 className="text-2xl font-semibold text-foreground">Reset Your Password</h2>
            </div>
          </CardHeader>

          <CardContent className="px-8 pb-10">
            {!submitted ? (
              /* === EMAIL FORM === */
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <p className="text-center text-muted-foreground">
                    Enter your email and we’ll send you a secure link to reset your password.
                  </p>
                </div>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="sokha@rupp.edu.kh"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-12 h-14 text-lg bg-background/70 border-muted focus-visible:ring-primary/50"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-14 text-lg font-medium bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow-lg hover:shadow-xl transition-all hover:scale-[1.02]"
                >
                  Send Reset Link
                  <Sparkles className="ml-2 h-5 w-5" />
                </Button>

                <div className="text-center">
                  <Link
                    href="/auth"
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Login
                  </Link>
                </div>
              </form>
            ) : (
              /* === SUCCESS STATE === */
              <div className="space-y-8 text-center py-8">
                <div className="relative mx-auto w-24 h-24">
                  <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl animate-pulse" />
                  <CheckCircle className="relative w-24 h-24 text-emerald-500 animate-in fade-in zoom-in duration-500" />
                </div>

                <div className="space-y-4">
                  <h3 className="text-2xl font-bold text-foreground">Check Your Email!</h3>
                  <p className="text-muted-foreground">
                    We’ve sent a secure password reset link to
                  </p>
                  <p className="text-lg font-semibold text-primary bg-primary/10 px-4 py-2 rounded-lg inline-block">
                    {email}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    The link expires in 30 minutes. Check your spam folder if you don’t see it.
                  </p>
                </div>

                <div className="space-y-4">
                  <Button
                    variant="outline"
                    onClick={() => setSubmitted(false)}
                    className="w-full h-12"
                  >
                    Try Another Email
                  </Button>

                  <Link href="/auth" className="block">
                    <Button variant="ghost" className="w-full h-12">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Login
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cambodian pride */}
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <p className="text-sm text-muted-foreground">
            Proudly built in Cambodia
          </p>
        </div>
      </div>
    </div>
  )
}