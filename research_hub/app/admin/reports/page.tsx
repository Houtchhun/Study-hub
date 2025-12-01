"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle, X, Eye, Loader2 } from "lucide-react"
import { reportAPI } from "@/lib/api"

export default function ReportedContentPage() {
  const { data: session } = useSession()
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchReports = async () => {
      if (!session?.accessToken) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        const data = await reportAPI.getReports(session.accessToken)
        setReports(data)
      } catch (err: any) {
        console.error("Failed to fetch reports:", err)
        setError(err.message || "Failed to load reports")
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
  }, [session])

  const pendingReports = reports.filter(r => r.status === "pending")
  const resolvedReports = reports.filter(r => r.status === "resolved")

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
          <h1 className="text-3xl font-bold text-foreground">Reported Content</h1>
          <p className="mt-1 text-sm text-muted-foreground">Review and moderate reported content</p>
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

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Reports</p>
                    <p className="text-3xl font-bold text-foreground">{reports.length}</p>
                  </div>
                  <AlertTriangle className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Pending</p>
                    <p className="text-3xl font-bold text-foreground">{pendingReports.length}</p>
                  </div>
                  <Eye className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Resolved Today</p>
                    <p className="text-3xl font-bold text-foreground">12</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-foreground">Recent Reports</CardTitle>
            </CardHeader>
            <CardContent>
              {reports.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No reports found</p>
              ) : (
                <div className="space-y-4">
                  {reports.map((report) => (
                    <div
                      key={report.id}
                      className="rounded-lg border border-border p-5 hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Badge variant={report.status === "pending" ? "default" : "secondary"}>
                            {report.status}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(report.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="mb-3">
                        <p className="font-medium text-foreground">Report #{report.id}</p>
                        <p className="text-sm text-muted-foreground mt-1">{report.reason || "No reason provided"}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="default">
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Resolve
                        </Button>
                        <Button size="sm" variant="outline">
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                        <Button size="sm" variant="destructive">
                          <X className="mr-2 h-4 w-4" />
                          Dismiss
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
