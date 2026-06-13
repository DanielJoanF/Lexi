// src/context/ChatContext.jsx
'use client'

import { createContext, useContext, useState } from 'react'

const ChatContext = createContext()

/**
 * ChatProvider — menyediakan state chat global:
 *  - isOpen: boolean           — apakah jendela chat terbuka
 *  - contextText: string|null  — teks dokumen aktif yang dikirim ke AI
 */
export function ChatProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)
  const [contextText, setContextText] = useState(null)

  const openChat = (text = null) => {
    setContextText(text)
    setIsOpen(true)
  }

  const closeChat = () => {
    setIsOpen(false)
  }

  return (
    <ChatContext.Provider value={{ isOpen, contextText, openChat, closeChat, setContextText }}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}
