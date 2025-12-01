"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Eye, Trash2, CheckCircle, XCircle, Ban, FileText, Loader2 } from "lucide-react"
import { publicationAPI, reportAPI } from "@/lib/api"
import Link from "next/link"

export default function ContentManagementPage() {
  const { data: session } = useSession()
  const [publications, setPublications] = useState<any[]>([])
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const [pubs, reps] = await Promise.all([
          publicationAPI.getPublications(session.accessToken),
          reportAPI.getReports(session.accessToken).catch(() => []),
        ])
        setPublications(pubs)
        setReports(reps)
      } catch (err: any) {
        console.error("Failed to fetch content:", err)
        setError(err.message || "Failed to load content")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [session])

  const filteredPublications = publications.filter(pub =>
    pub.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pub.abstract?.toLowerCase().includes(searchTerm.toLowerCase())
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
          <h1 className="text-3xl font-bold text-foreground">Global Content Management</h1>
          <p className="mt-1 text-sm text-muted-foreground">Manage all publications and moderate content</p>
        </div>
        <div className="p-8 space-y-6">
          {error && (
            <Card className="border-red-500">
              <CardContent className="p-4">
                <p className="text-red-500">{error}</p>
                <p className="text-sm text-muted-foreground mt-2">Make sure Django backend is running on port 8000</p>
              </CardContent>
            </Card>
          )}

          {/* Moderation Queue */}
          {reports.length > 0 && (
            <Card className="border-yellow-500">
              <CardHeader>
                <CardTitle className="text-foreground flex items-center gap-2">
                  <FileText className="h-5 w-5 text-yellow-500" />
                  Global Moderation Queue ({reports.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reports.slice(0, 5).map((report) => (
                    <div key={report.id} className="rounded-lg border border-border p-4 hover:bg-accent/50">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">Report #{report.id}</h3>
                          <p className="text-sm text-muted-foreground">{report.reason || "No reason provided"}</p>
                        </div>
                        <Badge variant={report.status === "pending" ? "default" : "secondary"}>
                          {report.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <span>Created: {new Date(report.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="default">
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve
                        </Button>
                        <Button size="sm" variant="outline">
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject
                        </Button>
                        <Button size="sm" variant="destructive">
                          <Ban className="mr-2 h-4 w-4" />
                          Ban Content
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Publications List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-foreground">All Publications ({filteredPublications.length})</CardTitle>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search publications..."
                      className="pl-10 w-80"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredPublications.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No publications found</p>
              ) : (
                <div className="space-y-4">
                  {filteredPublications.map((pub) => (
                    <div
                      key={pub.id}
                      className="rounded-lg border border-border p-4 hover:bg-accent/50"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <Link href={`/paper/${pub.id}`}>
                            <h3 className="font-semibold text-foreground hover:text-primary cursor-pointer">
                              {pub.title}
                            </h3>
                          </Link>
                          <p className="text-sm text-muted-foreground mt-1">
                            {pub.authors?.map((a: any) => `${a.user.first_name} ${a.user.last_name}`).join(", ") || "Unknown author"}
                          </p>
                        </div>
                        <Badge variant="default">Published</Badge>
                      </div>
                      <div className="flex items-center gap-6 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {pub.view_count || 0} views
                        </span>
                        <span>{pub.research_field || "General"}</span>
                        <span>{new Date(pub.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" asChild>
                          <Link href={`/paper/${pub.id}`}>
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
