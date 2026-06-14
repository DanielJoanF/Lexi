'use client'

import { useChat } from '@/context/ChatContext'
import ChatWindow from './ChatWindow'

export default function ChatWindowPortal() {
  const { isOpen, contextText, fileName, closeChat } = useChat()

  return (
    <ChatWindow
      isOpen={isOpen}
      onClose={closeChat}
      contextText={contextText}
      fileName={fileName}
    />
  )
}