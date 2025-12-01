"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MessageSquare, Share2, Filter, Calendar, Users, Loader2 } from "lucide-react"
import { publicationAPI, groupAPI, authAPI } from "@/lib/api";
import Link from "next/link";

const upcomingEvents = [
  { name: "AI Ethics Symposium", date: "March 15, 2024" },
  { name: "Quantum Computing Workshop", date: "March 22, 2024" },
  { name: "Machine Learning Conference", date: "April 5, 2024" },
]

export default function FeedPage() {
  const { data: session } = useSession();
  const [publications, setPublications] = useState<any[]>([]);
  const [recommendedGroups, setRecommendedGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch publications
        const pubsData = await publicationAPI.getPublications(session?.accessToken);
        setPublications(pubsData);
        
        // Fetch all groups to find recommended ones (groups user hasn't joined)
        if (session?.accessToken) {
          const allGroups = await groupAPI.getGroups(session.accessToken);
          const userProfile = await authAPI.getProfile(session.accessToken);
          
          // Filter groups user is not a member of
          const suggested = allGroups.filter((group: any) => 
            !group.members.some((member: any) => member.user.id === userProfile.id)
          ).slice(0, 3); // Take first 3 suggestions
          
          setRecommendedGroups(suggested);
        }
      } catch (err: any) {
        console.error("Failed to fetch data:", err);
        setError(err.message || "Failed to load feed data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [session]);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Sidebar */}
          <div className="lg:col-span-3">
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src="/placeholder.svg?height=64&width=64" />
                    <AvatarFallback className="bg-primary text-primary-foreground">JD</AvatarFallback>
                  </Avatar>
                  <h3 className="mt-3 font-semibold text-foreground">Dr. John Doe</h3>
                  <p className="text-xs text-muted-foreground">Stanford University</p>
                </div>
                <div className="mt-6 space-y-2">
                  <Button variant="ghost" className="w-full justify-start text-foreground">
                    Your Profile
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-foreground">
                    Your Publications
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-foreground">
                    Saved Items
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-foreground">
                    Groups
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-6">
            <div className="mb-6 flex items-center justify-between">
              <h1 className="text-3xl font-bold text-foreground">Your Feed</h1>
              <Button variant="outline" className="text-foreground bg-transparent">
                <Filter className="mr-2 h-4 w-4 text-primary" />
                Filter
              </Button>
            </div>

            <div className="space-y-6">
              {loading ? (
                <Card className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </Card>
              ) : error ? (
                <Card className="p-6 text-center">
                  <p className="text-red-500">{error}</p>
                  <p className="text-sm text-muted-foreground mt-2">Make sure Django backend is running on port 8000</p>
                </Card>
              ) : publications.length === 0 ? (
                <Card className="p-6 text-center">
                  <p className="text-muted-foreground">No publications yet. Be the first to publish!</p>
                  <Link href="/publish">
                    <Button className="mt-4">Publish Research</Button>
                  </Link>
                </Card>
              ) : (
                publications.map((pub) => (
                  <Card key={pub.id}>
                    <CardHeader>
                      <Link href={`/paper/${pub.id}`}>
                        <CardTitle className="text-xl text-foreground hover:text-primary cursor-pointer">
                          {pub.title}
                        </CardTitle>
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {pub.authors?.map((a: any) => `${a.user.first_name} ${a.user.last_name}`).join(", ") || pub.user?.username}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <p className="mb-4 text-sm leading-relaxed text-foreground line-clamp-3">
                        {pub.abstract}
                      </p>
                      <div className="flex items-center gap-4">
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                          <MessageSquare className="mr-2 h-4 w-4" />
                          {pub.comment_count || 0} Comments
                        </Button>
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                          <Share2 className="mr-2 h-4 w-4" />
                          Share
                        </Button>
                        <span className="text-xs text-muted-foreground ml-auto">
                          {new Date(pub.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6 lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Recommended Groups</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {recommendedGroups.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No group suggestions available</p>
                ) : (
                  recommendedGroups.map((group: any) => (
                    <div key={group.id} className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-foreground">{group.name}</p>
                        <p className="text-xs text-muted-foreground">
                          <Users className="mr-1 inline h-3 w-3" />
                          {group.members?.length || 0} members
                        </p>
                      </div>
                      <Link href={`/group/${group.id}`}>
                        <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                          View
                        </Button>
                      </Link>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Upcoming Events</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingEvents.map((event, index) => (
                  <div key={index} className="border-b border-border pb-3 last:border-0 last:pb-0">
                    <p className="text-sm font-medium text-foreground">{event.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <Calendar className="mr-1 inline h-3 w-3" />
                      {event.date}
                    </p>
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
