"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { groupAPI } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Users,
  Bell,
  Shield,
  FileText,
  MessageSquare,
  Settings,
  UserCheck,
  AlertTriangle,
  Megaphone,
  Lock,
  UserPlus,
  Search,
  Menu,
  X,
  Sparkles,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"

export default function GroupDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const groupId = params.id as string
  
  const [group, setGroup] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [isMember, setIsMember] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [groupPrivacy, setGroupPrivacy] = useState<"public" | "private" | "secret">("public")
  const [defaultTab, setDefaultTab] = useState("about")
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        setLoading(true)
        const data = await groupAPI.getGroup(groupId)
        setGroup(data)
        setGroupPrivacy(data.privacy || "public")
        
        if (session?.user?.email && data.members) {
          const userMember = data.members.find((m: any) => m.email === session.user.email)
          setIsMember(!!userMember)
          setIsAdmin(userMember?.role === "admin" || data.created_by?.email === session.user.email)
        }
        
        setDefaultTab(data.privacy === "public" || isMember ? "feed" : "about")
      } catch (err: any) {
        console.error("Failed to fetch group:", err)
        setError(err.message || "Failed to load group")
      } finally {
        setLoading(false)
      }
    }

    if (groupId) {
      fetchGroup()
    }
  }, [groupId, session])

  const canViewContent = isMember || groupPrivacy === "public"

  return (
    <div className="min-h-screen bg-background">
      {/* === Shared Header === */}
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
              { name: "Collections", href: "/user/saved", icon: Sparkles },
            ].map((item) => (
              <Link key={item.name} href={item.href} className="relative flex items-center gap-2 text-sm font-medium transition-all hover:text-primary text-muted-foreground">
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search anything..." className="w-80 pl-10 h-10 bg-background/70 border-border/50" />
            </div>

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
      {/* Group Header */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex gap-6">
              <Avatar className="h-32 w-32 rounded-full">
                <AvatarImage src="/placeholder.svg?height=128&width=128" />
                <AvatarFallback className="bg-primary text-primary-foreground text-4xl">ML</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Machine Learning Research Group</h1>
                <p className="mt-2 text-muted-foreground max-w-2xl">
                  A community for researchers and practitioners in machine learning and artificial intelligence
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-accent">
                    <Users className="h-4 w-4 text-primary" />
                    <span className="text-sm font-semibold text-foreground">1,247 members</span>
                  </div>
                  <Badge
                    className={
                      groupPrivacy === "public"
                        ? "bg-primary"
                        : groupPrivacy === "private"
                          ? "bg-orange-500"
                          : "bg-red-500"
                    }
                  >
                    {groupPrivacy === "public" ? "Public" : groupPrivacy === "private" ? "Private" : "Secret"} Group
                  </Badge>
                  {isAdmin && (
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      <Shield className="mr-1 h-3 w-3" />
                      Admin
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              {isMember ? (
                <>
                  <Button variant="outline" className="text-primary bg-transparent">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Invite Members
                  </Button>
                  <Button variant="destructive">Leave Group</Button>
                </>
              ) : (
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Users className="mr-2 h-4 w-4" />
                  {groupPrivacy === "private" || groupPrivacy === "secret" ? "Request to Join" : "Join Group"}
                </Button>
              )}
              <Button variant="outline">
                <Bell className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Group Content */}
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {!canViewContent ? (
              // Private/Secret group view for non-members
              <Card className="border-2 border-primary/20">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="rounded-full bg-primary/10 p-6 mb-4">
                    <Lock className="h-12 w-12 text-primary" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    {groupPrivacy === "secret" ? "Secret Group" : "Private Group"}
                  </h2>
                  <p className="text-muted-foreground max-w-md mb-6">
                    {groupPrivacy === "secret"
                      ? "This is a secret group. Only members can view its content and activity."
                      : "This is a private group. You need to be a member to view discussions and publications."}
                  </p>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Request to Join
                  </Button>
                </CardContent>
              </Card>
            ) : (
              // Full content for members or public group viewers
              <Tabs defaultValue={defaultTab} className="space-y-6">
                <TabsList>
                  <TabsTrigger value="feed">Feed</TabsTrigger>
                  <TabsTrigger value="members">Members</TabsTrigger>
                  <TabsTrigger value="about">About</TabsTrigger>
                  {isAdmin && (
                    <TabsTrigger value="admin-dashboard" className="text-primary">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin Panel
                    </TabsTrigger>
                  )}
                </TabsList>

                <TabsContent value="feed" className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Card key={i}>
                      <CardContent className="pt-6">
                        <div className="flex gap-3">
                          <Avatar>
                            <AvatarImage src="/placeholder.svg?height=40&width=40" />
                            <AvatarFallback className="bg-primary text-primary-foreground">JD</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-foreground">Dr. John Doe</p>
                              <span className="text-sm text-muted-foreground">• 2 hours ago</span>
                            </div>
                            <p className="text-foreground mb-3">
                              Just published a new paper on transformer architectures. Would love to hear your thoughts!
                            </p>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <button className="hover:text-primary">12 comments</button>
                              <button className="hover:text-primary">24 likes</button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                {isAdmin && (
                  <TabsContent value="admin-dashboard" className="space-y-6">
                    {/* Member Approval Queue */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <UserCheck className="h-5 w-5 text-primary" />
                          Member Approval Queue
                          <Badge variant="secondary" className="ml-2">
                            3 Pending
                          </Badge>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {[
                            { name: "Dr. Emily Johnson", affiliation: "MIT", date: "2 hours ago" },
                            { name: "Prof. Michael Chen", affiliation: "Stanford University", date: "5 hours ago" },
                            { name: "Dr. Sarah Williams", affiliation: "UC Berkeley", date: "1 day ago" },
                          ].map((request, i) => (
                            <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                              <div className="flex items-center gap-3">
                                <Avatar>
                                  <AvatarImage src="/placeholder.svg?height=40&width=40" />
                                  <AvatarFallback className="bg-primary text-primary-foreground">
                                    {request.name
                                      .split(" ")
                                      .map((n) => n[0])
                                      .join("")}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-semibold text-foreground">{request.name}</p>
                                  <p className="text-sm text-muted-foreground">{request.affiliation}</p>
                                  <p className="text-xs text-muted-foreground mt-1">Requested {request.date}</p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button size="sm" className="bg-primary hover:bg-primary/90">
                                  Approve
                                </Button>
                                <Button size="sm" variant="outline">
                                  Deny
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Create Announcement */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Megaphone className="h-5 w-5 text-primary" />
                          Create Announcement
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium text-foreground">Title</label>
                            <input
                                type="text"
                                placeholder="Announcement title..."
                                aria-label="Announcement title"
                                className="mt-1 w-full px-3 py-2 border rounded-md"
                              />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground">Message</label>
                            <textarea
                              placeholder="Write your announcement..."
                              aria-label="Announcement message"
                              rows={4}
                              className="mt-1 w-full px-3 py-2 border rounded-md"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <input type="checkbox" id="pin" className="rounded" />
                            <label htmlFor="pin" className="text-sm text-foreground">
                              Pin this announcement
                            </label>
                          </div>
                          <Button className="bg-primary hover:bg-primary/90">
                            <Megaphone className="mr-2 h-4 w-4" />
                            Post Announcement
                          </Button>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Content Moderation */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5 text-primary" />
                          Recent Activity & Moderation
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {[
                            {
                              type: "discussion",
                              title: "Best practices for training LLMs?",
                              author: "Dr. John Doe",
                              time: "10 min ago",
                              replies: 5,
                            },
                            {
                              type: "post",
                              title: "New paper on transformer architectures",
                              author: "Prof. Sarah Chen",
                              time: "1 hour ago",
                              replies: 12,
                            },
                            {
                              type: "discussion",
                              title: "Question about gradient descent optimization",
                              author: "Dr. Michael Lee",
                              time: "3 hours ago",
                              replies: 8,
                            },
                          ].map((item, i) => (
                            <div
                              key={i}
                              className="flex items-start justify-between p-4 border rounded-lg hover:bg-muted/50"
                            >
                              <div className="flex gap-3 flex-1">
                                <MessageSquare className="h-5 w-5 text-primary mt-1" />
                                <div className="flex-1">
                                  <h4 className="font-semibold text-foreground">{item.title}</h4>
                                  <p className="text-sm text-muted-foreground mt-1">
                                    by {item.author} • {item.time} • {item.replies} replies
                                  </p>
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-destructive hover:text-destructive bg-transparent"
                                >
                                  Delete
                                </Button>
                                <Button size="sm" variant="outline">
                                  Report
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Group Settings */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Settings className="h-5 w-5 text-primary" />
                          Group Settings
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium text-foreground">Group Name</label>
                            <input
                              type="text"
                              defaultValue="Machine Learning Research Group"
                              aria-label="Group name"
                              className="mt-1 w-full px-3 py-2 border rounded-md"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground">Description</label>
                            <textarea
                              defaultValue="A community for researchers and practitioners in machine learning and artificial intelligence"
                              aria-label="Group description"
                              rows={3}
                              className="mt-1 w-full px-3 py-2 border rounded-md"
                            />
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground">Group Type</label>
                            <select aria-label="Group type" className="mt-1 w-full px-3 py-2 border rounded-md">
                              <option>Public</option>
                              <option>Private</option>
                              <option>Invite Only</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-sm font-medium text-foreground">
                              Research Topics (comma-separated)
                            </label>
                            <input
                              type="text"
                              defaultValue="Deep Learning, Neural Networks, Computer Vision, NLP"
                              aria-label="Research topics"
                              className="mt-1 w-full px-3 py-2 border rounded-md"
                            />
                          </div>
                          <Button className="bg-primary hover:bg-primary/90">Save Changes</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                )}

                <TabsContent value="about" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        About This Group
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-foreground mb-2">Description</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          The Machine Learning Research Group is a vibrant community of researchers, academics, and
                          practitioners dedicated to advancing the field of machine learning and artificial
                          intelligence. Our group focuses on cutting-edge research, collaborative projects, and
                          knowledge sharing across various ML domains including deep learning, reinforcement learning,
                          and natural language processing.
                        </p>
                      </div>
                      <Separator />
                      <div>
                        <h3 className="font-semibold text-foreground mb-2">Research Topics</h3>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary">Deep Learning</Badge>
                          <Badge variant="secondary">Neural Networks</Badge>
                          <Badge variant="secondary">Computer Vision</Badge>
                          <Badge variant="secondary">Natural Language Processing</Badge>
                          <Badge variant="secondary">Reinforcement Learning</Badge>
                          <Badge variant="secondary">Transfer Learning</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-primary" />
                        Group Rules
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ol className="space-y-3 text-sm">
                        <li className="flex gap-3">
                          <span className="font-semibold text-primary">1.</span>
                          <div>
                            <p className="font-semibold text-foreground">Be Respectful</p>
                            <p className="text-muted-foreground">
                              Treat all members with respect. No harassment, hate speech, or personal attacks will be
                              tolerated.
                            </p>
                          </div>
                        </li>
                        <li className="flex gap-3">
                          <span className="font-semibold text-primary">2.</span>
                          <div>
                            <p className="font-semibold text-foreground">Stay On Topic</p>
                            <p className="text-muted-foreground">
                              Keep discussions relevant to machine learning research and related topics. Off-topic posts
                              may be removed.
                            </p>
                          </div>
                        </li>
                        <li className="flex gap-3">
                          <span className="font-semibold text-primary">3.</span>
                          <div>
                            <p className="font-semibold text-foreground">No Spam or Self-Promotion</p>
                            <p className="text-muted-foreground">
                              Excessive self-promotion or spam is not allowed. Share your work, but be mindful of the
                              community.
                            </p>
                          </div>
                        </li>
                        <li className="flex gap-3">
                          <span className="font-semibold text-primary">4.</span>
                          <div>
                            <p className="font-semibold text-foreground">Cite Your Sources</p>
                            <p className="text-muted-foreground">
                              When sharing research or ideas, always provide proper citations and give credit where it's
                              due.
                            </p>
                          </div>
                        </li>
                        <li className="flex gap-3">
                          <span className="font-semibold text-primary">5.</span>
                          <div>
                            <p className="font-semibold text-foreground">Constructive Feedback</p>
                            <p className="text-muted-foreground">
                              Provide constructive criticism and feedback. Help others learn and grow in their research.
                            </p>
                          </div>
                        </li>
                      </ol>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="publications">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="border-b pb-4 last:border-0">
                            <h3 className="font-semibold text-foreground hover:text-primary cursor-pointer">
                              Deep Learning Approaches for Image Classification
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1">
                              Dr. John Doe, Dr. Sarah Chen • March 2024
                            </p>
                            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                              This paper presents novel deep learning techniques for improving image classification
                              accuracy...
                            </p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="discussions">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="flex gap-4 border-b pb-4 last:border-0">
                            <MessageSquare className="h-5 w-5 text-primary mt-1" />
                            <div className="flex-1">
                              <h3 className="font-semibold text-foreground hover:text-primary cursor-pointer">
                                Best practices for training large language models?
                              </h3>
                              <p className="text-sm text-muted-foreground mt-1">
                                Started by Dr. Michael Chen • 24 replies • 2 hours ago
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="members">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>Group Members</CardTitle>
                        {isAdmin && (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Search members..."
                              className="px-3 py-1 text-sm border rounded-md"
                            />
                            <select aria-label="Member filter" className="px-3 py-1 text-sm border rounded-md">
                              <option>All Members</option>
                              <option>Admins</option>
                              <option>Recent Joins</option>
                            </select>
                          </div>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {[
                          { name: "Dr. John Doe", affiliation: "Stanford University", role: "Admin" },
                          { name: "Prof. Sarah Chen", affiliation: "MIT", role: "Member" },
                          { name: "Dr. Michael Lee", affiliation: "UC Berkeley", role: "Member" },
                          { name: "Dr. Emily Johnson", affiliation: "Harvard University", role: "Member" },
                        ].map((member, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
                            <Avatar>
                              <AvatarImage src="/placeholder.svg?height=40&width=40" />
                              <AvatarFallback className="bg-primary text-primary-foreground">
                                {member.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <p className="font-semibold text-foreground text-sm">{member.name}</p>
                              <p className="text-xs text-muted-foreground">{member.affiliation}</p>
                              {member.role === "Admin" && (
                                <Badge variant="secondary" className="mt-1 text-xs">
                                  Admin
                                </Badge>
                              )}
                            </div>
                            {isAdmin && member.role !== "Admin" && (
                              <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive">
                                Remove
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Group Admins</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src="/placeholder.svg?height=40&width=40" />
                      <AvatarFallback className="bg-primary text-primary-foreground">AD</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-foreground text-sm">Dr. Admin Name</p>
                      <p className="text-xs text-muted-foreground">Group Admin</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Group Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Members</span>
                  <span className="font-semibold text-foreground">1,247</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Publications</span>
                  <span className="font-semibold text-foreground">342</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Discussions</span>
                  <span className="font-semibold text-foreground">156</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Created</span>
                  <span className="font-semibold text-foreground">Jan 2023</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Related Groups</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3 cursor-pointer hover:bg-muted/50 p-2 rounded">
                    <Avatar className="h-10 w-10 rounded">
                      <AvatarImage src="/placeholder.svg?height=40&width=40" />
                      <AvatarFallback className="bg-primary text-primary-foreground rounded">AI</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground text-sm">AI Research</p>
                      <p className="text-xs text-muted-foreground">842 members</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
