"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Search, Plus, Eye, Edit, Trash2, Download,
  FileText, Users, Sparkles, Bell, Menu, X,
  BarChart3, EyeIcon, TrendingUp, Loader2
} from "lucide-react";
import { userAPI, authAPI } from "@/lib/api";

export default function YourPublicationsPage() {
  const { data: session } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [publications, setPublications] = useState<any[]>([])
  const [userProfile, setUserProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        // Get user profile first
        const profile = await authAPI.getProfile(session.accessToken)
        setUserProfile(profile)

        // Then get their publications
        const pubs = await userAPI.getUserPublications(profile.id.toString(), session.accessToken)
        setPublications(pubs)
      } catch (err: any) {
        console.error("Failed to fetch publications:", err)
        setError(err.message || "Failed to load publications")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [session])

const getStatusBadge = (status: string) => {
  switch (status) {
    case "Published":    return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30">Published</Badge>;
    case "Under Review": return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30">Under Review</Badge>;
    case "Draft":        return <Badge variant="outline" className="text-muted-foreground border-muted-foreground/30">Draft</Badge>;
    default:             return <Badge>{status}</Badge>;
  }
};

  // Calculate stats from actual publication data
  const totalCitations = publications.reduce((sum, pub) => sum + (pub.citations_count || 0), 0);
  const totalViews = publications.reduce((sum, pub) => sum + (pub.views_count || 0), 0);
  const totalDownloads = publications.reduce((sum, pub) => sum + (pub.downloads_count || 0), 0);

  const stats = [
    { label: "Total Publications", value: publications.length.toString(), icon: FileText, gradient: "from-blue-500 to-cyan-500" },
    { label: "Total Citations", value: totalCitations.toString(), icon: BarChart3, gradient: "from-emerald-500 to-teal-500" },
    { label: "Total Views", value: totalViews.toLocaleString(), icon: EyeIcon, gradient: "from-purple-500 to-pink-500" },
    { label: "Total Downloads", value: totalDownloads.toLocaleString(), icon: Download, gradient: "from-orange-500 to-red-500" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:to-black flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:to-black flex items-center justify-center">
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">Please sign in to view your publications</p>
          <Link href="/auth">
            <Button className="mt-4">Sign In</Button>
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:to-black">
      {/* === 完全一致的 Navbar（已登录 + Publications 高亮）=== */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold text-xl shadow-lg">R</div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">Research Hub</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {[
              { name: "Home", href: "/", icon: FileText },
              { name: "Groups", href: "/user/groups", icon: Users },
              { name: "Publications", href: "/user/publications", icon: FileText, active: true },
              { name: "Collections", href: "/user/saved", icon: Sparkles },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`relative flex items-center gap-2 text-sm font-medium transition-all hover:text-primary ${
                  item.active ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
                {item.active && (
                  <span className="absolute -bottom-5 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search anything..." className="w-80 pl-10 h-10 bg-background/70 border-border/50" />
            </div>

            {/* Mobile search icon (toggles header search) */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileSearchOpen((s) => !s)}
              aria-label="Open search"
            >
              <Search className="h-5 w-5" />
            </Button>

            <Button size="icon" variant="ghost" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-red-500" />
            </Button>

            <Link href="/user/profile" aria-label="Your profile">
              <Avatar className="h-10 w-10 ring-2 ring-background cursor-pointer">
                <AvatarImage src="/profile" alt="User" />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">KH</AvatarFallback>
              </Avatar>
            </Link>

            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Search Overlay */}
        {mobileSearchOpen && (
          <div className="md:hidden border-t border-border/60 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <Input autoFocus placeholder="Search anything..." className="pl-3 h-10 flex-1" />
              <Button variant="ghost" onClick={() => setMobileSearchOpen(false)} aria-label="Close search"><X /></Button>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/60 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl">
            <div className="px-6 py-6 space-y-5">
              {["Home", "Groups", "Publications", "Collections"].map((name) => (
                <Link key={name} href={name === "Home" ? "/" : `/user/${name.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="block text-lg font-medium hover:text-primary">
                  {name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* === 主内容区 === */}
      <main className="px-6 py-12">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">Your Publications</h1>
              <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">Manage and track all your research work in one place</p>
            </div>
            <Button className="h-12 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium shadow-lg shadow-blue-500/25 transition-all hover:shadow-xl">
              <Plus className="mr-2 h-5 w-5" />
              Add Publication
            </Button>
          </div>

          {/* Stats Grid */}
          <div className="mb-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <Card key={i} className="relative overflow-hidden border-0 shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl">
                <div className={`absolute inset-0 bg-gradient-to-br opacity-10 ${stat.gradient}`} />
                <CardContent className="relative p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{stat.label}</p>
                      <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-xl bg-gradient-to-br text-white ${stat.gradient}`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Publications List */}
          <Card className="border-0 shadow-2xl bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl">
            <CardHeader className="border-b border-gray-200/50 dark:border-gray-800">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">All Publications</CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                  <Input placeholder="Search by title, author, journal..." className="pl-10 w-full md:w-80 h-11 rounded-xl border-gray-300 dark:border-gray-700 bg-white/70 dark:bg-gray-800/70 backdrop-blur" />
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {error ? (
                <div className="p-6 text-center">
                  <p className="text-red-500">{error}</p>
                  <p className="text-sm text-muted-foreground mt-2">Make sure Django backend is running on port 8000</p>
                </div>
              ) : publications.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                  <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">No publications yet</p>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">Start by publishing your first research paper</p>
                  <Link href="/publish">
                    <Button className="bg-gradient-to-r from-blue-600 to-indigo-600">
                      <Plus className="mr-2 h-4 w-4" />
                      Publish Research
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-gray-200/50 dark:divide-gray-800">
                  {publications.map((pub) => (
                    <Link key={pub.id} href={`/paper/${pub.id}`}>
                      <div className="group p-6 hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-all duration-200 cursor-pointer">
                        <div className="flex items-start justify-between gap-6">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {pub.title}
                            </h3>
                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                              {pub.authors?.map((a: any) => `${a.user.first_name} ${a.user.last_name}`).join(", ") || userProfile?.username}
                            </p>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-500">
                              {pub.research_field || "Research"} • {new Date(pub.created_at).getFullYear()}
                            </p>

                            <div className="mt-4 flex items-center gap-8 text-sm">
                              <span className="flex items-center gap-1.5">
                                <Eye className="h-4 w-4 text-blue-500" />
                                <span className="font-medium text-gray-900 dark:text-white">{pub.view_count || 0}</span>
                                <span className="text-gray-500">views</span>
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30">Published</Badge>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
                          <Button size="icon" variant="ghost" className="h-9 w-9 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* === 页脚（和首页完全一致）=== */}
      <footer className="bg-gradient-to-b from-slate-950 to-black text-slate-400 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">R</div>
                <h3 className="text-2xl font-bold text-white">Research Hub</h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-500">
                The modern home for academic discovery. Open access, real-time collaboration, and AI-powered insights.
              </p>
            </div>
            {["Discover", "Community", "Company"].map((col) => (
              <div key={col}>
                <h4 className="font-semibold text-white mb-4">{col}</h4>
                <ul className="space-y-3 text-sm">
                  {(col === "Discover" ? ["Trending Papers", "New Uploads", "Top Authors", "Collections"] :
                    col === "Community" ? ["Discussions", "Peer Review", "Conferences", "Blog"] :
                    ["About", "Careers", "Press", "Contact"]).map((item) => (
                    <li key={item}><a href="#" className="hover:text-white transition-colors hover:translate-x-1 inline-block">{item}</a></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-10 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6 text-sm">
            <p className="text-slate-500">© 2025 Research Hub. Made with passion in Cambodia. All rights reserved.</p>
            <div className="flex gap-8">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">License</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}