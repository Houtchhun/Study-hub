"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { authAPI } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Mail,
  Building2,
  Link as LinkIcon,
  Calendar,
  Edit3,
  GraduationCap,
  Save,
  X,
  Upload,
  TrendingUp,
  Eye,
  Sparkles,
  ArrowRight,
  Users,
  FileText,
  Globe,
  LogIn,
  Bell,
  Menu,
  Search,
} from "lucide-react"

export default function YourProfilePage() {
  const { data: session } = useSession()
  const [isEditing, setIsEditing] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  
  // Profile picture state
  const [profilePic, setProfilePic] = useState<string>("/profile")

  // All other profile data
  const [name, setName] = useState("")
  const [title, setTitle] = useState("")
  const [bio, setBio] = useState("")

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.accessToken) return
      
      try {
        setLoading(true)
        const profile = await authAPI.getProfile(session.accessToken)
        setName(profile.first_name + " " + profile.last_name)
        setTitle(profile.bio?.split("\n")[0] || "")
        setBio(profile.bio || "")
      } catch (err: any) {
        console.error("Failed to fetch profile:", err)
        setError(err.message || "Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [session])

  const handleSave = async () => {
    if (!session?.accessToken) return
    
    try {
      setSaving(true)
      await authAPI.updateProfile({
        bio: bio,
        first_name: name.split(" ")[0],
        last_name: name.split(" ").slice(1).join(" ")
      }, session.accessToken)
      setIsEditing(false)
    } catch (err) {
      console.error("Failed to save profile:", err)
      setError("Failed to save profile")
    } finally {
      setSaving(false)
    }
  }
  
  const [institution, setInstitution] = useState("Royal University of Phnom Penh")
  const [email, setEmail] = useState("sokha@rupp.edu.kh")
  const [website, setWebsite] = useState("sokha-heng.github.io")
  const [education, setEducation] = useState("Ph.D. Computer Science, Tokyo Institute of Technology")
  const [position, setPosition] = useState("Senior Lecturer & AI Research Lead, RUPP")
  const [orcid, setOrcid] = useState("0000-0002-1825-0097")
  const [googleScholar, setGoogleScholar] = useState("https://scholar.google.com/citations?user=...")
  const [researchGate, setResearchGate] = useState("https://www.researchgate.net/profile/Sokha-Heng")
  const [interests, setInterests] = useState(["Khmer NLP", "Computer Vision", "AI Ethics", "Sustainable AI", "Digital Humanities"])

  // Handle image upload
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfilePic(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSearch = (q?: string) => {
    const query = (q ?? searchQuery).trim()
    if (!query) return
    setMobileSearchOpen(false)
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950">
      {/* Site Header */}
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
              { name: "Groups", href: "/user/groups", icon: Users },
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
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSearch() }}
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

        {/* Mobile Search Overlay */}
        {mobileSearchOpen && (
          <div className="md:hidden border-t border-border/60 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <Input
                autoFocus
                placeholder="Search papers, authors..."
                className="pl-3 h-10 flex-1"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleSearch() }}
              />
              <Button variant="ghost" onClick={() => setMobileSearchOpen(false)} aria-label="Close search"><X /></Button>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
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

      <div className="mx-auto max-w-6xl px-6 py-12">
        {/* Header */}
        <div className="mb-12 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Your Profile</h1>
            <p className="mt-2 text-lg text-gray-600 dark:text-gray-400">
              {isEditing ? "Edit your information and photo" : "Your academic profile"}
            </p>
          </div>

          <div className="flex gap-4">
            {isEditing ? (
              <>
                <Button variant="outline" size="lg" onClick={() => setIsEditing(false)}>
                  <X className="mr-2 h-5 w-5" /> Cancel
                </Button>
                <Button size="lg" onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
                  <Save className="mr-2 h-5 w-5" /> Save Changes
                </Button>
              </>
            ) : (
              <Button size="lg" onClick={() => setIsEditing(true)}>
                <Edit3 className="mr-2 h-5 w-5" /> Edit Profile
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Side */}
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-8 text-center">
                <div className="relative inline-block group">
                  <Avatar className="h-40 w-40 ring-4 ring-gray-200 dark:ring-slate-700">
                    <AvatarImage src={profilePic} alt="Sokha" />
                    <AvatarFallback className="bg-blue-600 text-white text-5xl font-medium">
                      KH
                    </AvatarFallback>
                  </Avatar>

                  {/* Photo Upload Button - Only in edit mode */}
                  {isEditing && (
                    <label className="absolute bottom-4 right-4 cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white dark:bg-slate-800 shadow-lg border-2 border-dashed border-gray-400 hover:border-blue-500 transition-all">
                        <Upload className="h-6 w-6 text-gray-600" />
                      </div>
                    </label>
                  )}
                </div>

                {/* Name & Title */}
                <div className="mt-6 space-y-3">
                  {isEditing ? (
                    <>
                      <Input value={name} onChange={(e) => setName(e.target.value)} className="text-center text-2xl font-bold h-12" />
                      <Input value={title} onChange={(e) => setTitle(e.target.value)} className="text-center text-lg h-10" />
                    </>
                  ) : (
                    <>
                      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{name}</h2>
                      <p className="text-xl text-gray-600 dark:text-gray-400">{title}</p>
                    </>
                  )}
                </div>

                <div className="mt-4 flex justify-center gap-3">
                  <Badge className="bg-green-600 text-white">Verified</Badge>
                  <Badge variant="outline">Cambodia</Badge>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-6 border-t pt-8">
                  <div><p className="text-3xl font-bold">156</p><p className="text-sm text-gray-600 dark:text-gray-400">Publications</p></div>
                  <div><p className="text-3xl font-bold">3.8k</p><p className="text-sm text-gray-600 dark:text-gray-400">Citations</p></div>
                  <div><p className="text-3xl font-bold">12</p><p className="text-sm text-gray-600 dark:text-gray-400">Groups</p></div>
                </div>
              </CardContent>
            </Card>

            {/* Contact & Interests - same as before */}
            <Card>
              <CardHeader><h3 className="font-semibold">Contact Information</h3></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Building2 className="h-5 w-5 text-gray-500" />
                  {isEditing ? <Input value={institution} onChange={(e) => setInstitution(e.target.value)} /> : <span>{institution}, Cambodia</span>}
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-gray-500" />
                  {isEditing ? <Input value={email} onChange={(e) => setEmail(e.target.value)} type="email" /> : <span>{email}</span>}
                </div>
                <Separator />
                <div className="flex items-center gap-3">
                  <LinkIcon className="h-5 w-5 text-gray-500" />
                  {isEditing ? <Input value={website} onChange={(e) => setWebsite(e.target.value)} /> : <span>{website}</span>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><h3 className="font-semibold">Research Interests</h3></CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {interests.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="pr-2">
                      {tag}
                      {isEditing && (
                        <button onClick={() => setInterests(interests.filter((_, idx) => idx !== i))} className="ml-2 hover:text-red-600">×</button>
                      )}
                    </Badge>
                  ))}
                  {isEditing && (
                    <Input 
                      placeholder="+ Add interest"
                      className="h-9 w-40"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.currentTarget.value.trim()) {
                          setInterests([...interests, e.currentTarget.value.trim()])
                          e.currentTarget.value = ""
                        }
                      }}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - same as before */}
          <div className="lg:col-span-2 space-y-8">
            {/* Biography, Education, Links - unchanged */}
            <Card>
              <CardHeader><h3 className="text-xl font-semibold">Biography</h3></CardHeader>
              <CardContent>
                <Textarea rows={8} value={bio} onChange={(e) => setBio(e.target.value)} readOnly={!isEditing} className="resize-none" />
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader><h3 className="font-semibold flex items-center gap-2"><GraduationCap className="h-5 w-5" /> Education</h3></CardHeader>
                <CardContent><Input value={education} onChange={(e) => setEducation(e.target.value)} readOnly={!isEditing} /></CardContent>
              </Card>
              <Card>
                <CardHeader><h3 className="font-semibold">Current Position</h3></CardHeader>
                <CardContent><Input value={position} onChange={(e) => setPosition(e.target.value)} readOnly={!isEditing} /></CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader><h3 className="text-xl font-semibold">Academic Profiles</h3></CardHeader>
              <CardContent className="space-y-5">
                <div><Label>ORCID iD</Label><Input value={orcid} onChange={(e) => setOrcid(e.target.value)} readOnly={!isEditing} className="font-mono mt-2" /></div>
                <div><Label>Google Scholar</Label><Input value={googleScholar} onChange={(e) => setGoogleScholar(e.target.value)} readOnly={!isEditing} className="mt-2" /></div>
                <div><Label>ResearchGate</Label><Input value={researchGate} onChange={(e) => setResearchGate(e.target.value)} readOnly={!isEditing} className="mt-2" /></div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-16 text-center text-gray-600 dark:text-gray-400">
          <p>Made with passion in Phnom Penh, Cambodia • November 16, 2025</p>
        </div>
      </div>

      {/* Site Footer */}
      <footer className="bg-gradient-to-b from-slate-950 to-black text-slate-400 border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">R</div>
                <h3 className="text-2xl font-bold text-white">Research Hub</h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-500">The modern home for academic discovery. Open access, real-time collaboration, and AI-powered insights.</p>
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