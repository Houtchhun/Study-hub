"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Users, Trash2, Eye, Loader2 } from "lucide-react"
import { groupAPI } from "@/lib/api"
import Link from "next/link"

export default function ManageGroupsPage() {
  const { data: session } = useSession()
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchGroups = async () => {
      if (!session?.accessToken) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const data = await groupAPI.getGroups(session.accessToken)
        setGroups(data)
      } catch (err: any) {
        console.error("Failed to fetch groups:", err)
        setError(err.message || "Failed to load groups")
      } finally {
        setLoading(false)
      }
    }

    fetchGroups()
  }, [session])

  const filteredGroups = groups.filter(group =>
    group.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }
  return (
    <div className="flex h-screen">
      <AdminSidebar />
      <div className="flex-1 overflow-auto">
        <div className="border-b border-border bg-white px-8 py-6">
          <h1 className="text-3xl font-bold text-foreground">Global Group Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Control all research groups and assign administrators</p>
        </div>
        <div className="p-8">
          {error && (
            <Card className="mb-6 border-red-500">
              <CardContent className="p-4">
                <p className="text-red-500">{error}</p>
                <p className="text-sm text-muted-foreground mt-2">Make sure Django backend is running on port 8000</p>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground">Group Directory ({filteredGroups.length})</CardTitle>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search groups..."
                      className="pl-10 w-80"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredGroups.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No groups found</p>
              ) : (
                <div className="space-y-4">
                  {filteredGroups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-lg border border-border p-4 hover:bg-accent/50"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <Link href={`/group/${group.id}`}>
                            <h3 className="font-semibold text-foreground hover:text-primary cursor-pointer">
                              {group.name}
                            </h3>
                          </Link>
                          <p className="text-sm text-muted-foreground mt-1">{group.description}</p>
                        </div>
                        <Badge variant="default">{group.privacy}</Badge>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {group.member_count || 0} members
                        </span>
                        <span>Created: {new Date(group.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/group/${group.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                          </Link>
                        </Button>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
