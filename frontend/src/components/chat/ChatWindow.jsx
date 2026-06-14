// src/components/chat/ChatWindow.jsx - VERSI DENGAN TEKS JELAS
'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { X, Send, Bot, User, Loader2, Trash2, MessageCircle, Volume2 } from 'lucide-react'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

/**
 * Message Bubble Component - Teks jelas untuk semua mode
 */
function MessageBubble({ message }) {
  const isBot = message.role === 'assistant'
  
  return (
    <div className={`flex gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center mt-1 shadow-sm">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div
        className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isBot
            ? 'bg-[var(--bg-tertiary)] rounded-tl-md border border-[var(--border)]'
            : 'bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white rounded-tr-md shadow-sm'
        }`}
        style={{ 
          whiteSpace: 'pre-wrap', 
          wordBreak: 'break-word',
          color: isBot ? 'var(--text-primary)' : 'white'
        }}
      >
        {message.content}
      </div>
      {!isBot && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]/20 flex items-center justify-center mt-1">
          <User className="w-4 h-4 text-[var(--primary)]" />
        </div>
      )}
    </div>
  )
}

/**
 * ChatWindow Component
 */
export default function ChatWindow({ isOpen, onClose, contextText = null, fileName = null }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [hasContext, setHasContext] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Initialize chat when context is provided
  useEffect(() => {
    if (contextText && contextText.length > 0 && !hasContext) {
      setMessages([
        {
          role: 'assistant',
          content: `Halo! Saya Lexi, asisten AI Anda.\n\nSaya sudah membaca dokumen "${fileName || 'yang Anda upload'}" dan siap membantu Anda memahami isinya.\n\nApa yang ingin Anda tanyakan?`,
        },
      ])
      setHasContext(true)
    } else if (!contextText && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: 'Halo! Saya Lexi, asisten AI Anda.\n\nUpload dokumen terlebih dahulu agar saya bisa membantu Anda memahami isinya.\n\nSetelah upload, saya bisa:\n• Merangkum isi dokumen\n• Menjelaskan kata-kata sulit\n• Menjawab pertanyaan tentang materi',
        },
      ])
    }
  }, [contextText, fileName, hasContext, messages.length])

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    try {
      const history = messages.slice(1).map(m => ({ role: m.role, content: m.content }))

      const response = await axios.post(`${API_URL}/api/chat`, {
        message: text,
        history,
        contextText: contextText || null,
      })

      const reply = response.data?.data?.reply || response.data?.reply
      
      if (!reply) throw new Error('No response')
      
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Maaf, terjadi kesalahan. Silakan coba lagi nanti.' 
      }])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, messages, contextText])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    if (contextText) {
      setMessages([{
        role: 'assistant',
        content: `Percakapan dihapus. Ada yang ingin ditanyakan tentang "${fileName || 'dokumen'}"?`,
      }])
    } else {
      setMessages([{
        role: 'assistant',
        content: 'Percakapan dihapus. Upload dokumen untuk mulai bertanya.',
      }])
    }
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop for mobile */}
      <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={onClose} aria-hidden="true" />

      {/* Chat Window */}
      <div
        role="dialog"
        aria-label="Chat dengan Lexi AI"
        aria-modal="true"
        className="fixed bottom-0 right-0 z-50 flex flex-col w-full md:w-[400px] md:bottom-4 md:right-4 h-[85vh] md:h-[560px] bg-[var(--bg-card)] md:rounded-2xl shadow-xl border border-[var(--border)] overflow-hidden transition-all duration-300"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] px-5 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-white">Tanya Lexi</p>
                <p className="text-xs text-white/80">
                  {contextText ? 'Mode: Konteks Dokumen' : 'Mode: Umum'}
                </p>
              </div>
            </div>
            <div className="flex gap-1">
              <button
                onClick={clearChat}
                className="p-2 rounded-lg hover:bg-white/20 transition text-white"
                aria-label="Hapus percakapan"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/20 transition text-white"
                aria-label="Tutup chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Context Indicator */}
        {contextText && fileName && (
          <div className="px-4 py-3 bg-[var(--primary-light)] border-b border-[var(--border)]">
            <p className="text-xs flex items-center gap-2 text-[var(--text-primary)]">
              <Volume2 className="w-3 h-3 text-[var(--primary)]" />
              <span>Sedang membaca: <span className="font-medium">{fileName}</span></span>
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Lexi sudah paham isi dokumen ini, tanyakan apa saja
            </p>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" role="log" aria-live="polite">
          {messages.map((msg, idx) => (
            <MessageBubble key={idx} message={msg} />
          ))}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex gap-2 justify-start">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-[var(--bg-tertiary)] px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2 border border-[var(--border)]">
                <Loader2 className="w-4 h-4 text-[var(--primary)] animate-spin" />
                <span className="text-sm text-[var(--text-primary)]">Lexi sedang mengetik...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestions */}
        {messages.length <= 2 && contextText && (
          <div className="px-4 pb-2 flex gap-2 flex-wrap">
            {['Apa inti dari dokumen ini?', 'Jelaskan poin-poin pentingnya', 'Buat ringkasan singkat'].map(s => (
              <button
                key={s}
                onClick={() => setInput(s)}
                className="text-xs px-3 py-1.5 rounded-full bg-[var(--border)]/50 text-[var(--text-primary)] hover:bg-[var(--primary)] hover:text-white transition"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.length <= 2 && !contextText && (
          <div className="px-4 pb-2 flex gap-2 flex-wrap">
            {['Bagaimana cara menggunakan Lexi?', 'Dokumen apa saja yang didukung?', 'Apakah gratis?'].map(s => (
              <button
                key={s}
                onClick={() => setInput(s)}
                className="text-xs px-3 py-1.5 rounded-full bg-[var(--border)]/50 text-[var(--text-primary)] hover:bg-[var(--primary)] hover:text-white transition"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="p-4 border-t border-[var(--border)] bg-[var(--bg-card)]">
          <div className="flex gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={contextText ? "Tanyakan tentang dokumen..." : "Upload dokumen terlebih dahulu..."}
              rows={1}
              disabled={!contextText || isLoading}
              className="flex-1 resize-none rounded-xl border border-[var(--border)] focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm px-3 py-2.5 outline-none transition disabled:opacity-50 placeholder:text-[var(--text-muted)]"
              style={{ minHeight: '44px', maxHeight: '100px' }}
              aria-label="Pesan untuk Lexi"
              onInput={(e) => {
                e.target.style.height = 'auto'
                e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px'
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || !contextText || isLoading}
              className="flex-shrink-0 w-11 h-11 rounded-xl bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)] text-white flex items-center justify-center hover:shadow-lg transition-all disabled:opacity-50"
              aria-label="Kirim pesan"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-center text-[var(--text-muted)] mt-2">
            Enter untuk kirim · Shift+Enter untuk baris baru
          </p>
        </div>
      </div>
    </>
  )
}