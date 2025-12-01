"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"
import { userAPI, publicationAPI } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserPlus, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"

export default function UserProfile() {
  const { data: session } = useSession()
  const params = useParams()
  const userId = params.id as string
  
  const [user, setUser] = useState<any>(null)
  const [publications, setPublications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState("publications")

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true)
        const userData = await userAPI.getUser(userId)
        setUser(userData)
        
        const pubs = await userAPI.getUserPublications(userId, session?.accessToken)
        setPublications(pubs || [])
      } catch (err: any) {
        console.error("Failed to fetch user profile:", err)
        setError(err.message || "Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    if (userId) {
      fetchUserProfile()
    }
  }, [userId, session])

  if (loading) {
    return <div className="min-h-screen bg-background p-8 flex items-center justify-center">Loading...</div>
  }

  if (error || !user) {
    return <div className="min-h-screen bg-background p-8 flex items-center justify-center text-red-500">{error || "User not found"}</div>
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Profile Info */}
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-24 w-24">
                    <AvatarImage src={user.profile_picture || "/placeholder.svg?height=96&width=96"} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                      {user.first_name?.[0]}{user.last_name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="mt-4 text-2xl font-bold text-primary">
                    {user.first_name} {user.last_name}
                  </h2>
                  <p className="text-sm text-muted-foreground">{user.affiliation || "Research Hub Member"}</p>
                  <Button className="mt-4 w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Follow
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Research Interests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <span key={interest} className="rounded-full bg-muted px-3 py-1 text-sm text-foreground">
                      {interest}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Tabs */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="pt-6">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger
                      value="publications"
                      className={cn("data-[state=active]:bg-primary data-[state=active]:text-primary-foreground")}
                    >
                      Publications
                    </TabsTrigger>
                    <TabsTrigger
                      value="activity"
                      className={cn("data-[state=active]:bg-primary data-[state=active]:text-primary-foreground")}
                    >
                      Activity
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="publications" className="mt-6 space-y-6">
                    {publications.map((pub, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <CardTitle className="text-lg text-foreground">{pub.title}</CardTitle>
                          <p className="text-sm text-muted-foreground">{pub.authors}</p>
                        </CardHeader>
                        <CardContent>
                          <p className="mb-2 text-sm text-foreground">{pub.abstract}</p>
                          <p className="text-xs text-muted-foreground">{pub.date}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </TabsContent>

                  <TabsContent value="activity" className="mt-6 space-y-4">
                    {activities.map((activity, index) => (
                      <div key={index} className="flex items-start gap-3 border-b border-border pb-4 last:border-0">
                        <MessageSquare className="mt-1 h-5 w-5 text-primary" />
                        <div className="flex-1">
                          <p className="text-sm text-foreground">{activity.action}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
