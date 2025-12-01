import { AdminSidebar } from "@/components/admin-sidebar"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Upload, Plus, X, Database, AlertCircle } from "lucide-react"

const researchFields = [
  "Artificial Intelligence",
  "Physics",
  "Medicine",
  "Environmental Science",
  "Neuroscience",
  "Chemistry",
  "Biology",
  "Mathematics",
]

export default function SettingsPage() {
  return (
    <div className="flex h-screen">
      <AdminSidebar />
      <div className="flex-1 overflow-auto">
        <div className="border-b border-border bg-white px-8 py-6">
          <h1 className="text-3xl font-bold text-foreground">Platform Configuration & Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">Control website structure, appearance, and system tools</p>
        </div>
        <div className="p-8">
          <Tabs defaultValue="website" className="space-y-6">
            <TabsList>
              <TabsTrigger value="website">Website Settings</TabsTrigger>
              <TabsTrigger value="fields">Research Fields</TabsTrigger>
              <TabsTrigger value="users">User Management</TabsTrigger>
              <TabsTrigger value="content">Content Moderation</TabsTrigger>
              <TabsTrigger value="system">System Tools</TabsTrigger>
            </TabsList>

            <TabsContent value="website" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Website Appearance</CardTitle>
                  <CardDescription>Customize the look and feel of your platform</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="site-name">Site Name</Label>
                    <Input id="site-name" defaultValue="Research Hub" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="site-description">Site Description</Label>
                    <Textarea
                      id="site-description"
                      defaultValue="The premier platform for academic research collaboration"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="site-logo">Site Logo</Label>
                    <div className="flex items-center gap-3">
                      <Input id="site-logo" type="file" accept="image/*" />
                      <Button variant="outline" size="sm">
                        <Upload className="mr-2 h-4 w-4" />
                        Upload
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="primary-color">Primary Color</Label>
                    <div className="flex items-center gap-3">
                      <Input id="primary-color" type="color" defaultValue="#0699E2" className="w-20" />
                      <Input defaultValue="#0699E2" className="flex-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Terms & Policies</CardTitle>
                  <CardDescription>Define site-wide rules and policies</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="tos">Terms of Service</Label>
                    <Textarea id="tos" rows={5} placeholder="Enter your terms of service..." />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="privacy">Privacy Policy</Label>
                    <Textarea id="privacy" rows={5} placeholder="Enter your privacy policy..." />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="guidelines">Community Guidelines</Label>
                    <Textarea id="guidelines" rows={5} placeholder="Enter community guidelines..." />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Default Privacy Settings</CardTitle>
                  <CardDescription>Set default privacy options for new users</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Public Profiles by Default</Label>
                      <p className="text-sm text-muted-foreground">New user profiles are public</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Show Email Addresses</Label>
                      <p className="text-sm text-muted-foreground">Display email on public profiles</p>
                    </div>
                    <Switch />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="fields" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Research Field Management</CardTitle>
                  <CardDescription>Define and manage research fields for content categorization</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Current Research Fields</Label>
                    <div className="flex flex-wrap gap-2">
                      {researchFields.map((field) => (
                        <Badge key={field} variant="secondary" className="text-sm py-1 px-3">
                          {field}
                          <button className="ml-2 hover:text-destructive">
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label htmlFor="new-field">Add New Field</Label>
                    <div className="flex gap-2">
                      <Input id="new-field" placeholder="Enter field name..." />
                      <Button className="bg-primary text-primary-foreground">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Field
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">User Management</CardTitle>
                  <CardDescription>Control user registration and permissions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Allow User Registration</Label>
                      <p className="text-sm text-muted-foreground">Enable new users to create accounts</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Require Email Verification</Label>
                      <p className="text-sm text-muted-foreground">Users must verify their email before accessing</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Manual Account Approval</Label>
                      <p className="text-sm text-muted-foreground">Admin must approve new accounts</p>
                    </div>
                    <Switch />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="content" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Content Moderation</CardTitle>
                  <CardDescription>Configure content moderation policies</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Auto-Moderate Comments</Label>
                      <p className="text-sm text-muted-foreground">Automatically flag inappropriate content</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Require Publication Review</Label>
                      <p className="text-sm text-muted-foreground">Admin must approve publications before publishing</p>
                    </div>
                    <Switch />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Reporting System</Label>
                      <p className="text-sm text-muted-foreground">Allow users to report inappropriate content</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="system" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">System Tools</CardTitle>
                  <CardDescription>Manage backups, maintenance, and system logs</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Maintenance Mode</Label>
                      <p className="text-sm text-muted-foreground">Temporarily disable public access</p>
                    </div>
                    <Switch />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Database Backup</Label>
                      <p className="text-sm text-muted-foreground">Last backup: 2 hours ago</p>
                    </div>
                    <Button variant="outline" className="text-primary bg-transparent">
                      <Database className="mr-2 h-4 w-4" />
                      Backup Now
                    </Button>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Error Logs</Label>
                      <p className="text-sm text-muted-foreground">View system error logs and diagnostics</p>
                    </div>
                    <Button variant="outline" className="text-primary bg-transparent">
                      <AlertCircle className="mr-2 h-4 w-4" />
                      View Logs
                    </Button>
                  </div>
                  <Separator />
                  <div className="space-y-2">
                    <Label htmlFor="admin-email">Admin Email</Label>
                    <Input id="admin-email" type="email" defaultValue="admin@researchhub.edu" />
                    <p className="text-sm text-muted-foreground">Receive system notifications and alerts</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-foreground">Notifications</CardTitle>
                  <CardDescription>Manage email notification settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>New User Notifications</Label>
                      <p className="text-sm text-muted-foreground">Notify admins when new users register</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Report Notifications</Label>
                      <p className="text-sm text-muted-foreground">Notify admins of new content reports</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Weekly Summary</Label>
                      <p className="text-sm text-muted-foreground">Send weekly activity summary to admins</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline">Reset to Defaults</Button>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Save Changes</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
