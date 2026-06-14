// src/components/chat/ChatWindow.jsx - VERSI FINAL DENGAN DETEKSI HIGH CONTRAST
'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { X, Send, Bot, User, Loader2, Trash2, MessageCircle, Volume2 } from 'lucide-react'
import { useAccessibility } from '@/context/AccessibilityContext'

function MessageBubble({ message }) {
  const isBot = message.role === 'assistant'
  
  return (
    <div className={`flex gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--primary)] flex items-center justify-center mt-1 shadow-sm">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div
        className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isBot ? 'chat-assistant-bubble rounded-tl-md' : 'chat-user-bubble rounded-tr-md'
        }`}
        style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
      >
        {message.content}
      </div>
      {!isBot && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--primary)]/20 flex items-center justify-center mt-1">
          <User className="w-4 h-4 text-[var(--primary)]" />
        </div>
      )}
    </div>
  )
}

export default function ChatWindow({ isOpen, onClose, contextText = null, fileName = null }) {
  const { settings } = useAccessibility()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [hasContext, setHasContext] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  const isHighContrast = settings.theme === 'high-contrast'

  useEffect(() => {
    if (contextText && contextText.length > 0 && !hasContext) {
      setMessages([
        {
          role: 'assistant',
          content: `Halo! Saya Lexi.\n\nSaya sudah membaca dokumen "${fileName || 'yang Anda upload'}" dan siap membantu.\n\nApa yang ingin Anda tanyakan?`,
        },
      ])
      setHasContext(true)
    } else if (!contextText && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: 'Halo! Saya Lexi.\n\nUpload dokumen terlebih dahulu agar saya bisa membantu Anda.',
        },
      ])
    }
  }, [contextText, fileName, hasContext, messages.length])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || isLoading) return

    setMessages(prev => [...prev, { role: 'user', content: text }])
    setInput('')
    setIsLoading(true)

    try {
      await new Promise(r => setTimeout(r, 1000))
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: `Terima kasih atas pertanyaan Anda.\n\nIni adalah respons demo.` 
      }])
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Maaf, terjadi kesalahan. Silakan coba lagi nanti.' 
      }])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading])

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

  // High contrast specific styles
  const headerStyle = isHighContrast
    ? { backgroundColor: '#000000', borderBottom: '2px solid #FFFF00' }
    : { background: 'var(--primary)' }
  
  const headerTextStyle = isHighContrast
    ? { color: '#FFFF00' }
    : { color: 'white' }
  
  const headerSubTextStyle = isHighContrast
    ? { color: '#FFFF00' }
    : { color: 'rgba(255,255,255,0.8)' }
  
  const iconStyle = isHighContrast
    ? { color: '#FFFF00' }
    : { color: 'white' }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={onClose} aria-hidden="true" />

      <div className="fixed bottom-0 right-0 z-50 flex flex-col w-full md:w-[400px] md:bottom-4 md:right-4 h-[85vh] md:h-[560px] bg-[var(--bg-card)] md:rounded-2xl shadow-xl border border-[var(--border)] overflow-hidden transition-all duration-300">
        
        {/* Header - Menggunakan inline style untuk High Contrast */}
        <div className="px-5 py-4" style={headerStyle}>
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-5 h-5" style={iconStyle} />
              </div>
              <div>
                <p className="font-semibold text-base" style={headerTextStyle}>Tanya Lexi</p>
                <p className="text-xs" style={headerSubTextStyle}>
                  {contextText ? 'Mode: Dokumen' : 'Mode: Umum'}
                </p>
              </div>
            </div>
            <div className="flex gap-1">
              <button onClick={clearChat} className="p-2 rounded-lg hover:bg-white/20 transition" style={headerTextStyle}>
                <Trash2 className="w-4 h-4" />
              </button>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-white/20 transition" style={headerTextStyle}>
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
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[var(--bg-card)]">
          {messages.map((msg, idx) => (
            <MessageBubble key={idx} message={msg} />
          ))}
          {isLoading && (
            <div className="flex gap-2 justify-start">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--primary)] flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-[var(--bg-tertiary)] px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2 border border-[var(--border)]">
                <Loader2 className="w-4 h-4 text-[var(--primary)] animate-spin" />
                <span className="text-sm text-[var(--text-secondary)]">Lexi mengetik...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestions */}
        {messages.length <= 2 && contextText && (
          <div className="px-4 pb-2 flex gap-2 flex-wrap">
            {['Apa inti dokumen ini?', 'Jelaskan poin penting', 'Buat ringkasan'].map(s => (
              <button key={s} onClick={() => setInput(s)} className="text-xs px-3 py-1.5 rounded-full bg-[var(--border)]/50 text-[var(--text-secondary)] hover:bg-[var(--primary)] hover:text-white transition">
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
              placeholder={contextText ? "Tanyakan tentang dokumen..." : "Upload dokumen dulu..."}
              rows={1}
              disabled={!contextText || isLoading}
              className="flex-1 resize-none rounded-xl border border-[var(--border)] focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] bg-[var(--bg-primary)] text-[var(--text-primary)] text-sm px-3 py-2.5 outline-none transition disabled:opacity-50 placeholder:text-[var(--text-muted)]"
              style={{ minHeight: '44px', maxHeight: '100px' }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || !contextText || isLoading}
              className="flex-shrink-0 w-11 h-11 rounded-xl bg-[var(--primary)] text-white flex items-center justify-center hover:opacity-90 transition-all disabled:opacity-50"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-xs text-center text-[var(--text-muted)] mt-2">
            Enter kirim · Shift+Enter baru
          </p>
        </div>
      </div>
    </>
  )
}