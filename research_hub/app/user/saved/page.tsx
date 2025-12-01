"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { savedAPI, collectionAPI } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import {
  Search, Bookmark, Eye, Share2, Trash2, FileText, Users, Sparkles,
  Bell, Menu, X, Clock, MessageSquare, FolderOpen
} from "lucide-react";

export default function SavedItemsPage() {
  const { data: session } = useSession();
  const [savedPublications, setSavedPublications] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assignment, setAssignment] = useState<Record<number, number | null>>({});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const savedGroups: any[] = [];
  const savedDiscussions: any[] = [];

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken) return;
      
      try {
        setLoading(true);
        
        // Fetch saved publications and collections
        const [pubsData, collectionsData] = await Promise.all([
          savedAPI.getSavedPublications(session.accessToken),
          collectionAPI.getCollections(session.accessToken),
        ]);
        
        setSavedPublications(pubsData || []);
        setCollections(collectionsData || []);
      } catch (err: any) {
        console.error("Failed to fetch data:", err);
        setError(err.message || "Failed to load saved items");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session]);

  const handleUnsave = async (savedId: string) => {
    if (!session?.accessToken) return;
    
    try {
      await savedAPI.unsavePublication(savedId, session.accessToken);
      setSavedPublications(prev => prev.filter(item => item.id !== savedId));
    } catch (err) {
      console.error("Failed to unsave publication:", err);
    }
  };

  const handleAssign = async (savedId: string, collectionId: number | null) => {
    if (!session?.accessToken) return;
    
    try {
      await savedAPI.assignToCollection(savedId, collectionId, session.accessToken);
      
      // Update local state
      setSavedPublications(prev => 
        prev.map(item => 
          item.id === savedId 
            ? { ...item, collection: collections.find(c => c.id === collectionId) || null }
            : item
        )
      );
    } catch (err) {
      console.error("Failed to assign to collection:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 dark:from-slate-950 dark:to-black">
      {/* === Navbar – 100% same as Home/Publications === */}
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
              { name: "Publications", href: "/user/publications", icon: FileText },
              { name: "Collections", href: "/user/saved", icon: Sparkles, active: true },
            ].map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`relative flex items-center gap-2 text-sm font-medium transition-all hover:text-primary ${item.active ? "text-primary font-semibold" : "text-muted-foreground"}`}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
                {item.active && <span className="absolute -bottom-5 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-full" />}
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
              {["Home", "Groups", "Publications", "Collections"].map((name) => (
                <Link key={name} href={name === "Home" ? "/" : `/user/${name.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="block text-lg font-medium hover:text-primary">
                  {name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* === Main Content === */}
      <main className="px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">Saved Items</h1>
            <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">Your bookmarked publications, groups, and discussions — all in one place</p>
          </div>

          <Tabs defaultValue="publications" className="space-y-8">
            <TabsList className="grid w-full grid-cols-3 bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl">
              <TabsTrigger value="publications" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white">
                Publications
              </TabsTrigger>
              <TabsTrigger value="groups">Groups</TabsTrigger>
              <TabsTrigger value="discussions">Discussions</TabsTrigger>
            </TabsList>

            {/* === Publications Tab === */}
            <TabsContent value="publications" className="mt-0">
              <Card className="border-0 shadow-2xl bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl">
                <CardHeader className="border-b border-gray-200/50 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                      Saved Publications ({savedPublications.length})
                    </CardTitle>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                      <Input placeholder="Search saved publications..." className="pl-10 w-full md:w-80 h-11 rounded-xl bg-white/70 dark:bg-gray-800/70 backdrop-blur" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {loading ? (
                    <div className="p-8 text-center text-muted-foreground">Loading saved publications...</div>
                  ) : error ? (
                    <div className="p-8 text-center text-red-500">{error}</div>
                  ) : savedPublications.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">No saved publications yet</div>
                  ) : (
                    <div className="divide-y divide-gray-200/50 dark:divide-gray-800">
                      {savedPublications.map((saved) => (
                        <div key={saved.id} className="group p-6 hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-all duration-200">
                          <div className="flex items-start justify-between gap-6">
                            <div className="flex-1">
                              <Link href={`/paper/${saved.publication?.id || saved.id}`}>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                  {saved.publication?.title || saved.title || "Untitled"}
                                </h3>
                              </Link>
                              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                {saved.publication?.authors || "Unknown Authors"}
                              </p>
                              <div className="mt-3 flex items-center gap-4 text-sm flex-wrap">
                                <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                                  {saved.publication?.field || "General"}
                                </Badge>
                                <span className="flex items-center gap-1 text-muted-foreground">
                                  <Clock className="h-4 w-4" />
                                  Saved {new Date(saved.saved_at).toLocaleDateString()}
                                </span>
                                {saved.collection && (
                                  <Badge variant="outline" className="flex items-center gap-1">
                                    <FolderOpen className="h-3 w-3" />
                                    {saved.collection.name}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline" asChild>
                                  <Link href={`/paper/${saved.publication?.id || saved.id}`}>
                                    <Eye className="mr-2 h-4 w-4" />
                                    View
                                  </Link>
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  className="text-red-600 hover:bg-red-50"
                                  onClick={() => handleUnsave(saved.id.toString())}
                                >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Remove
                                </Button>
                              </div>
                              <Select
                                value={saved.collection?.id?.toString() || "none"}
                                onValueChange={(value) => handleAssign(saved.id, value === "none" ? null : parseInt(value))}
                              >
                                <SelectTrigger className="w-[180px] h-8">
                                  <SelectValue placeholder="Add to collection" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">No collection</SelectItem>
                                  {collections.map((col) => (
                                    <SelectItem key={col.id} value={col.id.toString()}>
                                      {col.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* === Groups Tab === */}
            <TabsContent value="groups">
              <Card className="border-0 shadow-2xl bg-white/70 dark2:bg-gray-900/70 backdrop-blur-2xl">
                <CardHeader className="border-b border-gray-200/50 dark:border-gray-800">
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Saved Groups ({savedGroups.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    {savedGroups.map((group) => (
                      <div key={group.id} className="rounded-xl border border-border p-6 hover:shadow-lg transition-all hover:-translate-y-1">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-bold text-lg">{group.name}</h3>
                            <p className="text-sm text-muted-foreground mt-1">{group.members.toLocaleString()} members</p>
                            <p className="text-xs text-muted-foreground mt-2">Saved {group.savedDate}</p>
                          </div>
                          <Bookmark className="h-6 w-6 text-blue-600 dark:text-blue-400 fill-current" />
                        </div>
                        <div className="flex gap-3">
                          <Button className="flex-1">Visit Group</Button>
                          <Button variant="outline" size="icon">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* === Discussions Tab === */}
            <TabsContent value="discussions">
              <Card className="border-0 shadow-2xl bg-white/70 dark:bg-gray-900/70 backdrop-blur-2xl">
                <CardHeader className="border-b border-gray-200/50 dark:border-gray-800">
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Saved Discussions ({savedDiscussions.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-200/50 dark:divide-gray-800">
                    {savedDiscussions.map((d) => (
                      <div key={d.id} className="p-6 hover:bg-gray-50/70 dark:hover:bg-gray-800/50 transition-all">
                        <div className="flex items-start justify-between gap-6">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {d.title}
                            </h3>
                            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">by {d.author}</p>
                            <div className="mt-3 flex items-center gap-5 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1.5">
                                <MessageSquare className="h-4 w-4" />
                                {d.replies} replies
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" />
                                Saved {d.savedDate}
                              </span>
                            </div>
                          </div>
                          <Bookmark className="h-6 w-6 text-blue-600 dark:text-blue-400 fill-current" />
                        </div>
                        <div className="mt-5 hidden group-hover:flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all">
                          <Button variant="ghost">View Discussion</Button>
                          <Button variant="ghost" className="text-red-600">Remove</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* === Footer – identical to others === */}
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