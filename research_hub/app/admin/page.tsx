"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, FileText, UsersRound, Flag, TrendingUp, Activity, AlertTriangle, CheckCircle, Loader2 } from "lucide-react"
import Link from "next/link"
import { userAPI, publicationAPI, groupAPI, reportAPI } from "@/lib/api"

const analyticsData = [
  { label: "New Users This Week", value: "342", icon: Users },
  { label: "Daily Active Users", value: "4,821", icon: Activity },
  { label: "New Uploads This Month", value: "1,234", icon: FileText },
  { label: "Moderation Queue", value: "45", icon: Flag },
]

const topGroups = [
  { name: "AI Research Collective", members: 1243, activity: "Very High" },
  { name: "Quantum Computing Forum", members: 856, activity: "High" },
  { name: "Climate Science Network", members: 2104, activity: "High" },
  { name: "Biomedical Engineering Hub", members: 1567, activity: "Medium" },
  { name: "Neuroscience Research Group", members: 934, activity: "Medium" },
]

const recentActivity = [
  { user: "Dr. Sarah Johnson", action: "Published a new paper", time: "2 hours ago" },
  { user: "Prof. Michael Chen", action: "Joined the AI Research group", time: "4 hours ago" },
  { user: "Dr. Emily Rodriguez", action: "Commented on a publication", time: "5 hours ago" },
  { user: "Dr. James Wilson", action: "Reported inappropriate content", time: "6 hours ago" },
  { user: "Prof. Lisa Anderson", action: "Updated their profile", time: "8 hours ago" },
]

const alerts = [
  { type: "warning", message: "High number of pending reports (23)", action: "Review Reports", link: "/admin/reports" },
  { type: "info", message: "System backup completed successfully", action: "View Logs", link: "/admin/settings" },
  { type: "warning", message: "5 groups pending approval", action: "Review Groups", link: "/admin/groups" },
]

export default function AdminDashboard() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<any[]>([])
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.accessToken) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        
        // Fetch all data in parallel
        const [users, publications, groupsData, reports] = await Promise.all([
          userAPI.getUsers(session.accessToken).catch(() => []),
          publicationAPI.getPublications(session.accessToken).catch(() => []),
          groupAPI.getGroups(session.accessToken).catch(() => []),
          reportAPI.getReports(session.accessToken).catch(() => []),
        ])

        // Calculate stats
        setStats([
          { name: "Total Users", value: users.length.toString(), change: "+12%", icon: Users, trend: "up" },
          { name: "Total Publications", value: publications.length.toString(), change: "+8%", icon: FileText, trend: "up" },
          { name: "Active Groups", value: groupsData.length.toString(), change: "+5%", icon: UsersRound, trend: "up" },
          { name: "Pending Reports", value: reports.length.toString(), change: "-15%", icon: Flag, trend: "down" },
        ])

        // Sort groups by member count
        const sortedGroups = groupsData
          .sort((a: any, b: any) => (b.member_count || 0) - (a.member_count || 0))
          .slice(0, 5)
        setGroups(sortedGroups)
      } catch (err: any) {
        console.error("Failed to fetch admin data:", err)
        setError(err.message || "Failed to load admin data")
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [session])

  const analyticsData = [
    { label: "New Users This Week", value: "0", icon: Users },
    { label: "Daily Active Users", value: "0", icon: Activity },
    { label: "New Uploads This Month", value: "0", icon: FileText },
    { label: "Moderation Queue", value: "0", icon: Flag },
  ]

  const recentActivity = [
    { user: "System", action: "Dashboard loaded", time: "Just now" },
  ]

  const alerts = stats.find(s => s.name === "Pending Reports" && parseInt(s.value) > 0)
    ? [{ type: "warning", message: `${stats.find(s => s.name === "Pending Reports")?.value} pending reports`, action: "Review Reports", link: "/admin/reports" }]
    : []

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
          <h1 className="text-3xl font-bold text-foreground">System Admin Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">Platform overview and health monitoring</p>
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

          {alerts.length > 0 && (
            <div className="mb-6 space-y-3">
              {alerts.map((alert, index) => (
                <Card key={index} className={alert.type === "warning" ? "border-yellow-500" : "border-primary"}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      {alert.type === "warning" ? (
                        <AlertTriangle className="h-5 w-5 text-yellow-500" />
                      ) : (
                        <CheckCircle className="h-5 w-5 text-primary" />
                      )}
                      <span className="text-sm font-medium text-foreground">{alert.message}</span>
                    </div>
                    <Button asChild size="sm" variant="outline" className="text-primary bg-transparent">
                      <Link href={alert.link}>{alert.action}</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.name}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-foreground">{stat.name}</CardTitle>
                  <stat.icon className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                  <div className="flex items-center gap-1 mt-1">
                    <TrendingUp className={`h-4 w-4 ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`} />
                    <span className={`text-sm ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`}>
                      {stat.change}
                    </span>
                    <span className="text-sm text-muted-foreground">from last month</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-bold text-foreground mb-4">Analytics Overview</h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {analyticsData.map((item) => (
                <Card key={item.label}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{item.label}</p>
                        <p className="text-2xl font-bold text-foreground mt-1">{item.value}</p>
                      </div>
                      <item.icon className="h-8 w-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Top 5 Most Active Groups</CardTitle>
              </CardHeader>
              <CardContent>
                {groups.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No groups found</p>
                ) : (
                  <div className="space-y-4">
                    {groups.map((group, index) => (
                      <div
                        key={group.id}
                        className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0"
                      >
                        <div>
                          <p className="font-medium text-foreground">{group.name}</p>
                          <p className="text-sm text-muted-foreground">{group.member_count || 0} members</p>
                        </div>
                        <span className="text-sm font-medium text-primary">
                          {group.privacy}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-foreground">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium text-foreground">{activity.user}</p>
                        <p className="text-sm text-muted-foreground">{activity.action}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-bold text-foreground mb-4">Quick Navigation</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Button asChild variant="outline" className="h-auto flex-col items-start p-4 text-left bg-transparent">
                <Link href="/admin/content">
                  <FileText className="h-6 w-6 text-primary mb-2" />
                  <span className="font-semibold text-foreground">Content Management</span>
                  <span className="text-sm text-muted-foreground">Manage all publications</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto flex-col items-start p-4 text-left bg-transparent">
                <Link href="/admin/users">
                  <Users className="h-6 w-6 text-primary mb-2" />
                  <span className="font-semibold text-foreground">User Management</span>
                  <span className="text-sm text-muted-foreground">Manage user accounts</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto flex-col items-start p-4 text-left bg-transparent">
                <Link href="/admin/groups">
                  <UsersRound className="h-6 w-6 text-primary mb-2" />
                  <span className="font-semibold text-foreground">Group Management</span>
                  <span className="text-sm text-muted-foreground">Oversee research groups</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto flex-col items-start p-4 text-left bg-transparent">
                <Link href="/admin/settings">
                  <Activity className="h-6 w-6 text-primary mb-2" />
                  <span className="font-semibold text-foreground">Platform Settings</span>
                  <span className="text-sm text-muted-foreground">Configure system</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
