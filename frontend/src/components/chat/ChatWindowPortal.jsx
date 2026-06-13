// src/components/chat/ChatWindowPortal.jsx
'use client'

import { useChat } from '@/context/ChatContext'
import ChatWindow from './ChatWindow'

/**
 * ChatWindowPortal — Dirender di root layout agar dijamin satu React tree
 * dengan semua halaman. Membaca state dari ChatContext dan merender ChatWindow.
 */
export default function ChatWindowPortal() {
  const { isOpen, contextText, closeChat } = useChat()

  return (
    <ChatWindow
      isOpen={isOpen}
      onClose={closeChat}
      contextText={contextText}
    />
  )
}
