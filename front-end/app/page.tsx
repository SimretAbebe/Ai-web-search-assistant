"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Send, Trash2, Copy, Check, Zap } from "lucide-react"

interface Message {
  id: string
  question: string
  answer: string
  timestamp: number
}

const EXAMPLE_PROMPTS = [
  {
    icon: "📄",
    title: "Summarize Website",
    description: "Get concise summaries of any webpage",
    prompt: "Summarize this website: [paste URL]",
  },
  {
    icon: "🎓",
    title: "Extract Scholarships",
    description: "Find all scholarship opportunities",
    prompt: "Extract all scholarships from this site: [paste URL]",
  },
]

export default function AIResearchAssistant() {
  const [messages, setMessages] = useState<Message[]>([])
  const [question, setQuestion] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Auto-scroll to latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleAsk = async (e?: React.FormEvent, prefillText?: string) => {
    e?.preventDefault()

    const finalQuestion = prefillText || question.trim()
    if (!finalQuestion) {
      setError("Please enter a question")
      return
    }

    setError(null)
    setLoading(true)

    try {
      const response = await fetch("http://localhost:8000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: finalQuestion }),
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      const newMessage: Message = {
        id: Date.now().toString(),
        question: finalQuestion,
        answer: data.answer,
        timestamp: Date.now(),
      }

      setMessages([...messages, newMessage])
      setQuestion("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch response")
    } finally {
      setLoading(false)
    }
  }

  const handleExampleClick = (prompt: string) => {
    setQuestion(prompt)
  }

  const handleHistoryClick = (msg: Message) => {
    setQuestion(msg.question)
  }

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleClear = () => {
    if (confirm("Clear all history?")) {
      setMessages([])
    }
  }

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-64" : "w-0"
        } transition-all duration-300 border-r border-border bg-card overflow-hidden flex flex-col`}
      >
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Search History
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No searches yet</p>
          ) : (
            messages.map((msg) => (
              <button
                key={msg.id}
                onClick={() => handleHistoryClick(msg)}
                className="w-full text-left p-3 rounded-lg bg-muted/30 hover:bg-accent/20 transition-all duration-200 group"
              >
                <p className="text-sm line-clamp-2 text-foreground group-hover:text-accent">{msg.question}</p>
                <p className="text-xs text-muted-foreground mt-1">{new Date(msg.timestamp).toLocaleDateString()}</p>
              </button>
            ))
          )}
        </div>

        {messages.length > 0 && (
          <div className="p-4 border-t border-border">
            <button
              onClick={handleClear}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-destructive/20 hover:bg-destructive/30 text-destructive transition-all duration-200"
            >
              <Trash2 size={16} />
              <span className="text-sm font-medium">Clear History</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="border-b border-border bg-card/50 backdrop-blur-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent animate-gradient-shift">
                AI Research Assistant
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Ask anything and get instant AI-powered answers</p>
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
            >
              ☰
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
          {messages.length === 0 && !loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="w-full max-w-4xl">
                {/* Empty State Header */}
                <div className="text-center mb-12">
                  <div className="mb-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 mb-4">
                      <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                    </div>
                  </div>
                  <h2 className="text-3xl font-bold mb-2">Start Your Research</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Ask me anything and I'll provide comprehensive, well-researched answers
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {EXAMPLE_PROMPTS.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => handleExampleClick(example.prompt)}
                      className="group p-5 rounded-2xl bg-gradient-to-br from-card/40 to-card/20 border border-border hover:border-accent/50 hover:bg-gradient-to-br hover:from-accent/10 hover:to-primary/10 transition-all duration-300 text-left hover:shadow-lg hover:shadow-accent/20 relative overflow-hidden"
                    >
                      {/* Gradient overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-r from-primary/0 to-accent/0 group-hover:from-primary/10 group-hover:to-accent/10 transition-all duration-300 -z-10" />

                      <div className="flex items-start gap-3">
                        <span className="text-2xl group-hover:scale-110 transition-transform duration-300">
                          {example.icon}
                        </span>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-foreground group-hover:text-accent transition-colors mb-1">
                            {example.title}
                          </h3>
                          <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors line-clamp-2">
                            {example.description}
                          </p>
                        </div>
                        <Zap className="w-4 h-4 text-muted-foreground group-hover:text-accent opacity-0 group-hover:opacity-100 transition-all duration-300 flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <div key={msg.id} className="space-y-4 animate-fade-in-up">
                  {/* Question */}
                  <div className="flex justify-end">
                    <div className="bg-gradient-to-r from-primary to-accent/80 rounded-2xl px-6 py-4 max-w-xs md:max-w-md text-foreground shadow-lg">
                      <p className="text-sm md:text-base">{msg.question}</p>
                    </div>
                  </div>

                  {/* Answer */}
                  <div className="flex justify-start">
                    <div className="bg-card border border-border rounded-2xl px-6 py-4 max-w-2xl shadow-md hover:border-accent/50 transition-all duration-200 group">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
                            <svg className="w-5 h-5 text-foreground" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" />
                            </svg>
                          </div>
                          <span className="text-xs font-semibold text-accent">AI RESPONSE</span>
                        </div>
                        <button
                          onClick={() => handleCopy(msg.answer, msg.id)}
                          className="p-2 hover:bg-muted rounded-lg transition-all duration-200 opacity-0 group-hover:opacity-100"
                        >
                          {copiedId === msg.id ? (
                            <Check size={16} className="text-accent" />
                          ) : (
                            <Copy size={16} className="text-muted-foreground hover:text-foreground" />
                          )}
                        </button>
                      </div>
                      <p className="text-sm md:text-base leading-relaxed text-foreground whitespace-pre-wrap">
                        {msg.answer}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start animate-fade-in-up">
                  <div className="bg-card border border-border rounded-2xl px-6 py-4 shadow-md">
                    <div className="flex items-center gap-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-accent animate-bounce" />
                        <div
                          className="w-2 h-2 rounded-full bg-accent animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        />
                        <div
                          className="w-2 h-2 rounded-full bg-accent animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground">Researching...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-border bg-card/50 backdrop-blur-sm p-4 md:p-6">
          <form onSubmit={handleAsk} className="space-y-4">
            {error && (
              <div className="px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm animate-fade-in-up">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <div className="flex-1 relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask me anything..."
                  disabled={loading}
                  className="relative w-full bg-input border border-border rounded-2xl px-6 py-4 text-foreground placeholder-muted-foreground focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/50 transition-all duration-200 disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="px-6 py-4 rounded-2xl font-semibold bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-primary/50 disabled:opacity-50 disabled:cursor-not-allowed text-foreground transition-all duration-200 flex items-center gap-2 whitespace-nowrap group"
              >
                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                <span className="hidden md:inline">Ask AI</span>
              </button>
            </div>

            <p className="text-xs text-muted-foreground text-center">
              {messages.length} {messages.length === 1 ? "search" : "searches"} in history
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
