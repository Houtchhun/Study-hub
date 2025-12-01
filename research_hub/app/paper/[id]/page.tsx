"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { publicationAPI, commentAPI, savedAPI } from "@/lib/api"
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
} from "lucide-react"
import { Discussion } from "@/components/discussion"

export default function PaperDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const paperId = params.id as string
  
  const [publication, setPublication] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [isSaved, setIsSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchPaper = async () => {
      try {
        setLoading(true)
        const data = await publicationAPI.getPublication(paperId)
        setPublication(data)
      } catch (err: any) {
        console.error("Failed to fetch publication:", err)
        setError(err.message || "Failed to load publication")
      } finally {
        setLoading(false)
      }
    }

    if (paperId) {
      fetchPaper()
    }
  }, [paperId])

  const handleSave = async () => {
    if (!session?.accessToken || !publication) return
    
    try {
      if (isSaved) {
        // Unsave logic would need the saved ID - skip for now
        setIsSaved(false)
      } else {
        await savedAPI.savePublication(publication.id.toString(), session.accessToken)
        setIsSaved(true)
      }
    } catch (err) {
      console.error("Failed to save publication:", err)
    }
  }

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading publication...</div>
  }

  if (error || !publication) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-red-500">{error || "Publication not found"}</div>
  }
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-white">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-4 flex flex-wrap gap-2">
            <Badge className="bg-primary text-primary-foreground">{publication.field || "Research"}</Badge>
            {publication.tags?.map((tag: string, i: number) => (
              <Badge key={i} variant="outline">{tag}</Badge>
            ))}
          </div>

          <h1 className="mb-4 text-4xl font-bold text-foreground">
            {publication.title}
          </h1>

          <div className="mb-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar className="h-10 w-10">
                <AvatarImage src={publication.author?.profile_picture} />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {publication.author?.first_name?.[0]}{publication.author?.last_name?.[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-foreground">
                  {publication.author?.first_name} {publication.author?.last_name}
                </p>
                <p className="text-sm text-muted-foreground">{publication.author?.affiliation || "Research Hub"}</p>
              </div>
            </div>
            <Separator orientation="vertical" className="h-10" />
            <div className="flex items-center gap-2">
              <Avatar className="h-10 w-10">
                <AvatarImage src="/placeholder.svg?height=40&width=40" />
                <AvatarFallback className="bg-primary text-primary-foreground">SC</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-foreground">Dr. Sarah Chen</p>
                <p className="text-sm text-muted-foreground">MIT, AI Research Lab</p>
              </div>
            </div>
          </div>

          <div className="mb-6 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              <span>2,847 views</span>
            </div>
            <div className="flex items-center gap-2">
              <ThumbsUp className="h-4 w-4 text-primary" />
              <span>342 likes</span>
            </div>
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              <span>28 comments</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Published: March 15, 2024</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
            <Button variant="outline">
              <ThumbsUp className="mr-2 h-4 w-4" />
              Like
            </Button>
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
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Abstract */}
            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-4 text-2xl font-bold text-foreground">Abstract</h2>
                <p className="leading-relaxed text-foreground">
                  Natural Language Understanding (NLU) has witnessed remarkable progress with the advent of deep
                  learning techniques. This comprehensive survey examines the evolution of deep learning approaches in
                  NLU, from early recurrent neural networks to modern transformer-based architectures. We analyze key
                  developments including attention mechanisms, pre-training strategies, and transfer learning
                  methodologies that have revolutionized the field. Our study covers major benchmarks, evaluation
                  metrics, and practical applications across various NLU tasks such as sentiment analysis, named entity
                  recognition, and question answering. We also discuss current challenges, including model
                  interpretability, computational efficiency, and ethical considerations. Finally, we outline promising
                  future research directions that could further advance the state-of-the-art in natural language
                  understanding.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <Tabs defaultValue="introduction" className="w-full">
                  <TabsList className="grid w-full grid-cols-5 bg-muted">
                    <TabsTrigger value="introduction">Introduction</TabsTrigger>
                    <TabsTrigger value="literature">Literature</TabsTrigger>
                    <TabsTrigger value="methodology">Methodology</TabsTrigger>
                    <TabsTrigger value="results">Results</TabsTrigger>
                    <TabsTrigger value="discussion">Discussion</TabsTrigger>
                  </TabsList>

                  <TabsContent value="introduction" className="mt-6 space-y-4">
                    <h2 className="text-2xl font-bold text-foreground">Introduction</h2>
                    <p className="leading-relaxed text-foreground">
                      Natural Language Understanding represents one of the most challenging and impactful areas in
                      artificial intelligence. The ability of machines to comprehend, interpret, and generate human
                      language has far-reaching implications across numerous domains including healthcare, education,
                      business intelligence, and human-computer interaction.
                    </p>
                    <p className="leading-relaxed text-foreground">
                      Traditional approaches to NLU relied heavily on hand-crafted features and rule-based systems,
                      which proved insufficient for capturing the complexity and nuance of natural language. The
                      emergence of deep learning has fundamentally transformed this landscape, enabling models to
                      automatically learn hierarchical representations from raw text data.
                    </p>
                    <p className="leading-relaxed text-foreground">
                      This survey addresses the critical gap in understanding how various deep learning architectures
                      contribute to NLU tasks. We systematically analyze the evolution from early neural approaches to
                      state-of-the-art transformer models, providing insights into their strengths, limitations, and
                      practical applications.
                    </p>
                  </TabsContent>

                  <TabsContent value="literature" className="mt-6 space-y-4">
                    <h2 className="text-2xl font-bold text-foreground">Literature Review</h2>
                    <p className="leading-relaxed text-foreground">
                      The field of NLU has evolved through several distinct phases. Early work in the 1980s and 1990s
                      focused on symbolic approaches and expert systems. The introduction of statistical methods in the
                      late 1990s marked a significant shift, with models like Hidden Markov Models and Conditional
                      Random Fields gaining prominence.
                    </p>
                    <h3 className="text-xl font-semibold text-foreground mt-4">Neural Network Era (2010-2017)</h3>
                    <p className="leading-relaxed text-foreground">
                      The resurgence of neural networks brought word embeddings (Word2Vec, GloVe) and recurrent
                      architectures (LSTMs, GRUs) to the forefront. These models demonstrated superior performance on
                      tasks like sentiment analysis and machine translation.
                    </p>
                    <h3 className="text-xl font-semibold text-foreground mt-4">
                      Transformer Revolution (2017-Present)
                    </h3>
                    <p className="leading-relaxed text-foreground">
                      The introduction of the Transformer architecture (Vaswani et al., 2017) revolutionized NLU.
                      Subsequent models like BERT, GPT, and their variants have achieved unprecedented performance
                      across diverse benchmarks.
                    </p>
                  </TabsContent>

                  <TabsContent value="methodology" className="mt-6 space-y-4">
                    <h2 className="text-2xl font-bold text-foreground">Methodology</h2>
                    <p className="leading-relaxed text-foreground">
                      Our research methodology involved a systematic review of over 200 papers published between 2015
                      and 2024. We conducted extensive experiments using the following approach:
                    </p>
                    <h3 className="text-xl font-semibold text-foreground mt-4">Data Collection</h3>
                    <ul className="space-y-2 text-foreground list-disc list-inside ml-4">
                      <li>Compiled datasets from 15 standard NLU benchmarks including GLUE, SuperGLUE, and SQuAD</li>
                      <li>Preprocessed text using standard tokenization and normalization techniques</li>
                      <li>Split data into training (70%), validation (15%), and test (15%) sets</li>
                    </ul>
                    <h3 className="text-xl font-semibold text-foreground mt-4">Model Implementation</h3>
                    <ul className="space-y-2 text-foreground list-disc list-inside ml-4">
                      <li>
                        Implemented baseline models (LSTM, BiLSTM) and state-of-the-art architectures (BERT, RoBERTa,
                        GPT-3)
                      </li>
                      <li>Used PyTorch framework with distributed training across 8 V100 GPUs</li>
                      <li>Applied hyperparameter tuning using grid search and Bayesian optimization</li>
                    </ul>
                    <h3 className="text-xl font-semibold text-foreground mt-4">Evaluation</h3>
                    <ul className="space-y-2 text-foreground list-disc list-inside ml-4">
                      <li>Measured performance using accuracy, F1-score, and task-specific metrics</li>
                      <li>Conducted statistical significance testing using paired t-tests</li>
                      <li>Analyzed computational efficiency in terms of training time and inference speed</li>
                    </ul>
                  </TabsContent>

                  <TabsContent value="results" className="mt-6 space-y-4">
                    <h2 className="text-2xl font-bold text-foreground">Results & Findings</h2>
                    <p className="leading-relaxed text-foreground mb-4">
                      Our comprehensive evaluation revealed several key insights about deep learning approaches for NLU:
                    </p>
                    <div className="bg-muted/30 p-4 rounded-lg space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="text-primary font-bold">1.</span>
                        <div>
                          <p className="font-semibold text-foreground">Performance Comparison</p>
                          <p className="text-sm text-muted-foreground">
                            Transformer architectures outperform traditional RNN-based models by 15-20% on standard NLU
                            benchmarks. BERT achieved 92.3% accuracy on GLUE, compared to 87.1% for BiLSTM models.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-primary font-bold">2.</span>
                        <div>
                          <p className="font-semibold text-foreground">Pre-training Impact</p>
                          <p className="text-sm text-muted-foreground">
                            Models pre-trained on large corpora show 25-30% improvement on downstream tasks compared to
                            training from scratch, even with limited task-specific data.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-primary font-bold">3.</span>
                        <div>
                          <p className="font-semibold text-foreground">Attention Mechanisms</p>
                          <p className="text-sm text-muted-foreground">
                            Self-attention enables better handling of long-range dependencies, with performance
                            degradation of only 3% on sequences up to 512 tokens, compared to 15% for LSTM models.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="text-primary font-bold">4.</span>
                        <div>
                          <p className="font-semibold text-foreground">Computational Efficiency</p>
                          <p className="text-sm text-muted-foreground">
                            While transformers require more parameters (110M for BERT-base vs 20M for BiLSTM), inference
                            speed is 2-3x faster due to parallelization capabilities.
                          </p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="discussion" className="mt-6 space-y-4">
                    <h2 className="text-2xl font-bold text-foreground">Discussion & Conclusion</h2>
                    <p className="leading-relaxed text-foreground">
                      Our findings demonstrate that deep learning, particularly transformer-based architectures, has
                      fundamentally transformed natural language understanding. The superior performance of these models
                      stems from their ability to capture complex linguistic patterns through self-attention mechanisms
                      and benefit from large-scale pre-training.
                    </p>
                    <h3 className="text-xl font-semibold text-foreground mt-4">Key Implications</h3>
                    <p className="leading-relaxed text-foreground">
                      The results suggest that practitioners should prioritize transformer architectures for most NLU
                      tasks, especially when pre-trained models are available. However, for resource-constrained
                      environments, distilled or compressed versions offer a practical alternative.
                    </p>
                    <h3 className="text-xl font-semibold text-foreground mt-4">Limitations</h3>
                    <p className="leading-relaxed text-foreground">
                      Despite their success, current models face challenges in interpretability, robustness to
                      adversarial examples, and handling of low-resource languages. Additionally, the computational
                      requirements for training large models raise concerns about environmental impact and
                      accessibility.
                    </p>
                    <h3 className="text-xl font-semibold text-foreground mt-4">Future Directions</h3>
                    <p className="leading-relaxed text-foreground">
                      Future research should focus on developing more efficient architectures, improving model
                      interpretability, and addressing ethical considerations. Promising directions include sparse
                      attention mechanisms, multimodal learning, and few-shot learning approaches.
                    </p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-4 text-2xl font-bold text-foreground">References</h2>
                <div className="space-y-3 text-sm">
                  <p className="text-foreground">
                    [1] Vaswani, A., et al. (2017). Attention is all you need.{" "}
                    <em>Advances in Neural Information Processing Systems</em>, 30.
                  </p>
                  <p className="text-foreground">
                    [2] Devlin, J., et al. (2019). BERT: Pre-training of deep bidirectional transformers for language
                    understanding.
                    <em>NAACL-HLT</em>, 4171-4186.
                  </p>
                  <p className="text-foreground">
                    [3] Brown, T., et al. (2020). Language models are few-shot learners.{" "}
                    <em>Advances in Neural Information Processing Systems</em>, 33, 1877-1901.
                  </p>
                  <p className="text-foreground">
                    [4] Liu, Y., et al. (2019). RoBERTa: A robustly optimized BERT pretraining approach.{" "}
                    <em>arXiv preprint arXiv:1907.11692</em>.
                  </p>
                  <p className="text-foreground">
                    [5] Radford, A., et al. (2019). Language models are unsupervised multitask learners.{" "}
                    <em>OpenAI blog</em>, 1(8), 9.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h2 className="mb-4 text-2xl font-bold text-foreground">Supplementary Materials</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Database className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">Training Dataset</p>
                        <p className="text-sm text-muted-foreground">
                          Complete dataset used for model training (2.5 GB)
                        </p>
                      </div>
                    </div>
                    <Download className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <Code className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">Source Code</p>
                        <p className="text-sm text-muted-foreground">PyTorch implementation and training scripts</p>
                      </div>
                    </div>
                    <Download className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">Supplementary Figures</p>
                        <p className="text-sm text-muted-foreground">Additional visualizations and detailed results</p>
                      </div>
                    </div>
                    <Download className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <ExternalLink className="h-5 w-5 text-primary" />
                      <div>
                        <p className="font-semibold text-foreground">Interactive Demo</p>
                        <p className="text-sm text-muted-foreground">Try the model with your own text inputs</p>
                      </div>
                    </div>
                    <ExternalLink className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Discussion Section */}
            <Discussion />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <h3 className="mb-4 font-bold text-foreground">Publication Details</h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">DOI</p>
                    <p className="font-mono text-primary">10.1234/research.2024.001</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-muted-foreground">Published</p>
                    <p className="text-foreground">March 15, 2024</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-muted-foreground">Journal</p>
                    <p className="text-foreground">Journal of Machine Learning Research</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-muted-foreground">Volume</p>
                    <p className="text-foreground">Vol. 25, Issue 3</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-muted-foreground">Pages</p>
                    <p className="text-foreground">1-45</p>
                  </div>
                  <Separator />
                  <div>
                    <p className="text-muted-foreground">Research Field</p>
                    <p className="text-foreground">Computer Science - Artificial Intelligence</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="mb-4 font-bold text-foreground">Citations</h3>
                <div className="text-center">
                  <p className="text-4xl font-bold text-primary">156</p>
                  <p className="text-sm text-muted-foreground">Total Citations</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="mb-4 font-bold text-foreground">Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">Deep Learning</Badge>
                  <Badge variant="secondary">NLP</Badge>
                  <Badge variant="secondary">Transformers</Badge>
                  <Badge variant="secondary">BERT</Badge>
                  <Badge variant="secondary">Neural Networks</Badge>
                  <Badge variant="secondary">Language Models</Badge>
                  <Badge variant="secondary">Machine Learning</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <h3 className="mb-4 font-bold text-foreground">Related Papers</h3>
                <div className="space-y-4">
                  <div className="cursor-pointer hover:bg-muted/50 rounded p-2 transition-colors">
                    <p className="text-sm font-semibold text-foreground line-clamp-2">
                      Attention Is All You Need: Transformer Architecture
                    </p>
                    <p className="text-xs text-muted-foreground">Vaswani et al., 2017</p>
                  </div>
                  <Separator />
                  <div className="cursor-pointer hover:bg-muted/50 rounded p-2 transition-colors">
                    <p className="text-sm font-semibold text-foreground line-clamp-2">
                      BERT: Pre-training of Deep Bidirectional Transformers
                    </p>
                    <p className="text-xs text-muted-foreground">Devlin et al., 2019</p>
                  </div>
                  <Separator />
                  <div className="cursor-pointer hover:bg-muted/50 rounded p-2 transition-colors">
                    <p className="text-sm font-semibold text-foreground line-clamp-2">
                      GPT-3: Language Models are Few-Shot Learners
                    </p>
                    <p className="text-xs text-muted-foreground">Brown et al., 2020</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
