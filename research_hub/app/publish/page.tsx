"use client"

import type React from "react"

import { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, ChevronRight, Check, FileText, Database, Code, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { publicationAPI } from "@/lib/api"

const steps = [
  { id: 1, name: "Upload Files" },
  { id: 2, name: "Enter Metadata" },
  { id: 3, name: "Review" },
]

export default function PublishResearch() {
  const { data: session } = useSession()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    authors: "",
    affiliations: "",
    keywords: "",
    researchField: "",
    abstract: "",
    publicationDate: "",
    // Supplementary materials
    datasets: [] as File[],
    code: [] as File[],
    supplementary: [] as File[],
    // Main files
    files: [] as File[],
  })

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "files" | "datasets" | "code" | "supplementary",
  ) => {
    if (e.target.files) {
      setFormData({ ...formData, [type]: Array.from(e.target.files) })
    }
  }

  const handleNext = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1)
  }

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    if (!session?.accessToken) {
      setError("You must be logged in to publish")
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const publicationData = {
        title: formData.title,
        abstract: formData.abstract,
        keywords: formData.keywords,
        research_field: formData.researchField,
        publication_date: formData.publicationDate,
        // TODO: Handle file uploads (requires multipart/form-data)
        // For now, just create the publication record
      }

      const result = await publicationAPI.createPublication(publicationData, session.accessToken)
      
      // Redirect to the newly created publication
      router.push(`/paper/${result.id}`)
    } catch (err: any) {
      console.error("Failed to publish:", err)
      setError(err.message || "Failed to publish research")
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-2 text-3xl font-bold text-foreground">Publish New Research</h1>
        <p className="mb-8 text-muted-foreground">
          Submit your research paper with all required metadata and supplementary materials
        </p>

        {/* Stepper */}
        <div className="mb-8 flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-1 items-center">
              <div className="flex items-center">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border-2 font-semibold",
                    currentStep >= step.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-white text-muted-foreground",
                  )}
                >
                  {currentStep > step.id ? <Check className="h-5 w-5" /> : step.id}
                </div>
                <span
                  className={cn(
                    "ml-3 text-sm font-medium",
                    currentStep >= step.id ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {step.name}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={cn("mx-4 h-0.5 flex-1", currentStep > step.id ? "bg-primary" : "bg-border")} />
              )}
            </div>
          ))}
        </div>

        <Card>
          <CardContent className="pt-6">
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* Step 1: Upload Files */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="mb-3 text-lg font-semibold text-foreground">Main Research Paper</h3>
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/20 p-8 text-center">
                    <FileText className="mb-3 h-10 w-10 text-primary" />
                    <h4 className="mb-2 font-semibold text-foreground">Upload Research Paper</h4>
                    <p className="mb-3 text-sm text-muted-foreground">PDF or Word document (Required)</p>
                    <Input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => handleFileChange(e, "files")}
                      className="max-w-xs"
                    />
                  </div>
                  {formData.files.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-foreground">Selected: {formData.files[0].name}</p>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="mb-3 text-lg font-semibold text-foreground">Supplementary Materials (Optional)</h3>
                  <div className="space-y-4">
                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/20 p-6 text-center">
                      <Database className="mb-2 h-8 w-8 text-primary" />
                      <h4 className="mb-1 font-semibold text-foreground text-sm">Datasets</h4>
                      <p className="mb-2 text-xs text-muted-foreground">Raw or processed data files</p>
                      <Input
                        type="file"
                        multiple
                        accept=".csv,.json,.xlsx,.zip"
                        onChange={(e) => handleFileChange(e, "datasets")}
                        className="max-w-xs text-sm"
                      />
                    </div>

                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/20 p-6 text-center">
                      <Code className="mb-2 h-8 w-8 text-primary" />
                      <h4 className="mb-1 font-semibold text-foreground text-sm">Source Code</h4>
                      <p className="mb-2 text-xs text-muted-foreground">Scripts, notebooks, or software</p>
                      <Input
                        type="file"
                        multiple
                        accept=".py,.ipynb,.r,.zip"
                        onChange={(e) => handleFileChange(e, "code")}
                        className="max-w-xs text-sm"
                      />
                    </div>

                    <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/20 p-6 text-center">
                      <Upload className="mb-2 h-8 w-8 text-primary" />
                      <h4 className="mb-1 font-semibold text-foreground text-sm">Additional Files</h4>
                      <p className="mb-2 text-xs text-muted-foreground">Supplementary figures, tables, or documents</p>
                      <Input
                        type="file"
                        multiple
                        onChange={(e) => handleFileChange(e, "supplementary")}
                        className="max-w-xs text-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Enter Metadata */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-foreground">
                    Title <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter clear and concise research title"
                    className="bg-white text-foreground"
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="authors" className="text-foreground">
                      Authors <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="authors"
                      value={formData.authors}
                      onChange={(e) => setFormData({ ...formData, authors: e.target.value })}
                      placeholder="Dr. John Doe, Dr. Jane Smith"
                      className="bg-white text-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="affiliations" className="text-foreground">
                      Affiliations <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="affiliations"
                      value={formData.affiliations}
                      onChange={(e) => setFormData({ ...formData, affiliations: e.target.value })}
                      placeholder="Stanford University, MIT"
                      className="bg-white text-foreground"
                    />
                  </div>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="researchField" className="text-foreground">
                      Research Field/Topic <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={formData.researchField}
                      onValueChange={(value) => setFormData({ ...formData, researchField: value })}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue placeholder="Select primary field" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="computer-science">Computer Science</SelectItem>
                        <SelectItem value="data-science">Data Science</SelectItem>
                        <SelectItem value="artificial-intelligence">Artificial Intelligence</SelectItem>
                        <SelectItem value="quantum-computing">Quantum Computing</SelectItem>
                        <SelectItem value="biotechnology">Biotechnology</SelectItem>
                        <SelectItem value="physics">Physics</SelectItem>
                        <SelectItem value="chemistry">Chemistry</SelectItem>
                        <SelectItem value="mathematics">Mathematics</SelectItem>
                        <SelectItem value="engineering">Engineering</SelectItem>
                        <SelectItem value="medicine">Medicine</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="publicationDate" className="text-foreground">
                      Publication Date <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="publicationDate"
                      type="date"
                      value={formData.publicationDate}
                      onChange={(e) => setFormData({ ...formData, publicationDate: e.target.value })}
                      className="bg-white text-foreground"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="keywords" className="text-foreground">
                    Keywords (5-10 terms) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="keywords"
                    value={formData.keywords}
                    onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                    placeholder="machine learning, neural networks, deep learning, NLP, transformers"
                    className="bg-white text-foreground"
                  />
                  <p className="text-xs text-muted-foreground">
                    Separate keywords with commas for accurate searchability
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="abstract" className="text-foreground">
                    Abstract/Summary <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="abstract"
                    value={formData.abstract}
                    onChange={(e) => setFormData({ ...formData, abstract: e.target.value })}
                    placeholder="Provide a brief overview of the research, methods, and key findings..."
                    rows={10}
                    className="bg-white text-foreground"
                  />
                  <p className="text-xs text-muted-foreground">
                    Include problem statement, methodology, and key findings
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="bg-muted/30 p-4 rounded-lg">
                  <h3 className="text-lg font-bold text-foreground mb-4">Review Your Submission</h3>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-1">Main Paper</h4>
                      {formData.files.length > 0 ? (
                        <p className="text-sm text-muted-foreground">{formData.files[0].name}</p>
                      ) : (
                        <p className="text-sm text-destructive">No file uploaded</p>
                      )}
                    </div>

                    {(formData.datasets.length > 0 ||
                      formData.code.length > 0 ||
                      formData.supplementary.length > 0) && (
                      <div>
                        <h4 className="text-sm font-semibold text-foreground mb-1">Supplementary Materials</h4>
                        <ul className="space-y-1 text-sm text-muted-foreground">
                          {formData.datasets.length > 0 && <li>Datasets: {formData.datasets.length} file(s)</li>}
                          {formData.code.length > 0 && <li>Code: {formData.code.length} file(s)</li>}
                          {formData.supplementary.length > 0 && (
                            <li>Additional: {formData.supplementary.length} file(s)</li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Title</h4>
                  <p className="text-sm text-muted-foreground">{formData.title || "Not provided"}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Authors</h4>
                    <p className="text-sm text-muted-foreground">{formData.authors || "Not provided"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Affiliations</h4>
                    <p className="text-sm text-muted-foreground">{formData.affiliations || "Not provided"}</p>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Research Field</h4>
                    <p className="text-sm text-muted-foreground">{formData.researchField || "Not provided"}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">Publication Date</h4>
                    <p className="text-sm text-muted-foreground">{formData.publicationDate || "Not provided"}</p>
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Keywords</h4>
                  <p className="text-sm text-muted-foreground">{formData.keywords || "Not provided"}</p>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Abstract</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {formData.abstract || "Not provided"}
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-8 flex justify-between">
              <Button
                variant="outline"
                onClick={handleBack}
                disabled={currentStep === 1}
                className="text-foreground bg-transparent"
              >
                Back
              </Button>
              {currentStep < 3 ? (
                <Button onClick={handleNext} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button 
                  onClick={handleSubmit} 
                  disabled={submitting}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    "Publish Research"
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
