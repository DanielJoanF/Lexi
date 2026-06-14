// src/components/chat/ChatWindow.jsx
'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { X, Send, Bot, User, Loader2, Trash2, MessageCircle } from 'lucide-react'
import axios from 'axios'

// Jika error coba ganti port ke 3000
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

/**
 * Bubble untuk satu pesan chat.
 */
function MessageBubble({ message }) {
  const isBot = message.role === 'assistant'
  return (
    <div className={`flex gap-2 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--color-primary)] flex items-center justify-center mt-1">
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}
      <div
        className={`chat-response max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isBot
            ? 'bg-[var(--color-primary)]/10 text-[var(--color-text)] rounded-tl-sm'
            : 'bg-[var(--color-primary)] text-white rounded-tr-sm'
          }`}
        style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
      >
        {message.content}
      </div>
      {!isBot && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--color-secondary)]/20 flex items-center justify-center mt-1">
          <User className="w-4 h-4 text-[var(--color-text)]" />
        </div>
      )}
    </div>
  )
}

/**
 * ChatWindow — Jendela chat yang muncul sebagai panel slide-in.
 *
 * Props:
 *  - isOpen: boolean
 *  - onClose: () => void
 *  - contextText: string|null  — teks dokumen yang sedang dibaca (dikirim ke AI sebagai konteks)
 */
export default function ChatWindow({ isOpen, onClose, contextText = null }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Halo! Aku Lexi 👋\n\nAku siap membantu kamu memahami teks yang sedang kamu baca.\n\nKamu bisa tanya:\n• 📖 Arti kata yang tidak dimengerti\n• 🤔 Penjelasan kalimat yang susah\n• ✨ Cara membaca yang lebih mudah\n\nAda yang ingin ditanyakan?',
    },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Auto-scroll ke pesan terbaru
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Fokus ke input saat chat dibuka
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg = { role: 'user', content: text }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    try {
      // Kirim history: semua pesan sebelum pesan user terakhir, kecuali greeting awal
      // Format: [{role:'user',...}, {role:'assistant',...}, ...]
      const history = updatedMessages.slice(1, -1) // skip pesan bot awal + pesan user baru

      const response = await axios.post(`${API_URL}/api/chat`, {
        message: text,
        history,
        contextText,
      })

      const reply = response.data?.data?.reply
      if (!reply) throw new Error('Respons kosong dari server.')
      setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (error) {
      console.error('[ChatWindow] Error:', error)
      // Ambil pesan error dari berbagai format kemungkinan
      const errMsg =
        error.response?.data?.error?.message ||
        error.response?.data?.message ||
        error.message ||
        'Maaf, terjadi kesalahan. Coba lagi ya. 🙏'
      setMessages(prev => [...prev, { role: 'assistant', content: `⚠️ ${errMsg}` }])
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
    setMessages([{
      role: 'assistant',
      content: 'Percakapan dihapus. Ada yang ingin ditanyakan lagi? 😊',
    }])
  }

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop mobile */}
      <div
        className="fixed inset-0 z-40 bg-black/30 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Chat panel */}
      <div
        role="dialog"
        aria-label="Chat dengan Lexi AI"
        aria-modal="true"
        className="fixed bottom-0 right-0 z-50 flex flex-col
          w-full md:w-[380px] md:bottom-4 md:right-4
          h-[85vh] md:h-[560px]
          bg-[var(--color-bg)] md:rounded-2xl shadow-2xl
          border border-[var(--color-secondary)]/20
          overflow-hidden transition-all duration-300"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-secondary)]/20 bg-[var(--color-primary)] text-white">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm">Lexi AI</p>
              <p className="text-xs text-white/70">Asisten Baca Pintarmu</p>
            </div>
          </div>
          <div className="flex gap-1">
            <button
              onClick={clearChat}
              className="p-1.5 rounded-lg hover:bg-white/20 transition"
              aria-label="Hapus riwayat chat"
              title="Hapus chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/20 transition"
              aria-label="Tutup chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Konteks aktif */}
        {contextText && (
          <div className="px-3 py-1.5 bg-[var(--color-primary)]/5 border-b border-[var(--color-secondary)]/10">
            <p className="text-xs text-[var(--color-text)]/60 flex items-center gap-1">
              <MessageCircle className="w-3 h-3 flex-shrink-0" />
              Lexi tahu teks yang sedang kamu baca — bisa tanya langsung tentang isinya!
            </p>
          </div>
        )}

        {/* Daftar pesan */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3" role="log" aria-live="polite">
          {messages.map((msg, idx) => (
            <MessageBubble key={idx} message={msg} />
          ))}

          {/* Indikator loading */}
          {isLoading && (
            <div className="flex gap-2 justify-start">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-[var(--color-primary)] flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-[var(--color-primary)]/10 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2">
                <Loader2 className="w-4 h-4 text-[var(--color-primary)] animate-spin" />
                <span className="text-sm text-[var(--color-text)]/60">Lexi sedang berpikir...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick suggestions */}
        {messages.length === 1 && (
          <div className="px-4 pb-2 flex gap-2 flex-wrap">
            {['Apa arti kata ini?', 'Jelaskan kalimat ini', 'Tolong sederhanakan'].map(suggestion => (
              <button
                key={suggestion}
                onClick={() => setInput(suggestion)}
                className="text-xs px-3 py-1.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 transition border border-[var(--color-primary)]/20"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {/* Input area */}
        <div className="px-4 py-3 border-t border-[var(--color-secondary)]/20">
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ketik pertanyaanmu... "
              rows={1}
              className="flex-1 resize-none rounded-xl border-2 border-[var(--color-secondary)]/30 focus:border-[var(--color-primary)] bg-[var(--color-bg)] text-[var(--color-text)] text-sm px-3 py-2.5 outline-none transition max-h-28 overflow-y-auto"
              style={{ lineHeight: '1.4' }}
              aria-label="Pesan untuk Lexi"
              disabled={isLoading}
              onInput={(e) => {
                // Auto-resize textarea
                e.target.style.height = 'auto'
                e.target.style.height = Math.min(e.target.scrollHeight, 112) + 'px'
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              className="flex-shrink-0 w-10 h-10 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center hover:bg-[var(--color-primary)]/90 transition disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Kirim pesan"
            >
              {isLoading
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <Send className="w-4 h-4" />
              }
            </button>
          </div>
          <p className="text-xs text-[var(--color-text)]/40 mt-1.5 text-center">
            Shift+Enter untuk baris baru
          </p>
        </div>
      </div>
    </>
  )
}
