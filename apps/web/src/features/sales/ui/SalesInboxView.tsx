import React, { useState, useRef, useEffect } from 'react'
import {
  MessageSquare,
  Send,
  ShieldAlert,
  Search,
  CheckCheck,
  Building2,
  Phone,
  Calendar,
  AlertCircle,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { usePageHeader } from '@/shared/ui'
import type { ConversationOutcome } from '@/features/store/demo-store.types'

export interface SalesInboxViewProps {
  initialConversationId?: string
}

export const SalesInboxView: React.FC<SalesInboxViewProps> = ({
  initialConversationId,
}) => {
  const {
    state,
    changeConversationOutcome,
    addConversationMessage,
    optOutContact,
  } = useNexLeadsStore()

  const [selectedConvId, setSelectedConvId] = useState<string>(
    initialConversationId || state.conversations[0]?.id || 'conv-01'
  )
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [replyInput, setReplyInput] = useState<string>('')
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const activeConv =
    state.conversations.find((c) => c.id === selectedConvId) || state.conversations[0]

  const convContact = state.contacts.find((c) => c.id === activeConv?.contactId)
  const convCompany = state.companies.find((c) => c.id === activeConv?.companyId)

  // Auto-scroll chat history to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeConv?.messages.length, selectedConvId])

  usePageHeader({
    category: 'Phase 5 & 6 • WhatsApp Sales Prospecting',
    title: 'Sales Inbox & Percakapan Leads',
    subtitle:
      'Pantau dan respon percakapan WhatsApp dari leads perusahaan target secara langsung.',
    actions: (
      <div className="flex items-center gap-2 shrink-0">
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-teal-50 text-[#00636F] border border-teal-200">
          <MessageSquare className="w-3.5 h-3.5 text-[#009BAD]" />
          <span>{state.conversations.length} Thread Aktif</span>
        </span>
      </div>
    ),
  })

  const handleSendReply = () => {
    if (!replyInput.trim() || !activeConv) return
    addConversationMessage(activeConv.id, replyInput.trim())
    setReplyInput('')
    setToastMessage('✓ Balasan simulasi terkirim ke thread WhatsApp')
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleOutcomeChange = (outcome: ConversationOutcome) => {
    if (!activeConv) return
    changeConversationOutcome(activeConv.id, outcome)
    setToastMessage(`✓ Status prospek diubah menjadi: ${outcome.replace('_', ' ')}`)
    setTimeout(() => setToastMessage(null), 3000)
  }

  const handleOptOut = () => {
    if (!convContact) return
    optOutContact(convContact.id, 'Penerima meminta stop kontak dari sales inbox')
    setToastMessage('✓ Kontak berhasil di-suppress dan percakapan ditandai Opted-out')
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Filter conversations by contact name or company name
  const filteredConversations = state.conversations.filter((conv) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    const cContact = state.contacts.find((c) => c.id === conv.contactId)
    const cCompany = state.companies.find((c) => c.id === conv.companyId)
    return (
      cContact?.personName?.toLowerCase().includes(q) ||
      cContact?.role?.toLowerCase().includes(q) ||
      cCompany?.name?.toLowerCase().includes(q) ||
      conv.messages.some((m) => m.text.toLowerCase().includes(q))
    )
  })

  const getContactInitials = (name?: string | null, role?: string | null) => {
    if (name) {
      const parts = name.split(' ')
      return parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase()
    }
    return (role?.slice(0, 2) || 'LD').toUpperCase()
  }

  return (
    <div className="w-full flex-1 min-h-[560px] h-full flex flex-col lg:flex-row gap-5 max-w-[1600px] mx-auto animate-fade-in">
      {/* ============================================================== */}
      {/* 1. LEFT PANE: Thread List with Search & Status Filters */}
      {/* ============================================================== */}
      <div className="w-full lg:w-[360px] xl:w-[400px] shrink-0 h-[400px] lg:h-full flex flex-col bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        {/* Thread List Top Header */}
        <div className="p-4 border-b border-stone-100 flex flex-col gap-3 shrink-0 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold text-stone-500 uppercase tracking-wider px-0.5">
              Daftar Percakapan WhatsApp
            </h2>
            <span className="text-[11px] font-bold text-[#009BAD] bg-teal-50 px-2 py-0.5 rounded-full border border-teal-100">
              {filteredConversations.length} Percakapan
            </span>
          </div>

          {/* Search Box */}
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kontak atau nama PT..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs text-stone-800 focus:outline-none focus:border-[#009BAD] focus:bg-white transition-all placeholder:text-stone-400"
            />
          </div>
        </div>

        {/* Scrollable Conversation List */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-stone-100/70 p-2 flex flex-col gap-1">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-400">
              Tidak ada percakapan yang cocok dengan "{searchQuery}".
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const cContact = state.contacts.find((c) => c.id === conv.contactId)
              const cCompany = state.companies.find((c) => c.id === conv.companyId)
              const isSelected = conv.id === activeConv?.id
              const lastMsg = conv.messages[conv.messages.length - 1]
              const initials = getContactInitials(cContact?.personName, cContact?.role)

              return (
                <div
                  key={conv.id}
                  onClick={() => setSelectedConvId(conv.id)}
                  className={`p-3 rounded-xl border transition-all flex items-start gap-3 cursor-pointer select-none ${
                    isSelected
                      ? 'bg-teal-50/50 border-[#009BAD]/40 shadow-2xs'
                      : 'border-transparent hover:bg-stone-50/80 hover:border-stone-200/50'
                  }`}
                >
                  {/* Contact Avatar Circle */}
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${
                      isSelected
                        ? 'bg-[#009BAD] text-white shadow-xs'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {initials}
                  </div>

                  {/* Thread Preview Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-xs font-bold text-stone-900 truncate">
                        {cContact?.personName || cContact?.role}
                      </span>
                      <span className="text-[10px] text-stone-400 shrink-0 font-medium">
                        {conv.lastActivityAt}
                      </span>
                    </div>

                    <p className="text-[11px] font-semibold text-stone-600 truncate flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-stone-400 shrink-0" />
                      <span className="truncate">{cCompany?.name}</span>
                    </p>

                    <p className="text-xs text-stone-500 line-clamp-1 italic mt-0.5">
                      "{lastMsg?.text || 'No messages'}"
                    </p>

                    <div className="flex items-center gap-1.5 mt-2 pt-1 border-t border-stone-100/80">
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          conv.outcome === 'meeting_requested'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : conv.outcome === 'opted_out'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        {conv.outcome === 'meeting_requested'
                          ? 'Meeting Requested'
                          : conv.outcome === 'opted_out'
                          ? 'Opted Out ✕'
                          : 'Follow-up'}
                      </span>

                      {conv.isSuppressed && (
                        <span className="text-[9px] font-bold text-rose-600 px-1.5 py-0.5 rounded-full bg-rose-50 border border-rose-200">
                          Suppressed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* 2. RIGHT PANE: Full-Height WhatsApp-Style Active Chat Window */}
      {/* ============================================================== */}
      <div className="flex-1 min-w-0 h-[600px] lg:h-full flex flex-col bg-white rounded-2xl border border-stone-200/80 shadow-xs overflow-hidden">
        {activeConv ? (
          <>
            {/* Top Bar: Contact Header & Quick Outcome Controls (Static / Fixed, shrink-0) */}
            <div className="p-4 sm:px-6 sm:py-3.5 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-white z-10">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#009BAD] to-[#48CAE4] p-[1.5px] shrink-0">
                  <div className="w-full h-full rounded-full bg-[#101217] flex items-center justify-center text-white font-bold text-xs">
                    {getContactInitials(convContact?.personName, convContact?.role)}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-stone-900 whitespace-nowrap">
                      {convContact?.personName || convContact?.role}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0 whitespace-nowrap">
                      WhatsApp Active
                    </span>
                    {activeConv.isSuppressed && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 shrink-0 whitespace-nowrap">
                        Suppressed
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-stone-500 truncate flex items-center gap-1.5 mt-0.5">
                    <span className="truncate font-semibold text-stone-700">{convCompany?.name}</span>
                    <span className="text-stone-300">•</span>
                    <span className="truncate">{convContact?.role}</span>
                    {convContact?.phone && (
                      <>
                        <span className="text-stone-300">•</span>
                        <span className="flex items-center gap-1 text-stone-400 font-mono text-[11px]">
                          <Phone className="w-3 h-3 text-stone-400" />
                          <span>{convContact.phone}</span>
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleOutcomeChange('meeting_requested')}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-teal-50 hover:bg-teal-100 text-[#00636F] border border-teal-200 transition-colors cursor-pointer flex items-center gap-1.5 active:scale-95"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#009BAD]" />
                  <span>Mark Meeting</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOutcomeChange('followup')}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer active:scale-95"
                >
                  Follow-up
                </button>

                <button
                  type="button"
                  onClick={handleOptOut}
                  className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1 active:scale-95"
                >
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                  <span>Opt-Out</span>
                </button>
              </div>
            </div>

            {/* Middle: Chat Bubbles History (DYNAMIC FULL HEIGHT: flex-1 min-h-0 overflow-y-auto) */}
            <div
              className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 bg-stone-50/70 flex flex-col gap-3.5"
              style={{
                backgroundImage: 'radial-gradient(#e2e8f0 0.8px, transparent 0.8px)',
                backgroundSize: '16px 16px',
              }}
            >
              {activeConv.messages.map((msg) => {
                const isUser = msg.sender === 'user'

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] sm:max-w-[75%] ${
                      isUser ? 'self-end items-end' : 'self-start items-start'
                    }`}
                  >
                    <span className="text-[10px] text-stone-400 mb-1 px-1">
                      {isUser ? 'Tim NexFlow' : convContact?.personName || 'Lead'} • {msg.timestamp}
                    </span>

                    <div
                      className={`p-3.5 sm:p-4 rounded-2xl text-xs sm:text-[13px] leading-relaxed shadow-2xs select-text ${
                        isUser
                          ? 'bg-[#E7F7EF] text-stone-800 rounded-tr-xs border border-emerald-200/70'
                          : 'bg-white text-stone-900 rounded-tl-xs border border-stone-200'
                      }`}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>
                      {isUser && (
                        <div className="flex justify-end mt-1">
                          <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Bottom Bar: Pinned Interactive Reply Input (Static / Fixed, shrink-0) */}
            <div className="p-3.5 sm:p-4 border-t border-stone-100 bg-white shrink-0">
              {!activeConv.isSuppressed ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
                    placeholder="Ketik balasan pesan WhatsApp simulasi..."
                    className="flex-1 px-4 py-2.5 rounded-full bg-stone-50 border border-stone-200/80 text-xs sm:text-sm text-stone-800 focus:outline-none focus:border-[#009BAD] focus:bg-white transition-all placeholder:text-stone-400"
                  />
                  <button
                    type="button"
                    onClick={handleSendReply}
                    disabled={!replyInput.trim()}
                    className="px-5 py-2.5 rounded-full bg-[#009BAD] hover:bg-[#008797] disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim</span>
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    Kontak ini telah di-suppress (Opt-out). Pengiriman pesan keluar dinonaktifkan secara permanen.
                  </span>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-stone-400">
            <MessageSquare className="w-8 h-8 text-stone-300 mb-2" />
            <p>Pilih salah satu thread percakapan di kolom kiri.</p>
          </div>
        )}
      </div>

      {/* Floating Action Toast */}
      {toastMessage && (
        <aside
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-2.5 bg-[#181A20] text-white text-xs font-semibold rounded-full shadow-xl border border-white/10 animate-fade-in"
        >
          {toastMessage}
        </aside>
      )}
    </div>
  )
}
