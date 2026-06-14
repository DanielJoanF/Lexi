'use client'

import { createContext, useContext, useState, useCallback } from 'react'

const ChatContext = createContext()

export function ChatProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false)
  const [contextText, setContextText] = useState(null)
  const [fileName, setFileName] = useState(null)

  const openChat = useCallback((text = null, name = null) => {
    setContextText(text)
    setFileName(name)
    setIsOpen(true)
  }, [])

  const closeChat = useCallback(() => {
    setIsOpen(false)
    setTimeout(() => {
      setContextText(null)
      setFileName(null)
    }, 300)
  }, [])

  return (
    <ChatContext.Provider value={{
      isOpen,
      contextText,
      fileName,
      openChat,
      closeChat,
    }}>
      {children}
    </ChatContext.Provider>
  )
}

export const useChat = () => {
  const context = useContext(ChatContext)
  if (!context) {
    throw new Error('useChat must be used within ChatProvider')
  }
  return context
}