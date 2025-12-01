"use client"

import Link from "next/link"
import { useSession } from "next-auth/react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { groupAPI, authAPI } from "@/lib/api"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Search, Plus, Users, FileText, Bell, Settings, LogOut,
  Sparkles, Menu, X
} from "lucide-react"
import { CreateGroupModal } from "@/components/create-group-modal"

export default function GroupsPage() {
  const { data: session } = useSession()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [myGroups, setMyGroups] = useState<any[]>([])
  const [suggestedGroups, setSuggestedGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoading(true)
        const allGroups = await groupAPI.getGroups()
        
        if (session?.user?.email) {
          const profile = await authAPI.getProfile(session.accessToken)
          // Filter groups where user is a member
          const userGroups = allGroups.filter((g: any) => 
            g.members?.some((m: any) => m.id === profile.id)
          )
          setMyGroups(userGroups)
          // Suggested groups are ones user hasn't joined
          const suggested = allGroups.filter((g: any) => 
            !g.members?.some((m: any) => m.id === profile.id)
          )
          setSuggestedGroups(suggested)
        } else {
          setSuggestedGroups(allGroups)
        }
      } catch (err: any) {
        console.error("Failed to fetch groups:", err)
        setError(err.message || "Failed to load groups")
      } finally {
        setLoading(false)
      }
    }

    fetchGroups()
  }, [session])

  return (
    <>
      {/* === MODERN HEADER (No DropdownMenu needed) === */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center text-white font-bold text-xl shadow-lg">
              R
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-700 bg-clip-text text-transparent">
              Research Hub
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {[
              { name: "Home", href: "/", icon: FileText },
              { name: "Groups", href: "/groups", icon: Users, active: true },
              { name: "Publications", href: "/user/publications", icon: FileText },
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

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {/* Search - Desktop */}
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search anything..."
                className="w-80 pl-10 h-10 bg-background/70 border-border/50"
              />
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

            {/* Notifications */}
            <Button size="icon" variant="ghost" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-red-500" />
            </Button>

            {/* User Avatar (Simple - No Dropdown) */}
            <Link href="/user/profile" aria-label="Your profile">
              <Avatar className="h-10 w-10 ring-2 ring-background cursor-pointer">
                <AvatarImage src="/profile" alt="Sokha" />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
                  KH
                </AvatarFallback>
              </Avatar>
            </Link>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
{mobileSearchOpen && (
  <div className="md:hidden border-t border-border/60 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl px-4 py-3">
    <div className="flex items-center gap-2">
      <Input autoFocus placeholder="Search anything..." className="pl-3 h-10 flex-1" />
      <Button variant="ghost" onClick={() => setMobileSearchOpen(false)} aria-label="Close search"><X /></Button>
    </div>
  </div>
)}

{mobileMenuOpen && (
  <div className="md:hidden border-t border-border/60 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl">
    <div className="px-6 py-6 space-y-5">
      {/* Correct routes */}
        {[
        { name: "Home",         href: "/" },
        { name: "Groups",        href: "/user/groups" },
        { name: "Publications",  href: "/user/publications" },
        { name: "Collections",   href: "/collections" },
      ].map((item) => (
        <Link
          key={item.name}
          href={item.href}
          onClick={() => setMobileMenuOpen(false)}   // close menu after click
          className="block text-lg font-medium text-foreground hover:text-primary transition-colors"
        >
          {item.name}
        </Link>
      ))}

      <div className="pt-4 border-t border-border/60 space-y-3">
        <Link href="/auth" className="block">
          <Button className="w-full" variant="default">
            Sign In
          </Button>
        </Link>
        <Button variant="outline" className="w-full" onClick={() => alert("Sign out")}>
          Sign Out
        </Button>
      </div>
    </div>
  </div>
)}
      </header>

      {/* === MAIN CONTENT === */}
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:to-black">
        {/* Floating Create Button */}
        <Button
          onClick={() => setCreateModalOpen(true)}
          size="lg"
          className="fixed bottom-8 right-8 rounded-full shadow-2xl bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-semibold z-40 transition-all hover:scale-110 hover:shadow-blue-500/25"
        >
          <Plus className="h-6 w-6 mr-2" />
          Create Group
        </Button>

        <div className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-10">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              Your Research Communities
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">
              Collaborate, discuss, and publish with the world’s top researchers
            </p>
          </div>

          <Tabs defaultValue="my-groups" className="space-y-8">
            <TabsList className="grid w-full max-w-md grid-cols-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-border/50">
              <TabsTrigger value="my-groups" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-700 data-[state=active]:text-white">
                My Groups
              </TabsTrigger>
              <TabsTrigger value="discover" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-500 data-[state=active]:to-teal-600 data-[state=active]:text-white">
                Discover <Sparkles className="ml-2 h-4 w-4" />
              </TabsTrigger>
            </TabsList>

            {/* My Groups Tab */}
            <TabsContent value="my-groups" className="space-y-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search your groups..." className="pl-12 h-12 bg-white/70 dark:bg-slate-900/70 backdrop-blur border-border/50" />
              </div>

              <div className="space-y-6">
                {myGroups.map((group) => (
                  <Card key={group.id} className="overflow-hidden border-0 shadow-lg bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex gap-5 flex-1">
                          <div className="relative">
                            <Avatar className="h-20 w-20 ring-4 ring-white dark:ring-slate-900 shadow-xl">
                              <AvatarImage src="" />
                              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xl font-bold">
                                {group.name.split(" ").map(n => n[0]).join("").slice(0,2)}
                              </AvatarFallback>
                            </Avatar>
                            {group.unread > 0 && (
                              <Badge className="absolute -top-2 -right-2 animate-pulse bg-red-500 text-white border-2 border-white dark:border-slate-900">
                                {group.unread}
                              </Badge>
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-2xl font-bold text-foreground">{group.name}</h3>
                              <Badge variant="secondary" className="font-medium">{group.role}</Badge>
                            </div>
                            <p className="text-muted-foreground mb-4">{group.description}</p>
                            <div className="flex items-center gap-8 text-sm">
                              <div className="flex items-center gap-2">
                                <Users className="h-5 w-5 text-blue-600" />
                                <span className="font-semibold">{group.members.toLocaleString()}</span> members
                              </div>
                              <div className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-emerald-600" />
                                <span className="font-semibold">{group.publications}</span> papers
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-3 ml-6">
                          <Button
                            className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white shadow-lg"
                            onClick={() => router.push(`/group/${group.id}`)}
                          >
                            Enter Group
                          </Button>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline"><Bell className="h-4 w-4" /></Button>
                            {group.role === "Admin" && <Button size="sm" variant="outline"><Settings className="h-4 w-4" /></Button>}
                            <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50 dark:hover:bg-red-950">
                              <LogOut className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Discover Tab */}
            <TabsContent value="discover" className="space-y-6">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Find communities..." className="pl-12 h-12 bg-white/70 dark:bg-slate-900/70 backdrop-blur border-border/50" />
              </div>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {suggestedGroups.map((group) => (
                  <Card key={group.id} className="group overflow-hidden border-0 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <Avatar className="h-16 w-16 ring-4 ring-white dark:ring-slate-900">
                          <AvatarImage src="" />
                          <AvatarFallback className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white text-lg font-bold">
                            {group.name.split(" ").map(n => n[0]).join("").slice(0,2)}
                          </AvatarFallback>
                        </Avatar>
                        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                          +{Math.floor(group.members * 0.12)} this week
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <h3 className="text-xl font-bold mb-2">{group.name}</h3>
                      <p className="text-sm text-muted-foreground mb-6 line-clamp-2">{group.description}</p>
                      <div className="flex items-center justify-between mb-6 text-sm">
                        <span className="flex items-center gap-2"><Users className="h-4 w-4 text-blue-600" /><span className="font-medium">{group.members.toLocaleString()}</span></span>
                        <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-emerald-600" />{group.publications}</span>
                      </div>
                      <Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium shadow-lg group-hover:shadow-xl">
                        <Plus className="mr-2 h-4 w-4" /> Join Community
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <CreateGroupModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
      </div>
    </>
  )
}