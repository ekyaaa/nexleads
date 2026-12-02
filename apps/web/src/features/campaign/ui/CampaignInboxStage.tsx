import React, { useMemo, useState } from 'react'
import {
  ArrowRight,
  Building2,
  CheckCheck,
  Inbox,
  Mail,
  MessageSquare,
  Search,
  Send,
  User,
} from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { ActionButton } from '@/shared/ui'
import { deriveCampaignSentMessages, type SentCampaignMessage } from '../model/inbox.rules'

export interface CampaignInboxStageProps {
  onBackToOutreach: () => void
  onNavigateToSalesInbox?: () => void
}

function formatSentTimestamp(raw: string): string {
  const parsed = Date.parse(raw)
  if (!Number.isFinite(parsed)) return raw
  return new Date(parsed).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const CampaignInboxStage: React.FC<CampaignInboxStageProps> = ({
  onBackToOutreach,
  onNavigateToSalesInbox,
}) => {
  const { state } = useNexLeadsStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [channelFilter, setChannelFilter] = useState<'all' | 'whatsapp' | 'email'>('all')
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null)

  const sentMessages = useMemo(
    () =>
      deriveCampaignSentMessages({
        campaign: state.campaign,
        companies: state.companies,
        contacts: state.contacts,
        drafts: state.drafts,
        conversations: state.conversations,
      }),
    [
      state.campaign,
      state.companies,
      state.contacts,
      state.drafts,
      state.conversations,
    ]
  )

  const filteredMessages = useMemo(() => {
    return sentMessages.filter((msg) => {
      if (channelFilter !== 'all' && msg.channel !== channelFilter) return false
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        return (
          msg.companyName.toLowerCase().includes(q) ||
          msg.contactName.toLowerCase().includes(q) ||
          msg.contactRole.toLowerCase().includes(q) ||
          msg.content.toLowerCase().includes(q) ||
          (msg.subject || '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [sentMessages, channelFilter, searchQuery])

  const activeMessage: SentCampaignMessage | undefined = useMemo(() => {
    if (filteredMessages.length === 0) return undefined
    if (selectedMessageId) {
      const match = filteredMessages.find((m) => m.id === selectedMessageId)
      if (match) return match
    }
    return filteredMessages[0]
  }, [filteredMessages, selectedMessageId])

  const emailCount = sentMessages.filter((m) => m.channel === 'email').length
  const whatsappCount = sentMessages.filter((m) => m.channel === 'whatsapp').length

  return (
    <div className="w-full flex flex-col gap-6 animate-fade-in">
      {/* 1. Top Bar: Campaign Sent Outreach Summary & Filters */}
      <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-sm font-bold text-stone-900">
              Inbox Otomasi Kampanye: {state.campaign.name}
            </h2>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-[#00636F] border border-teal-200">
              {sentMessages.length} Pesan Terkirim
            </span>
            {sentMessages.length > 0 && (
              <>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  WhatsApp: {whatsappCount}
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 border border-stone-200">
                  Email: {emailCount}
                </span>
              </>
            )}
          </div>
          <p className="text-xs text-stone-600">
            Seluruh pesan outreach yang sudah dikirim melalui otomasi pada kampanye ini.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari perusahaan, PIC, pesan..."
              aria-label="Cari pesan terkirim kampanye"
              className="w-full h-9 pl-9 pr-3 rounded-full bg-stone-50 border border-stone-200 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-[#009BAD] focus:ring-1 focus:ring-[#009BAD]/20 transition-all"
            />
          </div>

          <select
            value={channelFilter}
            onChange={(e) =>
              setChannelFilter(e.target.value as 'all' | 'whatsapp' | 'email')
            }
            aria-label="Filter kanal pesan terkirim"
            className="h-9 px-3 rounded-full bg-stone-50 border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Kanal</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
          </select>
        </div>
      </div>

      {/* 2. Empty State when Campaign has 0 Sent Messages */}
      {sentMessages.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-600">
            <Inbox className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="max-w-md">
            <h3 className="text-sm font-bold text-stone-900">
              Belum ada pesan otomasi yang terkirim
            </h3>
            <p className="text-xs text-stone-600 mt-1 leading-relaxed">
              Jalankan otomasi atau simulasi kirim di Outreach Studio untuk kampanye{' '}
              <span className="font-semibold text-stone-800">{state.campaign.name}</span>{' '}
              agar seluruh pesan terkirim tercatat di sini.
            </p>
          </div>
          <ActionButton
            variant="brand"
            icon={<Send className="w-3.5 h-3.5" aria-hidden="true" />}
            onClick={onBackToOutreach}
            className="mt-1"
          >
            Kembali ke Outreach Studio
          </ActionButton>
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col items-center text-center gap-2">
          <p className="text-sm font-bold text-stone-900">
            Tidak ada pesan yang cocok dengan filter saat ini
          </p>
          <p className="text-xs text-stone-600">
            Ubah kata kunci pencarian atau pilih Semua Kanal untuk melihat pesan terkirim.
          </p>
        </div>
      ) : (
        /* 3. Split Inbox List & Message Detail */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Sent Messages List */}
          <div className="lg:col-span-5 p-4 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3 px-1">
              <div className="flex items-center gap-2">
                <Inbox className="w-4 h-4 text-[#007B8A]" aria-hidden="true" />
                <h3 className="text-sm font-bold text-stone-900">
                  Daftar Pesan Terkirim
                </h3>
              </div>
              <span className="text-xs font-semibold text-stone-600">
                {filteredMessages.length} pesan
              </span>
            </div>

            <div className="flex flex-col gap-2 max-h-[560px] overflow-y-auto pr-0.5">
              {filteredMessages.map((msg) => {
                const isSelected = msg.id === activeMessage?.id
                return (
                  <button
                    key={msg.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedMessageId(msg.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#009BAD] ${
                      isSelected
                        ? 'bg-[#009BAD]/5 border-[#009BAD] shadow-2xs'
                        : 'bg-stone-50/70 hover:bg-stone-100/80 border-stone-200/80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug truncate ${
                            isSelected ? 'text-[#00636F]' : 'text-stone-900'
                          }`}
                        >
                          {msg.companyName}
                        </p>
                        <p className="text-[11px] text-stone-600 truncate mt-0.5">
                          PIC: {msg.contactName} ({msg.contactRole})
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 border ${
                          msg.channel === 'whatsapp'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-teal-50 text-[#00636F] border-teal-200'
                        }`}
                      >
                        {msg.channel === 'whatsapp' ? (
                          <MessageSquare className="w-2.5 h-2.5" aria-hidden="true" />
                        ) : (
                          <Mail className="w-2.5 h-2.5" aria-hidden="true" />
                        )}
                        <span>{msg.channel === 'whatsapp' ? 'WhatsApp' : 'Email'}</span>
                      </span>
                    </div>

                    {msg.subject && (
                      <p className="text-[11px] font-semibold text-stone-800 truncate">
                        {msg.subject}
                      </p>
                    )}

                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {msg.content}
                    </p>

                    <div className="flex items-center justify-between pt-1.5 border-t border-stone-200/60 text-[11px]">
                      <span className="inline-flex items-center gap-1 text-stone-600">
                        <CheckCheck className="w-3.5 h-3.5 text-[#007B8A]" aria-hidden="true" />
                        <span>{formatSentTimestamp(msg.sentAt)}</span>
                      </span>

                      {msg.hasReply && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                          Ada Balasan
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Right Column: Selected Message Detail */}
          {activeMessage && (
            <div className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-white border border-stone-200/80 shadow-xs flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-stone-100 pb-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#007B8A]" aria-hidden="true" />
                    <h3 className="text-base font-bold text-stone-900">
                      {activeMessage.companyName}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-stone-600 flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-stone-500" aria-hidden="true" />
                      <strong className="text-stone-800">{activeMessage.contactName}</strong>
                      <span>({activeMessage.contactRole})</span>
                    </span>
                    <span className="text-stone-400">•</span>
                    <span>{activeMessage.contactAddress}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                      activeMessage.channel === 'whatsapp'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-teal-50 text-[#00636F] border-teal-200'
                    }`}
                  >
                    {activeMessage.channel === 'whatsapp' ? (
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{activeMessage.channel === 'whatsapp' ? 'WhatsApp' : 'Email'}</span>
                  </span>
                </div>
              </div>

              {activeMessage.subject && (
                <div className="px-4 py-2.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs">
                  <span className="font-semibold text-stone-600 mr-2">Subjek:</span>
                  <span className="font-bold text-stone-900">{activeMessage.subject}</span>
                </div>
              )}

              <div className="p-4 rounded-xl bg-stone-50/70 border border-stone-200/80 flex flex-col gap-3">
                <div className="flex items-center justify-between text-[11px] text-stone-600 border-b border-stone-200/60 pb-2">
                  <span className="font-semibold text-stone-800">Pesan Terkirim (Otomasi)</span>
                  <span className="inline-flex items-center gap-1">
                    <CheckCheck className="w-3.5 h-3.5 text-[#007B8A]" aria-hidden="true" />
                    <span>{formatSentTimestamp(activeMessage.sentAt)}</span>
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-stone-800 leading-relaxed whitespace-pre-wrap">
                  {activeMessage.content}
                </p>
              </div>

              {activeMessage.hasReply && activeMessage.latestReplyText && (
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[11px] text-emerald-800">
                    <span className="font-bold">Balasan Prospek</span>
                    {activeMessage.latestReplyAt && (
                      <span>{formatSentTimestamp(activeMessage.latestReplyAt)}</span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-900 leading-relaxed whitespace-pre-wrap">
                    {activeMessage.latestReplyText}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-stone-100 flex-wrap">
                <ActionButton variant="secondary" onClick={onBackToOutreach}>
                  Kembali ke Outreach Studio
                </ActionButton>

                {onNavigateToSalesInbox && (
                  <ActionButton
                    variant="brand"
                    onClick={onNavigateToSalesInbox}
                  >
                    <span>Buka di Sales Inbox</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </ActionButton>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
