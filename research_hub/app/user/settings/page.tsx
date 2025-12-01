"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { authAPI } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Camera, Save, X, AlertTriangle, Download } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"

export default function SettingsPage() {
  const { data: session } = useSession()
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [interests, setInterests] = useState<string[]>([])
  const [newInterest, setNewInterest] = useState("")

  const [profileVisibility, setProfileVisibility] = useState("public")
  const [dataSharing, setDataSharing] = useState(true)

  useEffect(() => {
    const fetchProfile = async () => {
      if (!session?.accessToken) {
        setLoading(false)
        return
      }

      try {
        const data = await authAPI.getProfile(session.accessToken)
        setProfile(data)
        // Parse research interests if it's a string
        if (data.research_interests) {
          const interestsArray = typeof data.research_interests === 'string' 
            ? data.research_interests.split(',').map((i: string) => i.trim()).filter(Boolean)
            : data.research_interests
          setInterests(interestsArray)
        }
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
    if (!session?.accessToken || !profile) return

    try {
      setSaving(true)
      const updates = {
        ...profile,
        research_interests: interests.join(', ')
      }
      await authAPI.updateProfile(updates, session.accessToken)
      alert("Profile updated successfully!")
    } catch (err: any) {
      console.error("Failed to update profile:", err)
      alert(err.message || "Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  const handleInputChange = (field: string, value: any) => {
    setProfile((prev: any) => ({ ...prev, [field]: value }))
  }

  const addInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()])
      setNewInterest("")
    }
  }

  const removeInterest = (interest: string) => {
    setInterests(interests.filter((i) => i !== interest))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading settings...</p>
      </div>
    )
  }

  if (!session || !profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">Please sign in to access settings</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Profile Settings</h1>
            <p className="text-muted-foreground">Manage your profile information and preferences</p>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="academic">Academic Info</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            {/* Profile Picture */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Picture</CardTitle>
                <CardDescription>Update your profile photo</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-6">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src="/placeholder.svg?height=96&width=96" />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">JD</AvatarFallback>
                  </Avatar>
                  <div className="space-y-2">
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      <Camera className="mr-2 h-4 w-4" />
                      Upload Photo
                    </Button>
                    <p className="text-xs text-muted-foreground">JPG, PNG or GIF. Max size 2MB.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input 
                      id="firstName" 
                      value={profile.first_name || ""} 
                      onChange={(e) => handleInputChange('first_name', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input 
                      id="lastName" 
                      value={profile.last_name || ""} 
                      onChange={(e) => handleInputChange('last_name', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={profile.email || ""} 
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    value={profile.phone_number || ""} 
                    onChange={(e) => handleInputChange('phone_number', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Biography</Label>
                  <Textarea
                    id="bio"
                    rows={4}
                    value={profile.bio || ""}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="academic" className="space-y-6">
            {/* Academic Credentials */}
            <Card>
              <CardHeader>
                <CardTitle>Academic Information</CardTitle>
                <CardDescription>Your academic credentials and affiliation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="affiliation">Institution/Affiliation</Label>
                  <Input 
                    id="affiliation" 
                    value={profile.affiliation || ""} 
                    onChange={(e) => handleInputChange('affiliation', e.target.value)}
                    placeholder="e.g., Stanford University"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Input 
                    id="role" 
                    value={profile.role || ""} 
                    disabled
                    placeholder="Your role in the system"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Research Interests */}
            <Card>
              <CardHeader>
                <CardTitle>Research Interests</CardTitle>
                <CardDescription>Add fields and topics you're interested in</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <Badge key={interest} variant="secondary" className="gap-1">
                      {interest}
                      <button onClick={() => removeInterest(interest)} className="ml-1 hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add research interest..."
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addInterest())}
                  />
                  <Button onClick={addInterest} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* External Profiles */}
            <Card>
              <CardHeader>
                <CardTitle>External Profiles</CardTitle>
                <CardDescription>Link your academic profiles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="orcid">ORCID iD</Label>
                  <Input id="orcid" placeholder="0000-0002-1234-5678" defaultValue="0000-0002-1234-5678" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="scholar">Google Scholar</Label>
                  <Input id="scholar" placeholder="https://scholar.google.com/citations?user=..." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="researchgate">ResearchGate</Label>
                  <Input id="researchgate" placeholder="https://www.researchgate.net/profile/..." />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="privacy" className="space-y-6">
            {/* Profile Visibility */}
            <Card>
              <CardHeader>
                <CardTitle>Profile Visibility</CardTitle>
                <CardDescription>Control who can view your profile and research</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">Public Profile</p>
                    <p className="text-sm text-muted-foreground">Anyone can view your profile and publications</p>
                  </div>
                  <Switch
                    checked={profileVisibility === "public"}
                    onCheckedChange={(checked) => setProfileVisibility(checked ? "public" : "followers")}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">Followers Only</p>
                    <p className="text-sm text-muted-foreground">Only your followers can view your full profile</p>
                  </div>
                  <Switch
                    checked={profileVisibility === "followers"}
                    onCheckedChange={(checked) => setProfileVisibility(checked ? "followers" : "public")}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <p className="font-semibold text-foreground">Private Profile</p>
                    <p className="text-sm text-muted-foreground">Only you can view your profile details</p>
                  </div>
                  <Switch
                    checked={profileVisibility === "private"}
                    onCheckedChange={(checked) => setProfileVisibility(checked ? "private" : "public")}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Data Sharing */}
            <Card>
              <CardHeader>
                <CardTitle>Data Sharing</CardTitle>
                <CardDescription>Help us improve the platform by sharing anonymous usage data</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-accent/50 p-4 border border-border">
                  <p className="text-sm text-foreground mb-3">
                    We collect anonymous usage data to improve our services and understand how researchers use the
                    platform. This data includes page views, feature usage, and interaction patterns. No personal
                    information or research content is shared.
                  </p>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-foreground">Share Anonymous Usage Data</p>
                      <p className="text-sm text-muted-foreground">Help improve the platform for all researchers</p>
                    </div>
                    <Switch checked={dataSharing} onCheckedChange={setDataSharing} />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Management */}
            <Card>
              <CardHeader>
                <CardTitle>Account Management</CardTitle>
                <CardDescription>Manage your account data and preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    <Download className="mr-2 h-4 w-4" />
                    Download Your Data
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    Download a copy of your profile, publications, and activity data
                  </p>
                </div>
                <Separator />
                <div className="space-y-3">
                  <Button variant="destructive" className="w-full justify-start">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Deactivate Account
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    Temporarily deactivate your account. You can reactivate it anytime by logging back in.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update your password to keep your account secure</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current">Current Password</Label>
                  <Input id="current" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new">New Password</Label>
                  <Input id="new" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm">Confirm New Password</Label>
                  <Input id="confirm" type="password" />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline">Cancel</Button>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  )
}
