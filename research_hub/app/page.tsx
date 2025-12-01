'use client';

import Link from "next/link"
import { useState } from "react"
import { useSession, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  TrendingUp, Eye, Sparkles, ArrowRight, Users, FileText,
  Globe, LogIn, Bell, Menu, X, Search, LogOut
} from "lucide-react"

const trendingResearch = [
  { id: 1, title: "Breakthrough in Quantum Error Correction", authors: "Dr. Sarah Chen et al.", field: "Quantum Computing", views: 12543, citations: 89, trend: "+245%" },
  { id: 2, title: "Novel Approach to Cancer Immunotherapy", authors: "Dr. Emily Rodriguez et al.", field: "Medicine", views: 10234, citations: 156, trend: "+189%" },
  { id: 3, title: "AI-Driven Climate Prediction Models", authors: "Prof. Lisa Anderson et al.", field: "Climate Science", views: 9876, citations: 234, trend: "+167%" },
]

const mostViewedResearch = [
  { id: 1, title: "Deep Learning for Medical Image Analysis", authors: "Dr. Michael Chen", field: "AI & Medicine", views: 45678 },
  { id: 2, title: "Sustainable Energy Storage Solutions", authors: "Prof. Sarah Johnson", field: "Energy", views: 38912 },
  { id: 3, title: "CRISPR Gene Editing Advances", authors: "Dr. Emily White", field: "Biotechnology", views: 34567 },
  { id: 4, title: "Quantum Machine Learning Applications", authors: "Dr. James Brown", field: "Quantum Computing", views: 32145 },
]

const popularFields = [
  { name: "Artificial Intelligence", publications: 2345, growth: "+23%" },
  { name: "Climate Science", publications: 1876, growth: "+18%" },
  { name: "Quantum Computing", publications: 1543, growth: "+34%" },
  { name: "Biotechnology", publications: 1432, growth: "+15%" },
  { name: "Neuroscience", publications: 1298, growth: "+21%" },
  { name: "Renewable Energy", publications: 1156, growth: "+27%" },
]

