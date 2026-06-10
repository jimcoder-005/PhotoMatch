import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../context/AuthContext'

function ClientMessagesPanel() {
  const { currentUser, markConversationRead, sendConversationReply } = useAuth()
  const [selectedConversationId, setSelectedConversationId] = useState(null)
  const [replyText, setReplyText] = useState('')

  const conversations = useMemo(
    () => [...(currentUser?.conversations || [])].sort((first, second) => new Date(second.latestAt) - new Date(first.latestAt)),
    [currentUser?.conversations],
  )

  useEffect(() => {
    if (!conversations.length) {
      setSelectedConversationId(null)
      return
    }

    setSelectedConversationId((current) =>
      current && conversations.some((conversation) => conversation.id === current)
        ? current
        : conversations[0].id,
    )
  }, [conversations])

  useEffect(() => {
    if (!selectedConversationId) {
      return
    }

    const selectedConversation = conversations.find((conversation) => conversation.id === selectedConversationId)

    if (selectedConversation?.unread) {
      markConversationRead(selectedConversationId)
    }
  }, [conversations, markConversationRead, selectedConversationId])

  const selectedConversation = conversations.find((conversation) => conversation.id === selectedConversationId) || null

  function handleReplySubmit(event) {
    event.preventDefault()

    if (!selectedConversation || !replyText.trim()) {
      return
    }

    sendConversationReply(selectedConversation.id, replyText.trim())
    setReplyText('')
  }

  if (!conversations.length) {
    return (
      <EmptyState text="No messages yet. Send a message from a photographer card, profile, or Smart Match result to start a conversation." />
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
      <div className="space-y-3">
        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            type="button"
            onClick={() => setSelectedConversationId(conversation.id)}
            className={`w-full rounded-[1.5rem] border px-4 py-4 text-left transition ${
              conversation.id === selectedConversationId
                ? 'border-[#54624d] bg-[#f6f3ed] shadow-[0_14px_34px_rgba(43,36,31,0.08)]'
                : 'border-[color:var(--color-stroke)] bg-white hover:bg-sand/60'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-ink">{conversation.photographerName}</p>
                <p className="mt-1 line-clamp-2 text-sm text-soft-ink">{conversation.latestPreview}</p>
              </div>
              <div className="flex items-center gap-2">
                {conversation.unread ? <span className="h-2.5 w-2.5 rounded-full bg-olive" /> : null}
                <span className="text-xs font-semibold uppercase tracking-[0.15em] text-soft-ink">
                  {formatDateTime(conversation.latestAt)}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-white p-5">
        {selectedConversation ? (
          <>
            <div className="border-b border-[color:var(--color-stroke)] pb-4">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-gold">Conversation</p>
              <h3 className="mt-3 font-display text-4xl leading-none text-ink">
                {selectedConversation.photographerName}
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <InlineDetail label="Shoot type" value={selectedConversation.details?.shootType || 'Not shared yet'} />
                <InlineDetail label="Location" value={selectedConversation.details?.location || 'Not shared yet'} />
                <InlineDetail label="Date" value={selectedConversation.details?.date || 'Flexible'} />
                <InlineDetail label="Budget" value={selectedConversation.details?.budget || 'Not shared yet'} />
              </div>
            </div>

            <div className="mt-5 max-h-[22rem] space-y-3 overflow-y-auto pr-1">
              {selectedConversation.messages.map((message) => (
                <div
                  key={message.id}
                  className={`max-w-[85%] rounded-[1.4rem] px-4 py-3 text-sm leading-7 shadow-[0_10px_24px_rgba(43,36,31,0.06)] ${
                    message.sender === 'client'
                      ? 'ml-auto bg-olive text-white'
                      : 'bg-sand text-ink'
                  }`}
                >
                  <p>{message.text}</p>
                  <p className={`mt-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] ${
                    message.sender === 'client' ? 'text-[#e7ddd0]' : 'text-soft-ink'
                  }`}>
                    {formatDateTime(message.sentAt)}
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handleReplySubmit} className="mt-5 space-y-3 border-t border-[color:var(--color-stroke)] pt-5">
              <textarea
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
                placeholder="Write your reply here."
                rows={4}
                className="min-h-[7rem] w-full rounded-[1.5rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] px-4 py-3 text-sm text-ink outline-none transition focus:border-gold"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]"
                >
                  Send
                </button>
              </div>
            </form>
          </>
        ) : (
          <EmptyState text="Select a conversation to view the full message thread." />
        )}
      </div>
    </div>
  )
}

function InlineDetail({ label, value }) {
  return (
    <div className="rounded-[1.3rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] px-4 py-3">
      <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-gold">{label}</p>
      <p className="mt-2 text-sm text-soft-ink">{value}</p>
    </div>
  )
}

function EmptyState({ text }) {
  return <p className="rounded-[1.5rem] bg-sand/60 px-4 py-4 text-sm leading-7 text-soft-ink">{text}</p>
}

function formatDateTime(value) {
  if (!value) {
    return 'Now'
  }

  return new Date(value).toLocaleString('en-SG', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default ClientMessagesPanel
