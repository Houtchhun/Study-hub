"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Download,
  Share2,
  Bookmark,
  ThumbsUp,
  MessageSquare,
  Eye,
  FileText,
  Code,
  Database,
  ExternalLink,
  Loader2,
} from "lucide-react"
import { Discussion } from "@/components/discussion"
import { publicationAPI, commentAPI, reviewAPI } from "@/lib/api"

export default function PaperDetailPage() {
  const params = useParams()
  const { data: session } = useSession()
  const [publication, setPublication] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const pubId = params.id as string
        
        // Fetch publication details
        const pubData = await publicationAPI.getPublication(pubId, session?.accessToken)
        setPublication(pubData)
        
        // Fetch comments
        const commentsData = await commentAPI.getComments(session?.accessToken)
        setComments(commentsData.filter((c: any) => c.publication === parseInt(pubId)))
        
        // Fetch reviews
        const reviewsData = await reviewAPI.getReviews(session?.accessToken)
        setReviews(reviewsData.filter((r: any) => r.publication === parseInt(pubId)))
      } catch (err: any) {
        console.error("Failed to fetch paper details:", err)
        setError(err.message || "Failed to load paper details")
      } finally {
        setLoading(false)
      }
    }

    if (params.id) {
      fetchData()
    }
  }, [params.id, session])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !publication) {
    return (
      <div className="min-h-screen bg-background p-8">
        <Card className="max-w-2xl mx-auto p-6 text-center">
          <p className="text-red-500">{error || "Publication not found"}</p>
          <p className="text-sm text-muted-foreground mt-2">Make sure Django backend is running on port 8000</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-4 flex flex-wrap gap-2">
            {publication.keywords?.split(',').map((keyword: string, i: number) => (
              <Badge key={i} variant={i === 0 ? "default" : "outline"}>
                {keyword.trim()}
              </Badge>
            ))}
          </div>

          <h1 className="mb-4 text-4xl font-bold text-foreground">
            {publication.title}
          </h1>

          <div className="mb-6 flex flex-wrap items-center gap-4">
            {publication.authors?.map((author: any, i: number) => (
              <div key={i} className="flex items-center gap-2">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {author.user.first_name?.[0]}{author.user.last_name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold text-foreground">
                    {author.user.first_name} {author.user.last_name}
                  </p>
                  <p className="text-sm text-muted-foreground">{author.affiliation || 'No affiliation'}</p>
                </div>
                {i < publication.authors.length - 1 && <Separator orientation="vertical" className="h-10" />}
              </div>
            ))}
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <span>{publication.view_count || 0} views</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              <span>{comments.length} comments</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Published: {new Date(publication.created_at).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {publication.file_url && (
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Download className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            )}
            <Button variant="outline">
              <Bookmark className="mr-2 h-4 w-4" />
              Save
            </Button>
            <Button variant="outline">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-6xl px-6 py-8">
        <Tabs defaultValue="abstract" className="space-y-6">
          <TabsList>
            <TabsTrigger value="abstract">Abstract</TabsTrigger>
            <TabsTrigger value="discussion">Discussion ({comments.length})</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
            {publication.data_url && <TabsTrigger value="data">Data & Code</TabsTrigger>}
          </TabsList>

          <TabsContent value="abstract" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-4 text-2xl font-bold text-foreground">Abstract</h2>
                <p className="leading-relaxed text-foreground whitespace-pre-wrap">
                  {publication.abstract}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="discussion">
            <Discussion comments={comments} publicationId={publication.id} />
          </TabsContent>

          <TabsContent value="reviews">
            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-4 text-2xl font-bold text-foreground">Peer Reviews</h2>
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4 last:border-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold">Rating: {review.rating}/5</span>
                          <Badge>{review.status}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {publication.data_url && (
            <TabsContent value="data">
              <Card>
                <CardContent className="pt-6">
                  <h2 className="mb-4 text-2xl font-bold text-foreground">Supplementary Materials</h2>
                  <div className="space-y-4">
                    {publication.data_url && (
                      <Button variant="outline" className="w-full justify-start">
                        <Database className="mr-2 h-5 w-5" />
                        Download Dataset
                        <ExternalLink className="ml-auto h-4 w-4" />
                      </Button>
                    )}
                    {publication.code_url && (
                      <Button variant="outline" className="w-full justify-start">
                        <Code className="mr-2 h-5 w-5" />
                        View Source Code
                        <ExternalLink className="ml-auto h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </div>
  )
}