const stats = [
  { icon: FileText, value: 48750, label: "Research Papers" },
  { icon: Users, value: 12300, label: "Active Researchers" },
  { icon: Globe, value: 98, label: "Countries" },
]

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { data: session, status } = useSession()

  const renderAuthButton = () => {
    if (status === "loading") {
      return <div className="h-12 w-28 animate-pulse rounded-full bg-gray-200" />;
    }

    if (session) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border-2 border-border">
                <AvatarImage src={session.user?.image || ''} alt={session.user?.email || 'User'} />
                <AvatarFallback>{session.user?.email?.[0].toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">Signed in as</p>
                <p className="text-xs leading-none text-muted-foreground truncate">
                  {session.user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: '/' })}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    return (
      <Link href="/auth" className="group">
        <div className="flex items-center gap-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-700 px-5 py-2.5 text-white font-medium shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-blue-500/40 active:scale-100">
          <Avatar className="h-5 w-5 ring-4 ring-white/30">
            <AvatarFallback className="bg-white/20 backdrop-blur-sm">
              <LogIn className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <span className="tracking-wide">Sign In</span>
          <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 translate-x-0 group-hover:translate-x-1 transition-all" />
        </div>
      </Link>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:to-black">
      <header className="sticky top-0 z-50 border-b border-border/60 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold text-xl shadow-lg">R</div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">Research Hub</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            {[
              { name: "Home", href: "/", icon: FileText, active: true },
              { name: "Groups", href: "/user/groups", icon: Users },
              { name: "Publications", href: "/user/publications", icon: FileText },
              { name: "Collections", href: "/user/saved", icon: Sparkles },
            ].map((item) => (
              <Link key={item.name} href={item.href} className={`relative flex items-center gap-2 text-sm font-medium transition-all hover:text-primary ${item.active ? "text-primary font-semibold" : "text-muted-foreground"}`}>
                <item.icon className="h-4 w-4" />
                {item.name}
                {item.active && <span className="absolute -bottom-5 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full" />}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search papers, authors..." className="w-80 pl-10 h-10 bg-background/70 border-border/50" />
            </div>
            <Button size="icon" variant="ghost" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-red-500" />
            </Button>
            
            <div className="relative group">
                {renderAuthButton()}
            </div>

            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/60 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl">
            <div className="px-6 py-6 space-y-4">
              {["Home", "Groups", "Publications", "Collections"].map((item) => (
                <Link key={item} href={item === "Home" ? "/" : item === "Publications" ? "/user/publications" : `/${item.toLowerCase()}`} className="block text-lg font-medium">{item}</Link>
              ))}
              <div className="pt-4 space-y-3">
                <Link href="/auth"><Button className="w-full">Sign In</Button></Link>
                <Link href="/auth"><Button variant="outline" className="w-full">Create Account</Button></Link>
              </div>
            </div>
          </div>
        )}
      </header>
      
      {/* Rest of the page content... */}
      <section className="relative overflow-hidden px-6 py-24 md:py-32">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] -z-10"></div>
        <div className="mx-auto max-w-7xl text-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent leading-tight">
            Discover Tomorrow's<br />Research Today
          </h1>
          <p className="mt-6 text-xl text-muted-foreground max-w-3xl mx-auto">
            Join 12,000+ researchers publishing and discovering cutting-edge papers in AI, quantum computing, medicine, and more.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white text-lg px-8 shadow-xl">
                Start Reading Free <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/publish">
              <Button size="lg" variant="outline" className="text-lg px-8 border-2">
                Publish Your Work
              </Button>
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-8 max-w-3xl mx-auto">
            {stats.map((stat, i) => (
              <div key={i} className="text-center">
                <stat.icon className="h-8 w-8 mx-auto text-blue-600 mb-2" />
                <div className="text-3xl font-bold text-foreground">{stat.value.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="px-6 py-16 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3 mb-8">
            <TrendingUp className="h-9 w-9 text-red-500" />
            <h2 className="text-3xl md:text-4xl font-bold">Trending This Week</h2>
            <Badge className="ml-auto bg-red-100 text-red-700">Live</Badge>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {trendingResearch.map((paper) => (
              <Card key={paper.id} className="h-full hover:shadow-xl transition-all duration-300 border-0 shadow-md hover:-translate-y-1">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white">{paper.trend}</Badge>
                    <Badge variant="secondary">{paper.field}</Badge>
                  </div>
                  <CardTitle className="mt-3 line-clamp-2 text-lg">{paper.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{paper.authors}</p>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1"><Eye className="h-4 w-4" /> {paper.views.toLocaleString()}</span>
                    <span>{paper.citations} citations</span>
                  </div>
                  <Link href="/auth">
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800">
                      <LogIn className="mr-2 h-4 w-4" /> Sign in to Read
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <section className="px-6 py-16">
        <div className="mx-auto max-w-7xl grid lg:grid-cols-2 gap-12">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <Eye className="h-9 w-9 text-blue-600" />
              <h2 className="text-3xl md:text-4xl font-bold">Most Viewed All Time</h2>
            </div>
            <Card>
              <CardContent className="p-0">
                {mostViewedResearch.map((paper, i) => (
                  <Link href="/auth" key={paper.id}>
                    <div className="flex items-center justify-between p-5 hover:bg-accent/70 transition-colors border-b last:border-0">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold flex items-center justify-center text-lg">
                          {i + 1}
                        </div>
                        <div>
                          <h4 className="font-semibold">{paper.title}</h4>
                          <p className="text-sm text-muted-foreground">{paper.authors} • {paper.field}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{paper.views.toLocaleString()} views</div>
                      </div>
                    </div>
                  </Link>
                ))}
              </CardContent>
            </Card>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-8">
              <Sparkles className="h-9 w-9 text-amber-500" />
              <h2 className="text-3xl md:text-4xl font-bold">Hot Research Fields</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {popularFields.map((field) => (
                <Card key={field.name} className="hover:shadow-lg transition-all hover:-translate-y-1">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-lg">{field.name}</h3>
                      <Badge className="bg-emerald-100 text-emerald-700">{field.growth}</Badge>
                    </div>
                    <p className="text-2xl font-bold text-primary mb-4">{field.publications.toLocaleString()}</p>
                    <Link href="/auth">
                      <Button variant="outline" className="w-full">Explore → Sign In</Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="px-6 py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Join the Future of Research?
          </h2>
          <p className="text-xl text-blue-100 mb-10">
            Sign up in 30 seconds • No credit card required
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth">
              <Button size="lg" className="bg-white text-blue-700 hover:bg-gray-100 text-lg px-10">
                Create Free Account
              </Button>
            </Link>
            <Link href="/auth">
              <Button size="lg" variant="outline" className="border-white text-black hover:bg-white/10 text-lg px-10">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>
      <footer className="bg-gradient-to-b from-slate-950 to-black text-slate-400 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                  R
                </div>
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
                  {col === "Discover" && ["Trending Papers", "New Uploads", "Top Authors", "Collections"].map(item => (
                    <li key={item}><a href="#" className="hover:text-white transition-colors hover:translate-x-1 inline-block">{item}</a></li>
                  ))}
                  {col === "Community" && ["Discussions", "Peer Review", "Conferences", "Blog"].map(item => (
                    <li key={item}><a href="#" className="hover:text-white transition-colors hover:translate-x-1 inline-block">{item}</a></li>
                  ))}
                  {col === "Company" && ["About", "Careers", "Press", "Contact"].map(item => (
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
  )
}