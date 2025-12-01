"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ThumbsUp, MessageSquare } from "lucide-react"

interface Comment {
  id: number
  user: string
  text: string
  timestamp: Date
  likes: number
  replies?: Comment[]
}

const initialComments: Comment[] = [
  {
    id: 1,
    user: "Dr. Michael Chen",
    text: "This is a fascinating approach to the problem. Have you considered applying this methodology to larger datasets?",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    likes: 12,
    replies: [
      {
        id: 2,
        user: "Dr. Sarah Johnson",
        text: "Thank you for the feedback! We're currently working on scaling this to larger datasets and will publish our findings soon.",
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
        likes: 5,
      },
    ],
  },
  {
    id: 3,
    user: "Prof. Lisa Anderson",
    text: "The results section is particularly impressive. Could you share more details about your experimental setup?",
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    likes: 8,
  },
]

function formatTimestamp(date: Date): string {
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffMins < 1) return "Just now"
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`
  return date.toLocaleDateString()
}

export function Discussion() {
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [newComment, setNewComment] = useState("")
  const [replyingTo, setReplyingTo] = useState<number | null>(null)
  const [replyText, setReplyText] = useState("")

  const handlePostComment = () => {
    if (newComment.trim()) {
      const comment: Comment = {
        id: Date.now(),
        user: "Current User",
        text: newComment,
        timestamp: new Date(),
        likes: 0,
      }
      setComments([...comments, comment])
      setNewComment("")
    }
  }

  const handlePostReply = (parentId: number) => {
    if (replyText.trim()) {
      const reply: Comment = {
        id: Date.now(),
        user: "Current User",
        text: replyText,
        timestamp: new Date(),
        likes: 0,
      }
      setComments(
        comments.map((comment) =>
          comment.id === parentId ? { ...comment, replies: [...(comment.replies || []), reply] } : comment,
        ),
      )
      setReplyText("")
      setReplyingTo(null)
    }
  }

  const handleLike = (commentId: number, isReply = false, parentId?: number) => {
    if (isReply && parentId) {
      setComments(
        comments.map((comment) =>
          comment.id === parentId
            ? {
                ...comment,
                replies: comment.replies?.map((reply) =>
                  reply.id === commentId ? { ...reply, likes: reply.likes + 1 } : reply,
                ),
              }
            : comment,
        ),
      )
    } else {
      setComments(
        comments.map((comment) => (comment.id === commentId ? { ...comment, likes: comment.likes + 1 } : comment)),
      )
    }
  }

  return (
    <div className="space-y-6 rounded-lg bg-white p-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-bold text-foreground">Discussion</h2>
        <span className="text-sm text-muted-foreground">({comments.length} comments)</span>
      </div>

      {/* Post Comment */}
      <div className="space-y-3">
        <Textarea
          placeholder="Share your thoughts on this research..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          rows={3}
          className="bg-white text-foreground"
        />
        <Button onClick={handlePostComment} className="bg-primary text-primary-foreground hover:bg-primary/90">
          Post Comment
        </Button>
      </div>

      {/* Comments List */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="space-y-4">
            <div className="flex gap-4">
              <Avatar>
                <AvatarImage src="/placeholder.svg?height=40&width=40" />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {comment.user
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{comment.user}</span>
                  <span className="text-xs text-muted-foreground">{formatTimestamp(comment.timestamp)}</span>
                </div>
                <p className="mt-1 text-sm text-foreground leading-relaxed">{comment.text}</p>
                <div className="mt-2 flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLike(comment.id)}
                    className="h-auto p-0 text-muted-foreground hover:text-primary"
                  >
                    <ThumbsUp className="mr-1 h-3 w-3" />
                    <span className="text-xs">{comment.likes}</span>
                  </Button>
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setReplyingTo(comment.id)}
                    className="h-auto p-0 text-primary"
                  >
                    Reply
                  </Button>
                </div>

                {/* Reply Form */}
                {replyingTo === comment.id && (
                  <div className="mt-3 space-y-2">
                    <Textarea
                      placeholder="Write a reply..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={2}
                      className="bg-white text-foreground"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handlePostReply(comment.id)}
                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                      >
                        Post Reply
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setReplyingTo(null)}
                        className="text-foreground"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="ml-12 space-y-4 border-l-2 border-border pl-4">
                {comment.replies.map((reply) => (
                  <div key={reply.id} className="flex gap-4">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src="/placeholder.svg?height=32&width=32" />
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                        {reply.user
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">{reply.user}</span>
                        <span className="text-xs text-muted-foreground">{formatTimestamp(reply.timestamp)}</span>
                      </div>
                      <p className="mt-1 text-sm text-foreground leading-relaxed">{reply.text}</p>
                      <div className="mt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLike(reply.id, true, comment.id)}
                          className="h-auto p-0 text-muted-foreground hover:text-primary"
                        >
                          <ThumbsUp className="mr-1 h-3 w-3" />
                          <span className="text-xs">{reply.likes}</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
