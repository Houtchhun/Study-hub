"use client"

import type React from "react"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Upload, X } from "lucide-react"

interface CreateGroupModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateGroupModal({ open, onOpenChange }: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState("")
  const [description, setDescription] = useState("")
  const [privacy, setPrivacy] = useState("public")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeAvatar = () => {
    setAvatarFile(null)
    setAvatarPreview(null)
  }

  const handleCreate = () => {
    // Handle group creation logic here
    console.log("[v0] Creating group:", { groupName, description, privacy, avatarFile })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-white">
        <DialogHeader>
          <DialogTitle className="text-foreground">Create New Group</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Create a research group to collaborate with other researchers
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-4">
          {/* Group Name */}
          <div className="space-y-2">
            <Label htmlFor="groupName" className="text-foreground">
              Group Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="groupName"
              placeholder="Enter group name..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-foreground">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Describe your group's purpose and focus..."
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 150))}
              maxLength={150}
              rows={3}
            />
            <p className="text-xs text-muted-foreground text-right">{description.length}/150 characters</p>
          </div>

          {/* Group Avatar */}
          <div className="space-y-2">
            <Label className="text-foreground">Group Avatar</Label>
            {avatarPreview ? (
              <div className="relative inline-block">
                <img
                  src={avatarPreview || "/placeholder.svg"}
                  alt="Avatar preview"
                  className="h-24 w-24 rounded-lg object-cover"
                />
                <button
                  onClick={removeAvatar}
                  className="absolute -top-2 -right-2 rounded-full bg-destructive text-white p-1 hover:bg-destructive/90"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="avatar-upload"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:bg-accent/50 transition-colors"
              >
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Click to upload group avatar</p>
                <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Privacy Setting */}
          <div className="space-y-3">
            <Label className="text-foreground">Privacy Setting</Label>
            <RadioGroup value={privacy} onValueChange={setPrivacy}>
              <div className="flex items-start space-x-3 rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors">
                <RadioGroupItem value="public" id="public" className="mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor="public" className="font-semibold text-foreground cursor-pointer">
                    Public
                  </Label>
                  <p className="text-sm text-muted-foreground">Anyone can view and join this group</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors">
                <RadioGroupItem value="private" id="private" className="mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor="private" className="font-semibold text-foreground cursor-pointer">
                    Private
                  </Label>
                  <p className="text-sm text-muted-foreground">Anyone can view, but must request to join</p>
                </div>
              </div>
              <div className="flex items-start space-x-3 rounded-lg border border-border p-4 hover:bg-accent/50 transition-colors">
                <RadioGroupItem value="secret" id="secret" className="mt-0.5" />
                <div className="flex-1">
                  <Label htmlFor="secret" className="font-semibold text-foreground cursor-pointer">
                    Secret
                  </Label>
                  <p className="text-sm text-muted-foreground">Only members can view and access this group</p>
                </div>
              </div>
            </RadioGroup>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleCreate}
            disabled={!groupName.trim()}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Create Group
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
