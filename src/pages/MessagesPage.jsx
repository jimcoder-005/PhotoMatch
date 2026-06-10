import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const REQUEST_STAGES = ['Quoting', 'Shoot Prep', 'Finished']
const initialComposer = {
  photographerId: '',
  photographerUserId: '',
  photographerName: '',
  photographerImageUrl: '',
  clientUserId: '',
  clientName: '',
  clientImageUrl: '',
  shootType: '',
  location: '',
  date: '',
  time: '',
  budget: '',
  message: '',
  extraRemarks: '',
  estimatedDuration: '',
  deliverables: '',
  mode: 'message',
}

const initialQuoteDraft = {
  packageName: '',
  packagePrice: '',
  depositAmount: '',
  shootType: '',
  location: '',
  date: '',
  time: '',
  estimatedDuration: '',
  numberOfPhotographers: '1',
  deliverables: '',
  note: '',
}

const messageTemplates = [
  {
    id: 'availability',
    title: 'Ask availability',
    text: 'Hi, I found your profile on PhotoMatch. Are you available for my shoot on [date] at [location]?',
  },
  {
    id: 'packages',
    title: 'Ask for package details',
    text: 'Hi, I’m interested in your photography services. Could you share more details about your packages and what is included?',
  },
  {
    id: 'portfolio',
    title: 'Ask for portfolio samples',
    text: 'Hi, I like your profile. Could you share more portfolio samples related to my shoot type?',
  },
  {
    id: 'simple-quote',
    title: 'Simple quote template',
    text: 'Hi [photographer], I would like to request a quote for my shoot.\n\nType of shoot:\nBudget:',
  },
  {
    id: 'confirm',
    title: 'Confirm booking details',
    text: 'Hi, I would like to confirm the shoot details with you before booking.',
  },
]

const photographerMessageTemplates = [
  {
    id: 'listing-intro',
    title: 'Introduce yourself',
    text: 'Hi [client], thanks for sharing your request on PhotoMatch. I would love to learn more about your [shoot type] shoot and see if my style is a good fit.',
  },
  {
    id: 'style-samples',
    title: 'Share style samples',
    text: 'Hi [client], I’ve attached a few sample photos that reflect how I can shoot your [shoot type] request. I hope this style matches what you have in mind.',
  },
  {
    id: 'availability',
    title: 'Ask availability details',
    text: 'Hi [client], I’m interested in your request. Could you confirm whether [date] at [location] is still the plan?',
  },
]

function getStageSelectClassName(stage) {
  switch (stage) {
    case 'Quoting':
      return 'border-[#f2a93b] bg-[#fff1d8] text-[#8f5200]'
    case 'Shoot Prep':
      return 'border-[#8f82ff] bg-[#ede9ff] text-[#4338ca]'
    case 'Finished':
      return 'border-[#58c37d] bg-[#e5f9eb] text-[#18733b]'
    default:
      return 'border-[color:var(--color-stroke)] bg-white text-ink'
  }
}

function getStageCardClassName(stage) {
  switch (stage) {
    case 'Quoting':
      return 'border-[#f2d19a] bg-[#fff8ec]'
    case 'Shoot Prep':
      return 'border-[#cfc6ff] bg-[#f6f3ff]'
    case 'Finished':
      return 'border-[#bfe4c9] bg-[#eefaf1]'
    default:
      return 'border-[color:var(--color-stroke)] bg-[#fffdf9]'
  }
}

function getStageTitleClassName(stage) {
  switch (stage) {
    case 'Quoting':
      return 'text-[#b7791f]'
    case 'Shoot Prep':
      return 'text-[#5b4be1]'
    case 'Finished':
      return 'text-[#22804a]'
    default:
      return 'text-gold'
  }
}

function getStagePrimaryButtonClassName(stage) {
  switch (stage) {
    case 'Quoting':
      return 'bg-[#f2a93b] text-white hover:bg-[#de9525]'
    case 'Shoot Prep':
      return 'bg-[#6f5be8] text-white hover:bg-[#5f4cd3]'
    case 'Finished':
      return 'bg-[#2ea85f] text-white hover:bg-[#24884d]'
    default:
      return 'bg-olive text-white hover:bg-[#46523f]'
  }
}

function getStageSecondaryButtonClassName(stage) {
  switch (stage) {
    case 'Quoting':
      return 'border-[#f2d19a] bg-[#fff8ec] text-[#8f5200] hover:bg-[#ffefcf]'
    case 'Shoot Prep':
      return 'border-[#cfc6ff] bg-[#f6f3ff] text-[#4338ca] hover:bg-[#ede9ff]'
    case 'Finished':
      return 'border-[#bfe4c9] bg-[#eefaf1] text-[#18733b] hover:bg-[#e3f6e8]'
    default:
      return 'border-[color:var(--color-stroke)] bg-white text-ink hover:bg-sand'
  }
}

function normalizeConversationStage(stage) {
  if (REQUEST_STAGES.includes(stage)) {
    return stage
  }

  if (stage === 'Planning') {
    return 'Quoting'
  }

  if (stage === 'Agreement') {
    return 'Shoot Prep'
  }

  if (stage === 'Finalised') {
    return 'Finished'
  }

  return 'Quoting'
}

function MessagesPage() {
  usePageTitle('Messages | PhotoMatch')
  const location = useLocation()
  const navigate = useNavigate()
  const {
    currentUser,
    users,
    markConversationRead,
    deleteConversation,
    sendConversationReply,
    sendConversationQuote,
    respondToConversationQuote,
    startConversation,
    updateConversationDetails,
    updateConversationStage,
    updateBookingStatus,
  } = useAuth()
  const [selectedConversationId, setSelectedConversationId] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [composer, setComposer] = useState(initialComposer)
  const [showDetailsEditor, setShowDetailsEditor] = useState(false)
  const [composeError, setComposeError] = useState('')
  const [summaryDraft, setSummaryDraft] = useState(buildSummarySeed(initialComposer))
  const [conversationRecords, setConversationRecords] = useState([])
  const [isSending, setIsSending] = useState(false)
  const [isReplying, setIsReplying] = useState(false)
  const [replyMode, setReplyMode] = useState('message')
  const [quoteDraft, setQuoteDraft] = useState(initialQuoteDraft)
  const [isRespondingToQuote, setIsRespondingToQuote] = useState(false)
  const [isUpdatingSummary, setIsUpdatingSummary] = useState(false)
  const [summaryStatus, setSummaryStatus] = useState('')
  const [activeTemplateId, setActiveTemplateId] = useState('')
  const [quoteSuccessMessage, setQuoteSuccessMessage] = useState('')
  const [selectedAttachments, setSelectedAttachments] = useState([])
  const [attachmentUploadStatus, setAttachmentUploadStatus] = useState('')
  const [deleteStatus, setDeleteStatus] = useState('')
  const composeAttachmentInputRef = useRef(null)
  const replyAttachmentInputRef = useRef(null)

  useEffect(() => {
    const nextConversations = currentUser?.conversations || []

    setConversationRecords((current) => {
      if (!nextConversations.length && current.length) {
        return current
      }

      if (nextConversations.length < current.length) {
        return current
      }

      return nextConversations
    })
  }, [currentUser?.conversations])

  const conversations = useMemo(
    () => [...conversationRecords].sort((first, second) => new Date(second.latestAt) - new Date(first.latestAt)),
    [conversationRecords],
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
    const requestedConversationId = location.state?.selectedConversationId

    if (requestedConversationId && conversations.some((conversation) => conversation.id === requestedConversationId)) {
      setSelectedConversationId(requestedConversationId)
      navigate(currentUser?.role === 'photographer' ? '/photographer-enquiries' : '/messages', { replace: true, state: null })
      return
    }

    const incomingComposer = location.state?.composer

    const hasIncomingTarget = incomingComposer?.photographerId || incomingComposer?.clientName || incomingComposer?.clientUserId

    if (!hasIncomingTarget) {
      return
    }

    const existingConversation = conversations.find(
      (conversation) =>
        currentUser?.role === 'photographer'
          ? (incomingComposer.clientUserId
              ? conversation.clientUserId === incomingComposer.clientUserId
              : conversation.clientName === incomingComposer.clientName)
          : conversation.photographerId === incomingComposer.photographerId,
    )

    if (existingConversation) {
      setSelectedConversationId(existingConversation.id)
      setComposer(initialComposer)
      setSummaryDraft(buildSummarySeed(existingConversation.details || initialComposer))
      setShowDetailsEditor(false)
      setComposeError('')
      setSummaryStatus('')
      setActiveTemplateId('')
      setQuoteSuccessMessage('')
      navigate(currentUser?.role === 'photographer' ? '/photographer-enquiries' : '/messages', { replace: true, state: null })
      return
    }

    const nextComposer = {
      ...initialComposer,
      ...incomingComposer,
      mode: 'message',
    }

    setSelectedConversationId(null)
    setComposer(nextComposer)
    setSummaryDraft(buildSummarySeed(initialComposer))
    setShowDetailsEditor(false)
    setComposeError('')
    setSummaryStatus('')
    setActiveTemplateId('')
    setQuoteSuccessMessage('')
    setSelectedAttachments(incomingComposer.stylePhotoUrls || [])
    setAttachmentUploadStatus('')
    navigate(currentUser?.role === 'photographer' ? '/photographer-enquiries' : '/messages', { replace: true, state: null })
  }, [conversations, currentUser?.role, location.state, navigate])

  useEffect(() => {
    if (!selectedConversationId) {
      return
    }

    const selectedConversation = conversations.find((conversation) => conversation.id === selectedConversationId)
    const hasPersistedConversation = currentUser?.conversations?.some(
      (conversation) => conversation.id === selectedConversationId,
    )

    if (selectedConversation?.unread && hasPersistedConversation) {
      markConversationRead(selectedConversationId)
    }
  }, [conversations, currentUser?.conversations, markConversationRead, selectedConversationId])

  useEffect(() => {
    setSelectedAttachments([])
    setAttachmentUploadStatus('')
    setDeleteStatus('')
    setReplyMode('message')
  }, [selectedConversationId])

  const selectedConversation = conversations.find((conversation) => conversation.id === selectedConversationId) || null
  const selectedBooking = currentUser?.bookings?.find((booking) => booking.conversationId === selectedConversationId) || null
  const composerHasTarget = currentUser?.role === 'photographer'
    ? Boolean(composer.clientUserId || composer.clientName)
    : Boolean(composer.photographerId)
  const isComposingNewMessage = composerHasTarget && !selectedConversation
  const currentStage = normalizeConversationStage(
    selectedConversation?.stage || (isComposingNewMessage ? 'Quoting' : 'Quoting'),
  )
  useEffect(() => {
    if (isComposingNewMessage) {
      setSummaryDraft(buildSummarySeed(initialComposer))
      setSummaryStatus('')
      return
    }

    if (selectedConversation?.details) {
      setSummaryDraft(buildSummarySeed(selectedConversation.details))
      setSummaryStatus('')
      return
    }

    setSummaryDraft(buildSummarySeed(initialComposer))
    setSummaryStatus('')
  }, [composer, isComposingNewMessage, selectedConversation])

  useEffect(() => {
    if (!selectedConversation) {
      setQuoteDraft(initialQuoteDraft)
      return
    }

    setQuoteDraft(buildQuoteDraftSeed(selectedConversation.details))
  }, [selectedConversation])

  if (!currentUser) {
    return (
      <AccessMessage
        title="Log in to view your messages"
        description="Create or access your PhotoMatch account to keep all conversations in one place."
        primaryHref="/login?redirect=%2Fmessages"
        primaryLabel="Log In"
        secondaryHref="/signup?redirect=%2Fmessages"
        secondaryLabel="Create Account"
      />
    )
  }

  function updateComposerField(name, value) {
    setComposer((current) => ({
      ...current,
      [name]: value,
    }))
    if (composeError) {
      setComposeError('')
    }
  }

  function handleDeleteConversation() {
    if (!selectedConversation) {
      return
    }

    const deletedConversationId = selectedConversation.id
    const nextConversation = conversations.find((conversation) => conversation.id !== deletedConversationId) || null

    deleteConversation(deletedConversationId)
    setConversationRecords((current) => current.filter((conversation) => conversation.id !== deletedConversationId))
    setSelectedConversationId(nextConversation?.id || null)
    setReplyText('')
    setSelectedAttachments([])
    setAttachmentUploadStatus('')
    setComposeError('')
    setQuoteSuccessMessage('')
    setSummaryStatus('')
    setDeleteStatus('Conversation deleted.')
  }

  function removeAttachment(photoUrl) {
    setSelectedAttachments((current) => current.filter((item) => item !== photoUrl))
  }

  function handleAttachmentUpload(event) {
    const files = Array.from(event.target.files || [])

    if (!files.length) {
      return
    }

    Promise.all(
      files.map(
        (file) =>
          compressImageFile(file),
      ),
    )
      .then((uploadedUrls) => {
        const cleanUrls = uploadedUrls.filter(Boolean)

        setSelectedAttachments((current) => [...new Set([...current, ...cleanUrls])])

        setAttachmentUploadStatus(
          cleanUrls.length
            ? `${cleanUrls.length} ${cleanUrls.length === 1 ? 'image' : 'images'} attached.`
            : '',
        )
      })
      .catch(() => {
        setAttachmentUploadStatus('We could not upload those images. Please try again.')
      })
      .finally(() => {
        event.target.value = ''
      })
  }

  function updateSummaryDraft(field, value) {
    setSummaryDraft((current) => ({
      ...current,
      [field]: value,
    }))
    if (summaryStatus) {
      setSummaryStatus('')
    }
  }

  function updateQuoteDraft(field, value) {
    setQuoteDraft((current) => ({
      ...current,
      [field]: value,
    }))

    if (composeError) {
      setComposeError('')
    }
  }


  function handleApplyTemplate(template) {
    const nextMessage = populateTemplate(template.text, {
      photographerName: composer.photographerName,
      clientName: composer.clientName,
      shootType: summaryDraft.shootType,
      location: summaryDraft.location,
      date: summaryDraft.date,
      budget: summaryDraft.budget,
      remarks: summaryDraft.extraRemarks,
    })

    setActiveTemplateId(template.id)
    updateComposerField('message', nextMessage)
  }


  function getComposePeerName() {
    return getComposerPeerName(composer, currentUser)
  }

  function updateSelectedConversationStage(nextStage, successMessage) {
    if (!selectedConversation) {
      return
    }

      setConversationRecords((current) =>
        current.map((conversation) =>
          conversation.id === selectedConversation.id
            ? {
              ...conversation,
              stage: nextStage,
              updatedAt: new Date().toISOString(),
            }
          : conversation,
      ),
    )

    updateConversationStage(selectedConversation.id, nextStage)
    setQuoteSuccessMessage(successMessage)
  }

  function handleCancelBooking() {
    if (!selectedBooking || selectedBooking.status === 'completed') {
      return
    }

    updateBookingStatus(selectedBooking.id, 'cancelled')
    setQuoteSuccessMessage('Booking cancelled.')
  }

  function handleCompleteBooking() {
    if (!selectedBooking) {
      return
    }

    updateBookingStatus(selectedBooking.id, 'completed')
    setQuoteSuccessMessage('Booking marked as completed.')
  }

  function handleStageSelectChange(nextStage) {
    if (!selectedConversation) {
      return
    }

    if (nextStage === currentStage) {
      return
    }

    updateSelectedConversationStage(nextStage, `Status updated to ${nextStage}.`)
  }

  function handleSummaryUpdate() {
    if (isUpdatingSummary) {
      return
    }

    setIsUpdatingSummary(true)

    if (isComposingNewMessage) {
      setComposer((current) => ({
        ...current,
        ...summaryDraft,
      }))
      setSummaryStatus('Summary updated. It will be included when you send the message.')
      setIsUpdatingSummary(false)
      return
    }

    if (!selectedConversation) {
      setIsUpdatingSummary(false)
      return
    }

    const nextDetails = {
      ...selectedConversation.details,
      ...summaryDraft,
    }

    setConversationRecords((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              details: nextDetails,
            }
          : conversation,
      ),
    )

    try {
      updateConversationDetails(selectedConversation.id, summaryDraft)
      setSummaryStatus('Summary updated.')
    } catch {
      setSummaryStatus('We could not save the updated summary right now.')
    } finally {
      setIsUpdatingSummary(false)
    }
  }

  function handleComposerKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleComposeSend()
    }
  }

  function handleReplyKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleReplySend()
    }
  }

  function handleReplySend() {
    if (!selectedConversation || isReplying) {
      return
    }

    if (replyMode === 'quote') {
      handleQuoteSend()
      return
    }

    if (!replyText.trim()) {
      return
    }

    const normalizedReply = replyText.trim()
    const sentAt = new Date().toISOString()

    setIsReplying(true)
    setComposeError('')

    setConversationRecords((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              latestPreview: normalizedReply,
              latestAt: sentAt,
              unread: false,
              messages: [
                ...conversation.messages,
                {
                  id: `message-${Date.now()}`,
                  sender: currentUser.role,
                  text: normalizedReply,
                  sentAt,
                  stylePhotoUrls: selectedAttachments,
                },
              ],
            }
          : conversation,
      ),
    )

    setReplyText('')
    setSelectedAttachments([])
    setIsReplying(false)

    window.setTimeout(() => {
      try {
        const updatedUser = sendConversationReply(
          selectedConversation.id,
          normalizedReply,
          selectedAttachments,
        )

        if (updatedUser?.conversations) {
          setConversationRecords(updatedUser.conversations)
        }
      } catch {
        setComposeError('Your reply was shown locally, but we could not save it yet. Please refresh and try again.')
      }
    }, 0)
  }

  function handleQuoteSend() {
    if (!selectedConversation || currentUser?.role !== 'photographer') {
      return
    }

    const normalizedPackageName = quoteDraft.packageName.trim()
    const normalizedPackagePrice = quoteDraft.packagePrice.trim()

    if (!normalizedPackageName || !normalizedPackagePrice) {
      setComposeError('Please add at least a quote title and quote price before sending.')
      return
    }

    const sentAt = new Date().toISOString()
    const nextQuote = {
      quoteId: `quote-${Date.now()}`,
      packageName: normalizedPackageName,
      packagePrice: normalizedPackagePrice,
      depositAmount: quoteDraft.depositAmount.trim(),
      deliverables: quoteDraft.deliverables
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      note: quoteDraft.note.trim(),
      shootType: quoteDraft.shootType.trim(),
      location: quoteDraft.location.trim(),
      date: quoteDraft.date.trim(),
      time: quoteDraft.time.trim(),
      estimatedDuration: quoteDraft.estimatedDuration.trim(),
      numberOfPhotographers: quoteDraft.numberOfPhotographers.trim(),
      status: 'pending',
      sentAt,
    }

    setIsReplying(true)
    setComposeError('')

    setConversationRecords((current) =>
      current.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              latestPreview: `Final quotation sent${nextQuote.packagePrice ? `: ${nextQuote.packagePrice}` : ''}`,
              latestAt: sentAt,
              unread: false,
              stage: 'Quoting',
              details: {
                ...conversation.details,
                pendingQuote: nextQuote,
                packageName: nextQuote.packageName,
                quoteAmount: nextQuote.packagePrice,
                depositAmount: nextQuote.depositAmount,
                deliverables: nextQuote.deliverables,
                shootType: nextQuote.shootType || conversation.details?.shootType || '',
                location: nextQuote.location || conversation.details?.location || '',
                date: nextQuote.date || conversation.details?.date || '',
                time: nextQuote.time || conversation.details?.time || '',
                estimatedDuration: nextQuote.estimatedDuration || conversation.details?.estimatedDuration || '',
                numberOfPhotographers: nextQuote.numberOfPhotographers || conversation.details?.numberOfPhotographers || '',
              },
              messages: [
                ...conversation.messages,
                {
                  id: `message-${Date.now()}`,
                  sender: currentUser.role,
                  kind: 'quote',
                  text: nextQuote.note || 'Final quotation ready for review.',
                  sentAt,
                  quote: nextQuote,
                },
              ],
            }
          : conversation,
      ),
    )

    setReplyMode('message')
    setQuoteDraft(buildQuoteDraftSeed({
      ...selectedConversation.details,
      ...quoteDraft,
    }))
    setQuoteSuccessMessage('Quotation sent.')
    setIsReplying(false)

    window.setTimeout(() => {
      try {
        const updatedUser = sendConversationQuote(selectedConversation.id, {
          packageName: normalizedPackageName,
          packagePrice: normalizedPackagePrice,
          depositAmount: quoteDraft.depositAmount.trim(),
          shootType: quoteDraft.shootType.trim(),
          location: quoteDraft.location.trim(),
          date: quoteDraft.date.trim(),
          time: quoteDraft.time.trim(),
          estimatedDuration: quoteDraft.estimatedDuration.trim(),
          numberOfPhotographers: quoteDraft.numberOfPhotographers.trim(),
          deliverables: quoteDraft.deliverables,
          note: quoteDraft.note.trim(),
        })

        if (updatedUser?.conversations) {
          setConversationRecords(updatedUser.conversations)
        }
      } catch {
        setComposeError('Your quote was shown locally, but we could not save it yet. Please try again.')
      }
    }, 0)
  }

  function handleQuoteResponse(decision) {
    if (!selectedConversation || currentUser?.role !== 'client' || isRespondingToQuote) {
      return
    }

    const selectedQuote = selectedConversation.details?.pendingQuote

    if (!selectedQuote || selectedQuote.status !== 'pending') {
      return
    }

    setIsRespondingToQuote(true)
    setComposeError('')

    try {
      const updatedUser = respondToConversationQuote(selectedConversation.id, decision)

      if (decision === 'accepted') {
        setQuoteSuccessMessage('Quotation accepted. Shoot Prep is now active.')
      } else {
        setQuoteSuccessMessage('Quotation rejected.')
      }

      if (updatedUser?.conversations) {
        setConversationRecords(updatedUser.conversations)
      }
    } catch {
      setComposeError('We could not update this quote right now. Please try again.')
    } finally {
      setIsRespondingToQuote(false)
    }
  }

  function buildOptimisticConversation() {
    const sentAt = new Date().toISOString()
    const automatedReplyText = 'Thanks for reaching out. I will review your message and reply soon.'
    const outgoingText = composer.message.trim()
    const outgoingStylePhotoUrls = selectedAttachments

    return {
      id: `conversation-${Date.now()}`,
      photographerId: currentUser.role === 'photographer' ? (composer.photographerId || currentUser.linkedCreatorId || '') : composer.photographerId,
      photographerUserId: currentUser.role === 'photographer' ? currentUser.id : composer.photographerUserId || '',
      photographerName: currentUser.role === 'photographer' ? currentUser.name : composer.photographerName,
      photographerImageUrl: currentUser.role === 'photographer' ? (currentUser.profileImageUrl || '') : (composer.photographerImageUrl || ''),
      clientUserId: composer.clientUserId || '',
      clientName: composer.clientName || '',
      clientImageUrl: composer.clientImageUrl || '',
      latestPreview: outgoingText,
      latestAt: sentAt,
      unread: false,
      details: {
        photographerId: currentUser.role === 'photographer' ? (composer.photographerId || currentUser.linkedCreatorId || '') : composer.photographerId,
        photographerName: currentUser.role === 'photographer' ? currentUser.name : composer.photographerName,
        shootType: '',
        location: '',
        date: '',
        time: '',
        budget: '',
        estimatedDuration: '',
        deliverables: '',
        mode: composer.mode || 'message',
        message: outgoingText,
        extraRemarks: '',
      },
      updatedAt: sentAt,
      stage: 'Quoting',
      messages: [
        {
          id: `message-${Date.now()}`,
          sender: currentUser.role,
          text: outgoingText,
          sentAt,
          stylePhotoUrls: outgoingStylePhotoUrls,
        },
        {
          id: `message-${Date.now()}-reply`,
          sender: currentUser.role === 'photographer' ? 'client' : 'photographer',
          text: automatedReplyText,
          sentAt: new Date(Date.now() + 1000).toISOString(),
        },
      ],
    }
  }

  function handleComposeSend() {
    if (isSending) {
      return
    }

    const normalizedMessage = composer.message.trim()

    if (!composerHasTarget) {
      setComposeError(currentUser.role === 'photographer' ? 'Please choose a client before sending your message.' : 'Please choose a photographer before sending your message.')
      return
    }

    if (!normalizedMessage) {
      setComposeError('Please write a message before sending.')
      return
    }

    setIsSending(true)
    setComposeError('')

    const optimisticConversation = buildOptimisticConversation()

    setConversationRecords((current) => [optimisticConversation, ...current])
    setComposer(initialComposer)
    setSummaryDraft(buildSummarySeed(initialComposer))
    setReplyText('')
    setShowDetailsEditor(false)
    setSelectedConversationId(optimisticConversation.id)
    setSummaryStatus('')
    setActiveTemplateId('')
    setQuoteSuccessMessage('')
    setSelectedAttachments([])
    setIsSending(false)

    window.setTimeout(() => {
      try {
        const updatedUser = startConversation({
          photographerId: optimisticConversation.photographerId,
          photographerName: optimisticConversation.photographerName,
          photographerImageUrl: optimisticConversation.photographerImageUrl,
          shootType: '',
          location: '',
          date: '',
          time: '',
          budget: '',
          estimatedDuration: '',
          deliverables: '',
          mode: optimisticConversation.details.mode,
          message: optimisticConversation.details.message,
          extraRemarks: '',
          clientUserId: optimisticConversation.clientUserId,
          clientName: optimisticConversation.clientName,
          clientImageUrl: optimisticConversation.clientImageUrl,
          photographerUserId: optimisticConversation.photographerUserId,
          stylePhotoUrls: optimisticConversation.messages[0].stylePhotoUrls || [],
          quoteRequest: null,
        })

        const persistedConversation = updatedUser?.conversations?.find((conversation) =>
          currentUser.role === 'photographer'
            ? conversation.clientName === optimisticConversation.clientName
            : conversation.photographerId === optimisticConversation.photographerId,
        )

        if (updatedUser?.conversations) {
          setConversationRecords(updatedUser.conversations)
        }

        if (persistedConversation) {
          setSelectedConversationId(persistedConversation.id)
        }
      } catch {
        setComposeError('Your message was shown locally, but we could not save it yet. Please refresh and try again.')
      }
    }, 0)
  }

  return (
    <div className="mx-auto max-w-[96rem] px-4 py-10 lg:px-8 lg:py-12">
      <section className="overflow-hidden rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-white/80 shadow-[0_24px_80px_rgba(73,56,37,0.08)]">
        <div className="grid min-h-[78vh] lg:grid-cols-[23rem_minmax(0,1fr)]">
          <aside className="border-b border-[color:var(--color-stroke)] bg-[#fdf9f2] p-5 lg:border-b-0 lg:border-r lg:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Inbox</p>
                <h1 className="mt-3 font-display text-5xl leading-none text-ink">Conversations</h1>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-lg font-semibold text-ink shadow-[0_12px_30px_rgba(43,36,31,0.08)]">
                {conversations.length}
              </div>
            </div>

            <div className="mt-5 space-y-0.5">
              {conversations.length > 0 ? (
                conversations.map((conversation) => {
                  const peerImage = getConversationPeerImage(conversation, currentUser, users)
const peerName = getConversationPeerName(conversation, currentUser)

                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      onClick={() => {
                        setSelectedConversationId(conversation.id)
                        setComposer(initialComposer)
                        setShowDetailsEditor(false)
                        setComposeError('')
                        setSummaryStatus('')
                      }}
                      className={`w-full rounded-[1.7rem] border px-4 py-3 text-left transition ${
                        conversation.id === selectedConversationId && !isComposingNewMessage
                          ? 'border-[#6a775d] bg-[#6a775d] text-white shadow-[0_16px_36px_rgba(84,98,77,0.22)]'
                          : 'border-[color:var(--color-stroke)] bg-white hover:bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <ConversationAvatar
                          src={peerImage}
                          alt={peerName}
                          initials={getInitials(peerName)}
                          className="h-12 w-12"
                          fallbackClassName={
                            conversation.id === selectedConversationId && !isComposingNewMessage
                              ? 'bg-white/18 text-white'
                              : 'bg-[#efe6d8] text-ink'
                          }
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="truncate text-base font-semibold">{peerName}</p>
                            <div className="flex items-center gap-2">
                              {conversation.unread ? (
                                <span
                                  className={`h-2.5 w-2.5 rounded-full ${
                                    conversation.id === selectedConversationId && !isComposingNewMessage
                                      ? 'bg-white'
                                      : 'bg-olive'
                                  }`}
                                />
                              ) : null}
                              <span
                                className={`text-[0.68rem] font-semibold uppercase tracking-[0.16em] ${
                                  conversation.id === selectedConversationId && !isComposingNewMessage
                                    ? 'text-[#f4ede2]'
                                    : 'text-soft-ink'
                                }`}
                              >
                                {formatDateTime(conversation.latestAt)}
                              </span>
                            </div>
                          </div>
                          <p
                            className={`mt-1 line-clamp-2 text-sm leading-6 ${
                              conversation.id === selectedConversationId && !isComposingNewMessage
                                ? 'text-[#f7f1e8]'
                                : 'text-soft-ink'
                            }`}
                          >
                            {conversation.latestPreview}
                          </p>
                        </div>
                      </div>
                    </button>
                  )
                })
              ) : (
                <EmptyState
                  text={
                    currentUser.role === 'photographer'
                      ? 'No conversations yet. Once a client messages you, the thread will appear here.'
                      : 'No conversations yet. Start by sending a message from a photographer profile, card, or Smart Match result.'
                  }
                />
              )}
            </div>
          </aside>

          <div className="flex min-h-[78vh] min-w-0 flex-col bg-[linear-gradient(180deg,rgba(255,253,249,0.96),rgba(250,244,235,0.96))]">
            {isComposingNewMessage ? (
              <>
                <div className="border-b border-[color:var(--color-stroke)] px-6 py-6 lg:px-8">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="flex-1">
                      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">New Message</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <h2 className="font-display text-5xl leading-none text-ink">{getComposePeerName()}</h2>
                        <span className="inline-flex rounded-full bg-olive px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                          {currentStage}
                        </span>
                      </div>
                      <p className="mt-4 max-w-2xl text-base leading-8 text-soft-ink">
                        Start the conversation naturally. Your shoot details stay attached to this message thread and can be updated only when needed.
                      </p>
                    </div>
                  </div>

                </div>

                <div className="flex-1 overflow-y-auto px-6 py-6 lg:px-8">
                  <div className="mx-auto max-w-4xl">
                    <div className="rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-white/78 p-4 shadow-[0_12px_30px_rgba(43,36,31,0.06)]">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Shoot Request Summary</p>
                      </div>

                      {buildSummaryItems(summaryDraft).length ? (
                        <ul className="mt-4 space-y-3 text-sm text-soft-ink">
                          {buildSummaryItems(summaryDraft).map((item) => (
                            <li key={`${item.label}-${item.value}`} className="flex gap-3 leading-7">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-olive" />
                              <span>
                                <span className="font-semibold text-ink">{item.label}:</span> {item.value}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-4 text-sm leading-7 text-soft-ink">No shoot request summary saved yet.</p>
                      )}

                      <p className="mt-4 text-sm leading-7 text-soft-ink">
                        This summary stays empty until the photographer sends quotation details.
                      </p>
                    </div>

                    <div className="mt-6 space-y-4 rounded-[2rem] bg-[#f5ead8]/40 p-4">
                      <div className="flex items-end gap-3">
                        <ConversationAvatar
                          src={getComposerPeerImage(composer, currentUser)}
                          alt={getComposerPeerName(composer, currentUser)}
                          initials={getInitials(getComposerPeerName(composer, currentUser))}
                          className="h-10 w-10"
                          fallbackClassName="bg-[#efe6d8] text-ink"
                        />
                        <div className="max-w-[34rem] rounded-[1.6rem] rounded-bl-md border border-[color:var(--color-stroke)] bg-white px-5 py-4 shadow-[0_12px_30px_rgba(43,36,31,0.06)]">
                          <p className="text-sm leading-7 text-soft-ink">
                            Your first message will start the conversation here. Once sent, you can continue the thread just like a normal messaging page.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[color:var(--color-stroke)] bg-white/84 px-6 py-5 lg:px-8">
                  <div className="mx-auto max-w-4xl space-y-4">
                    <div className="rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-4 shadow-[0_12px_30px_rgba(43,36,31,0.05)]">
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Smart message templates</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                          {(currentUser.role === 'photographer' ? photographerMessageTemplates : messageTemplates).map((template) => (
                            <button
                              key={template.id}
                              type="button"
                              onClick={() => handleApplyTemplate(template)}
                              className={`rounded-[1.5rem] border px-4 py-4 text-left transition ${
                                activeTemplateId === template.id
                                  ? 'border-[#6a775d] bg-[#6a775d] text-white shadow-[0_16px_32px_rgba(84,98,77,0.18)]'
                                  : 'border-[color:var(--color-stroke)] bg-white hover:bg-sand'
                              }`}
                            >
                              <p className={`text-sm font-semibold ${activeTemplateId === template.id ? 'text-white' : 'text-ink'}`}>{template.title}</p>
                              <p className={`mt-2 line-clamp-3 text-sm leading-6 ${activeTemplateId === template.id ? 'text-[#f7f1e8]' : 'text-soft-ink'}`}>
                                {populateTemplate(template.text, {
                                  photographerName: composer.photographerName,
                                  clientName: composer.clientName,
                                  shootType: summaryDraft.shootType,
                                  location: summaryDraft.location,
                                  date: summaryDraft.date,
                                  budget: summaryDraft.budget,
                                  remarks: summaryDraft.extraRemarks,
                                })}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>

                    {quoteSuccessMessage ? <p className="rounded-2xl border border-[#c9d5c4] bg-[#f5faf3] px-4 py-3 text-sm font-semibold text-olive">{quoteSuccessMessage}</p> : null}

                    <Field label="Message">
                      <div className="rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-white px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                        {selectedAttachments.length ? (
                          <div className="mb-4 flex flex-wrap gap-3">
                            {selectedAttachments.map((photoUrl) => (
                              <div key={photoUrl} className="relative">
                                <img src={photoUrl} alt="Attached message asset" className="h-20 w-20 rounded-[1rem] object-cover" />
                                <button
                                  type="button"
                                  onClick={() => removeAttachment(photoUrl)}
                                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#2B2723] text-xs font-semibold text-white shadow"
                                  aria-label="Remove attached image"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                        <input
                          ref={composeAttachmentInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleAttachmentUpload}
                          className="hidden"
                        />
                        <div className="relative">
                          <textarea
                            value={composer.message}
                            onChange={(event) => updateComposerField('message', event.target.value)}
                            onKeyDown={handleComposerKeyDown}
                            rows={4}
                            placeholder="Write your first message here."
                            className="min-h-[9rem] w-full resize-none border-0 bg-transparent p-0 pr-14 text-base text-ink outline-none placeholder:text-soft-ink/70"
                          />
                          <button
                            type="button"
                            onClick={() => composeAttachmentInputRef.current?.click()}
                            className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-[#fffaf2] text-lg text-ink transition hover:bg-sand"
                            aria-label="Attach images"
                            title="Attach images"
                          >
                            📎
                          </button>
                        </div>
                      </div>
                      {attachmentUploadStatus ? <p className="mt-2 text-sm font-medium text-soft-ink">{attachmentUploadStatus}</p> : null}
                      <p className="mt-2 text-xs leading-6 text-soft-ink">Press Enter to send. Use Shift+Enter for a new line.</p>
                    </Field>

                    {composeError ? (
                      <p className="rounded-2xl border border-[#d7b2a2] bg-[#fff0eb] px-4 py-3 text-sm text-[#8a4d36]">
                        {composeError}
                      </p>
                    ) : null}

                    <div className="flex flex-col justify-end gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => {
                          setComposer(initialComposer)
                          setSummaryDraft(buildSummarySeed(initialComposer))
                        setShowDetailsEditor(false)
                        setComposeError('')
                        setSummaryStatus('')
                        setActiveTemplateId('')
                        setSelectedAttachments([])
                        setAttachmentUploadStatus('')
                      }}
                        className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleComposeSend}
                        disabled={isSending}
                        className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSending ? 'Sending...' : 'Send Message'}
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : selectedConversation ? (
              <>
                <div className="border-b border-[color:var(--color-stroke)] bg-white/82 px-6 py-5 lg:px-8">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div className="flex items-center gap-4">
                      <ConversationAvatar
                        src={getConversationPeerImage(selectedConversation, currentUser, users)}
                        alt={getConversationPeerName(selectedConversation, currentUser)}
                        initials={getInitials(getConversationPeerName(selectedConversation, currentUser))}
                        className="h-12 w-12"
                        fallbackClassName="bg-[#efe6d8] text-ink"
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-gold">Conversation</p>
                        <h2 className="mt-1 font-display text-4xl leading-none text-ink">{getConversationPeerName(selectedConversation, currentUser)}</h2>
                        </div>
                        <button
                          type="button"
                          onClick={handleDeleteConversation}
                          className="rounded-full border border-[#e7c8c8] bg-[#fff7f7] px-4 py-2 text-sm font-semibold text-[#a34d4d] transition hover:bg-[#fff0f0]"
                        >
                          Delete Conversation
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-start justify-end gap-3 xl:min-w-[18rem]">
                      <div className="rounded-[1.2rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] px-4 py-3 shadow-[0_8px_20px_rgba(43,36,31,0.05)]">
                        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-gold">Status</p>
                        {currentUser.role === 'photographer' ? (
                          <div className="mt-2">
                            <select
                              value={currentStage}
                              onChange={(event) => handleStageSelectChange(event.target.value)}
                              className={`w-full rounded-full border px-4 py-3 text-sm font-semibold outline-none transition focus:border-gold ${getStageSelectClassName(currentStage)}`}
                            >
                              {REQUEST_STAGES.map((stage) => (
                                <option key={stage} value={stage}>
                                  Status: {stage}
                                </option>
                              ))}
                            </select>
                          </div>
                        ) : (
                          <p className={`mt-2 inline-flex rounded-full border px-4 py-2 text-sm font-semibold ${getStageSelectClassName(currentStage)}`}>
                            Status: {currentStage}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {deleteStatus ? <p className="mt-4 text-sm font-semibold text-[#8a4d36]">{deleteStatus}</p> : null}
                  {quoteSuccessMessage ? <p className="mt-4 rounded-2xl border border-[#c9d5c4] bg-[#f5faf3] px-4 py-3 text-sm font-semibold text-olive">{quoteSuccessMessage}</p> : null}

                  <div className={`mt-4 rounded-[1.7rem] border p-5 ${getStageCardClassName(currentStage)}`}>
                    {selectedBooking ? (
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${getStageTitleClassName(currentStage)}`}>Booking Status</p>
                          <p className="mt-2 text-sm font-semibold text-ink">Status: {formatBookingStatus(selectedBooking.status)}</p>
                          <p className="mt-2 text-sm text-soft-ink">Shoot Date: {selectedBooking.shootDate || 'Not provided'}</p>
                          <p className="mt-2 text-sm text-soft-ink">Package: {selectedBooking.packageName || 'Custom quote'}</p>
                          <p className="mt-2 text-sm text-soft-ink">Price: {formatCurrency(selectedBooking.finalPrice)}</p>
                          <p className="mt-2 text-sm text-soft-ink">Location: {selectedBooking.location || 'Not provided'}</p>
                        </div>
                        <div className="flex flex-col gap-3">
                          <Link
                            to={`/booking-confirmation/${selectedBooking.id}`}
                            className={`rounded-full px-5 py-3 text-center text-sm font-semibold transition ${getStagePrimaryButtonClassName(currentStage)}`}
                          >
                            View Booking Details
                          </Link>
                          {currentUser.role === 'photographer' && selectedBooking.status === 'confirmed' ? (
                            <button
                              type="button"
                              onClick={handleCompleteBooking}
                              className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${getStageSecondaryButtonClassName(currentStage)}`}
                            >
                              Mark as Completed
                            </button>
                          ) : null}
                          {selectedBooking.status !== 'completed' ? (
                            <button
                              type="button"
                              onClick={handleCancelBooking}
                              className={`rounded-full border px-5 py-3 text-sm font-semibold transition ${getStageSecondaryButtonClassName(currentStage)}`}
                            >
                              Cancel Booking
                            </button>
                          ) : null}
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-3">
                          <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${getStageTitleClassName(currentStage)}`}>Shoot Request Summary</p>
                          {currentUser.role === 'photographer' ? (
                            <button
                              type="button"
                              onClick={() => setShowDetailsEditor((current) => !current)}
                              className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition ${getStageSecondaryButtonClassName(currentStage)}`}
                            >
                              {showDetailsEditor ? 'Hide summary' : 'Update details'}
                            </button>
                          ) : null}
                        </div>

                        {buildSummaryItems(summaryDraft).length ? (
                          <ul className="mt-4 space-y-3 text-sm text-soft-ink">
                            {buildSummaryItems(summaryDraft).map((item) => (
                              <li key={`${item.label}-${item.value}`} className="flex gap-3 leading-7">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-olive" />
                                <span>
                                  <span className="font-semibold text-ink">{item.label}:</span> {item.value}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-4 text-sm leading-7 text-soft-ink">No shoot request summary saved yet.</p>
                        )}

                        {showDetailsEditor && currentUser.role === 'photographer' ? (
                          <>
                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                              <Field label="Shoot type">
                                <input
                                  type="text"
                                  value={summaryDraft.shootType}
                                  onChange={(event) => updateSummaryDraft('shootType', event.target.value)}
                                  className={inputClassName}
                                />
                              </Field>
                              <Field label="Location">
                                <input
                                  type="text"
                                  value={summaryDraft.location}
                                  onChange={(event) => updateSummaryDraft('location', event.target.value)}
                                  className={inputClassName}
                                />
                              </Field>
                              <Field label="Date">
                                <input
                                  type="text"
                                  value={summaryDraft.date}
                                  onChange={(event) => updateSummaryDraft('date', event.target.value)}
                                  className={inputClassName}
                                />
                              </Field>
                              <Field label="Time">
                                <input
                                  type="text"
                                  value={summaryDraft.time}
                                  onChange={(event) => updateSummaryDraft('time', event.target.value)}
                                  className={inputClassName}
                                />
                              </Field>
                              <Field label="Budget" className="sm:col-span-2">
                                <input
                                  type="text"
                                  value={summaryDraft.budget}
                                  onChange={(event) => updateSummaryDraft('budget', event.target.value)}
                                  className={inputClassName}
                                />
                              </Field>
                            </div>

                            <Field label="Additional comments" className="mt-5">
                              <textarea
                                value={summaryDraft.extraRemarks}
                                onChange={(event) => updateSummaryDraft('extraRemarks', event.target.value)}
                                rows={4}
                                placeholder="Add any extra comments for this request."
                                className={`${messageInputClassName} min-h-[8rem] resize-y`}
                              />
                            </Field>

                            {summaryStatus ? <p className="mt-4 text-sm font-semibold text-olive">{summaryStatus}</p> : null}

                            <div className="mt-5 flex justify-end">
                              <button
                                type="button"
                                onClick={handleSummaryUpdate}
                                disabled={isUpdatingSummary}
                                className={`rounded-full px-6 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${getStagePrimaryButtonClassName(currentStage)}`}
                              >
                                {isUpdatingSummary ? 'Updating...' : 'Update'}
                              </button>
                            </div>
                          </>
                        ) : null}
                      </>
                    )}
                  </div>

                </div>

                <div className="min-h-0 flex-1 px-6 py-6 lg:px-8">
                  <div className="mx-auto max-w-5xl">
                    <div className="min-h-[42rem] max-h-[48rem] overflow-y-auto rounded-[2rem] border border-[color:var(--color-stroke)] bg-[radial-gradient(circle_at_top_left,rgba(236,226,208,0.42),transparent_32%),linear-gradient(180deg,rgba(255,250,244,0.88),rgba(248,240,230,0.92))] px-6 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] sm:px-7">
                      <div className="space-y-4">
                    {selectedConversation.messages.map((message) => (
                      <div key={message.id} className={`flex ${message.sender === currentUser.role ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex max-w-[52rem] items-end gap-3 ${message.sender === currentUser.role ? 'flex-row-reverse' : ''}`}>
                          <ConversationAvatar
                            src={message.sender === currentUser.role ? currentUser.profileImageUrl : getConversationPeerImage(selectedConversation, currentUser, users)}
                            alt={message.sender === currentUser.role ? currentUser.name : getConversationPeerName(selectedConversation, currentUser)}
                            initials={message.sender === currentUser.role ? 'You' : getInitials(getConversationPeerName(selectedConversation, currentUser))}
                            className="h-10 w-10 shrink-0"
                            fallbackClassName={message.sender === currentUser.role ? 'bg-olive text-white' : 'bg-[#efe6d8] text-ink'}
                          />

                          <div
                            className={`rounded-[1.8rem] px-5 py-4 text-sm leading-7 shadow-[0_12px_30px_rgba(43,36,31,0.06)] ${
                              message.sender === currentUser.role
                                ? 'rounded-br-md bg-olive text-white'
                                : 'rounded-bl-md border border-[color:var(--color-stroke)] bg-white text-ink'
                            }`}
                          >
                            {message.kind === 'quote' ? (
                              <QuoteMessageCard
                                quote={message.quote}
                                text={message.text}
                                isOwnMessage={message.sender === currentUser.role}
                                canRespond={
                                  currentUser.role === 'client' &&
                                  selectedConversation.details?.pendingQuote?.quoteId === message.quote?.quoteId &&
                                  selectedConversation.details?.pendingQuote?.status === 'pending' &&
                                  !selectedBooking
                                }
                                isResponding={isRespondingToQuote}
                                onAccept={() => handleQuoteResponse('accepted')}
                                onReject={() => handleQuoteResponse('rejected')}
                              />
                            ) : message.kind === 'quote-response' ? (
                              <QuoteResponseCard
                                status={message.quoteResponse?.status}
                                isOwnMessage={message.sender === currentUser.role}
                              />
                            ) : (
                              <>
                                <p>{message.text}</p>
                                {message.stylePhotoUrls?.length ? (
                                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                    {message.stylePhotoUrls.map((photoUrl) => (
                                      <img
                                        key={photoUrl}
                                        src={photoUrl}
                                        alt="Style sample shared in conversation"
                                        className="h-28 w-full rounded-[1rem] object-cover"
                                      />
                                    ))}
                                  </div>
                                ) : null}
                              </>
                            )}
                            <p className={`mt-2 text-[0.68rem] font-semibold uppercase tracking-[0.16em] ${message.sender === currentUser.role ? 'text-[#e7ddd0]' : 'text-soft-ink'}`}>
                              {formatDateTime(message.sentAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[color:var(--color-stroke)] bg-white/84 px-6 py-5 lg:px-8">
                  <div className="mx-auto max-w-4xl">
                    {currentUser.role === 'photographer' ? (
                      <div className="mb-4 flex items-center justify-between gap-4 rounded-[1.4rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] px-4 py-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Send mode</p>
                          <p className="mt-1 text-sm text-soft-ink">Switch between a normal reply and a quote.</p>
                        </div>
                        <select
                          value={replyMode}
                          onChange={(event) => {
                            setReplyMode(event.target.value)
                            setComposeError('')
                          }}
                          className="rounded-full border border-[color:var(--color-stroke)] bg-white px-4 py-3 text-sm font-semibold text-ink outline-none transition focus:border-gold"
                        >
                          <option value="message">Message</option>
                          <option value="quote">Quote</option>
                        </select>
                      </div>
                    ) : null}

                    {replyMode === 'quote' && currentUser.role === 'photographer' ? (
                      <div className="mb-4 rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-5 shadow-[0_12px_30px_rgba(43,36,31,0.05)]">
                        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Quote Template</p>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          <Field label="Quote title">
                            <input value={quoteDraft.packageName} onChange={(event) => updateQuoteDraft('packageName', event.target.value)} placeholder="Graduation Shoot" className={inputClassName} />
                          </Field>
                          <Field label="Quote price">
                            <input value={quoteDraft.packagePrice} onChange={(event) => updateQuoteDraft('packagePrice', event.target.value)} placeholder="S$280" className={inputClassName} />
                          </Field>
                          <Field label="Shoot type">
                            <input value={quoteDraft.shootType} onChange={(event) => updateQuoteDraft('shootType', event.target.value)} placeholder="Graduation" className={inputClassName} />
                          </Field>
                          <Field label="Location">
                            <input value={quoteDraft.location} onChange={(event) => updateQuoteDraft('location', event.target.value)} placeholder="NUS" className={inputClassName} />
                          </Field>
                          <Field label="Date">
                            <input value={quoteDraft.date} onChange={(event) => updateQuoteDraft('date', event.target.value)} placeholder="20 Jun 2026" className={inputClassName} />
                          </Field>
                          <Field label="Time">
                            <input value={quoteDraft.time} onChange={(event) => updateQuoteDraft('time', event.target.value)} placeholder="2:00 PM" className={inputClassName} />
                          </Field>
                          <Field label="Duration">
                            <input value={quoteDraft.estimatedDuration} onChange={(event) => updateQuoteDraft('estimatedDuration', event.target.value)} placeholder="2 hours" className={inputClassName} />
                          </Field>
                          <Field label="No. of photographers">
                            <input value={quoteDraft.numberOfPhotographers} onChange={(event) => updateQuoteDraft('numberOfPhotographers', event.target.value)} placeholder="1" className={inputClassName} />
                          </Field>
                          <Field label="Deposit" className="sm:col-span-2">
                            <input value={quoteDraft.depositAmount} onChange={(event) => updateQuoteDraft('depositAmount', event.target.value)} placeholder="S$100 or 30%" className={inputClassName} />
                          </Field>
                          <Field label="Deliverables" className="sm:col-span-2">
                            <input value={quoteDraft.deliverables} onChange={(event) => updateQuoteDraft('deliverables', event.target.value)} placeholder="40 edited photos, online gallery" className={inputClassName} />
                          </Field>
                        </div>
                        <Field label="Quote note" className="mt-4">
                          <textarea
                            value={quoteDraft.note}
                            onChange={(event) => updateQuoteDraft('note', event.target.value)}
                            placeholder="Hi, thanks for the details. Here is my quote for your shoot."
                            rows={4}
                            className={`${messageInputClassName} min-h-[8rem] resize-y`}
                          />
                        </Field>
                      </div>
                    ) : null}

                    <div className="flex items-end gap-4">
                    <div className="flex-1">
                      <div className="rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-white px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                        {selectedAttachments.length ? (
                          <div className="mb-4 flex flex-wrap gap-3">
                            {selectedAttachments.map((photoUrl) => (
                              <div key={photoUrl} className="relative">
                                <img src={photoUrl} alt="Attached message asset" className="h-20 w-20 rounded-[1rem] object-cover" />
                                <button
                                  type="button"
                                  onClick={() => removeAttachment(photoUrl)}
                                  className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#2B2723] text-xs font-semibold text-white shadow"
                                  aria-label="Remove attached image"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                        <input
                          ref={replyAttachmentInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleAttachmentUpload}
                          className="hidden"
                        />
                        <div className="relative">
                          <textarea
                            value={replyText}
                            onChange={(event) => setReplyText(event.target.value)}
                            onKeyDown={handleReplyKeyDown}
                            placeholder={replyMode === 'quote' ? 'Quote mode is active above.' : 'Write your reply here.'}
                            rows={3}
                            className="min-h-[7.5rem] w-full resize-none border-0 bg-transparent p-0 pr-14 text-base text-ink outline-none placeholder:text-soft-ink/70"
                            disabled={replyMode === 'quote'}
                          />
                          <button
                            type="button"
                            onClick={() => replyAttachmentInputRef.current?.click()}
                            className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--color-stroke)] bg-[#fffaf2] text-lg text-ink transition hover:bg-sand"
                            aria-label="Attach images"
                            title="Attach images"
                            disabled={replyMode === 'quote'}
                          >
                            📎
                          </button>
                        </div>
                      </div>
                      {attachmentUploadStatus ? <p className="mt-2 text-sm font-medium text-soft-ink">{attachmentUploadStatus}</p> : null}
                      <p className="mt-2 text-xs leading-6 text-soft-ink">
                        {replyMode === 'quote'
                          ? 'Send the quote to let the client accept or reject it.'
                          : 'Press Enter to send. Use Shift+Enter for a new line.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleReplySend}
                      disabled={isReplying}
                      className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isReplying ? 'Sending...' : replyMode === 'quote' ? 'Send Quote' : 'Send'}
                    </button>
                  </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex h-full min-h-[24rem] items-center justify-center p-8">
                <EmptyState
                  text={
                    currentUser.role === 'photographer'
                      ? 'Select a conversation on the left to continue replying to clients.'
                      : 'Select a conversation on the left, or start one from a photographer card, profile, or Smart Match result.'
                  }
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {currentUser?.role === 'client' && selectedConversation ? (
        <section className="mt-6 rounded-[2.1rem] border border-[color:var(--color-stroke)] bg-white/82 p-6 shadow-[0_18px_50px_rgba(73,56,37,0.08)] lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.26em] text-gold">Client Stage Progress</p>
          <div className="mt-5 grid gap-4 lg:grid-cols-3">
            {REQUEST_STAGES.map((stage, index) => {
              const isActive = currentStage === stage
              const isComplete = REQUEST_STAGES.indexOf(currentStage) > index

              return (
                <div key={stage} className="relative pt-5">
                  {isActive ? (
                    <div className="absolute left-1/2 top-0 h-0 w-0 -translate-x-1/2 border-l-[10px] border-r-[10px] border-t-0 border-b-[14px] border-l-transparent border-r-transparent border-b-[#2B2723]" />
                  ) : null}
                  <div
                    className={`rounded-[1.7rem] border p-5 transition ${
                      isActive
                        ? `${getStageSelectClassName(stage)} shadow-[0_16px_36px_rgba(43,39,35,0.1)]`
                        : isComplete
                          ? 'border-[#c9d5c4] bg-[#f5faf3] text-olive'
                          : 'border-[color:var(--color-stroke)] bg-[#fffdf9] text-soft-ink'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-sm font-bold text-current">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.16em]">{stage}</p>
                        <p className="mt-1 text-sm leading-6">
                          {stage === 'Quoting'
                            ? 'Receive and review the photographer quote.'
                            : stage === 'Shoot Prep'
                              ? 'Booking is confirmed and shoot planning is ongoing.'
                              : 'The shoot is complete and the project is wrapped up.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ) : null}
    </div>
  )
}

function getPhotographerImage(conversation, users) {
  const linkedPhotographer = users.find(
    (user) =>
      user.role === 'photographer' &&
      user.profileImageUrl &&
      (user.linkedCreatorId === conversation.photographerId || user.name === conversation.photographerName),
  )

  return linkedPhotographer?.profileImageUrl || conversation.photographerImageUrl || ''
}

function getComposerPeerName(composer, currentUser) {
  if (!currentUser) {
    return 'PhotoMatch'
  }

  return currentUser.role === 'photographer'
    ? composer.clientName || 'Client'
    : composer.photographerName || 'Photographer'
}

function getComposerPeerImage(composer, currentUser) {
  if (!currentUser) {
    return ''
  }

  return currentUser.role === 'photographer'
    ? composer.clientImageUrl || ''
    : composer.photographerImageUrl || ''
}

function getConversationPeerName(conversation, currentUser) {
  if (!conversation || !currentUser) {
    return 'PhotoMatch'
  }

  return currentUser.role === 'photographer'
    ? conversation.clientName || 'Client'
    : conversation.photographerName || 'Photographer'
}

function getConversationPeerImage(conversation, currentUser, users) {
  if (!conversation || !currentUser) {
    return ''
  }

  if (currentUser.role === 'photographer') {
    const linkedClient = users.find(
      (user) =>
        user.role === 'client' &&
        user.profileImageUrl &&
        (user.id === conversation.clientUserId || user.name === conversation.clientName),
    )

    return linkedClient?.profileImageUrl || conversation.clientImageUrl || ''
  }

  return getPhotographerImage(conversation, users)
}

function buildSummaryItems(details) {
  const items = []
  const quotePackageName = normalizeSummaryValue(details?.pendingQuote?.packageName || details?.packageName)
  const quotePrice = normalizeSummaryValue(details?.pendingQuote?.packagePrice || details?.quoteAmount)
  const quoteDeposit = normalizeSummaryValue(details?.pendingQuote?.depositAmount || details?.depositAmount)
  const shootType = normalizeSummaryValue(details?.shootType)
  const location = normalizeSummaryValue(details?.location)
  const date = normalizeSummaryValue(details?.date)
  const time = normalizeSummaryValue(details?.time)
  const estimatedDuration = normalizeSummaryValue(details?.estimatedDuration)
  const budget = normalizeSummaryValue(details?.budget)
  const deliverables = normalizeSummaryValue(
    Array.isArray(details?.pendingQuote?.deliverables)
      ? details.pendingQuote.deliverables.join(', ')
      : Array.isArray(details?.deliverables)
        ? details.deliverables.join(', ')
        : details?.pendingQuote?.deliverables || details?.deliverables,
  )
  const extraRemarks = normalizeSummaryValue(details?.extraRemarks)

  if (quotePackageName) {
    items.push({ label: 'Quotation', value: quotePackageName })
  }

  if (quotePrice) {
    items.push({ label: 'Price', value: quotePrice })
  }

  if (quoteDeposit) {
    items.push({ label: 'Deposit', value: quoteDeposit })
  }

  if (shootType) {
    items.push({ label: 'Shoot type', value: shootType })
  }

  if (location) {
    items.push({ label: 'Location', value: location })
  }

  if (date) {
    items.push({ label: 'Date', value: date })
  }

  if (time) {
    items.push({ label: 'Time', value: time })
  }

  if (estimatedDuration) {
    items.push({ label: 'Estimated duration', value: estimatedDuration })
  }

  if (budget) {
    items.push({ label: 'Budget', value: budget })
  }

  if (deliverables) {
    items.push({ label: 'Deliverables', value: deliverables })
  }

  if (extraRemarks) {
    items.push({ label: 'Additional comments', value: extraRemarks })
  }

  return items
}

function buildSummarySeed(details = {}) {
  return {
    shootType: normalizeSummaryValue(details?.shootType),
    location: normalizeSummaryValue(details?.location),
    date: normalizeSummaryValue(details?.date),
    time: normalizeSummaryValue(details?.time),
    budget: normalizeSummaryValue(details?.budget),
    estimatedDuration: normalizeSummaryValue(details?.estimatedDuration),
    deliverables: normalizeSummaryValue(
      Array.isArray(details?.deliverables) ? details.deliverables.join(', ') : details?.deliverables,
    ),
    extraRemarks: normalizeSummaryValue(details?.extraRemarks),
  }
}

function buildQuoteDraftSeed(details = {}) {
  return {
    packageName: normalizeSummaryValue(details?.pendingQuote?.packageName || details?.packageName),
    packagePrice: normalizeSummaryValue(details?.pendingQuote?.packagePrice || details?.quoteAmount),
    depositAmount: normalizeSummaryValue(details?.pendingQuote?.depositAmount || details?.depositAmount),
    shootType: normalizeSummaryValue(details?.pendingQuote?.shootType || details?.shootType),
    location: normalizeSummaryValue(details?.pendingQuote?.location || details?.location),
    date: normalizeSummaryValue(details?.pendingQuote?.date || details?.date),
    time: normalizeSummaryValue(details?.pendingQuote?.time || details?.time),
    estimatedDuration: normalizeSummaryValue(details?.pendingQuote?.estimatedDuration || details?.estimatedDuration),
    numberOfPhotographers: normalizeSummaryValue(
      details?.pendingQuote?.numberOfPhotographers || details?.numberOfPhotographers || '1',
    ),
    deliverables: normalizeSummaryValue(
      Array.isArray(details?.pendingQuote?.deliverables)
        ? details.pendingQuote.deliverables.join(', ')
        : Array.isArray(details?.deliverables)
          ? details.deliverables.join(', ')
          : details?.pendingQuote?.deliverables || details?.deliverables,
    ),
    note: normalizeSummaryValue(details?.pendingQuote?.note),
  }
}

function parseQuoteRequestDetails(message) {
  const text = typeof message === 'string' ? message : ''

  return {
    shootType: extractTemplateField(text, 'Type of shoot'),
    budget: extractTemplateField(text, 'Budget'),
    location: extractTemplateField(text, 'Location'),
    date: extractTemplateField(text, 'Date'),
    time: extractTemplateField(text, 'Time'),
    estimatedDuration: extractTemplateField(text, 'Estimated duration'),
    deliverables: extractTemplateField(text, 'Deliverables'),
    extraRemarks: extractTemplateField(text, 'Extra remarks'),
  }
}

function extractTemplateField(message, label) {
  const lines = String(message || '').split(/\r?\n/)
  const lowerLabel = `${label}:`.toLowerCase()

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index].trim()

    if (!line.toLowerCase().startsWith(lowerLabel)) {
      continue
    }

    const inlineValue = line.slice(lowerLabel.length).trim()

    if (inlineValue) {
      return inlineValue
    }

    for (let nextIndex = index + 1; nextIndex < lines.length; nextIndex += 1) {
      const nextLine = lines[nextIndex].trim()

      if (!nextLine) {
        continue
      }

      if (/^[a-z][a-z\s]+:\s*$/i.test(nextLine)) {
        return ''
      }

      return nextLine
    }
  }

  return ''
}

function normalizeSummaryValue(value) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeSummaryValue(item)).filter(Boolean).join(', ')
  }

  if (typeof value !== 'string') {
    return value || ''
  }

  const trimmedValue = value.trim()

  if (!trimmedValue) {
    return ''
  }

  const lowerValue = trimmedValue.toLowerCase()

  if (
    lowerValue === 'not provided' ||
    lowerValue === 'not shared yet' ||
    lowerValue === 'flexible' ||
    lowerValue === 'no additional comments yet'
  ) {
    return ''
  }

  return trimmedValue
}

function formatQuoteDeliverables(value) {
  if (Array.isArray(value)) {
    return value.length ? value.join(', ') : 'Not provided'
  }

  return typeof value === 'string' && value.trim() ? value.trim() : 'Not provided'
}

function QuoteMessageCard({ quote, text, isOwnMessage, canRespond, isResponding, onAccept, onReject }) {
  const quoteClassName = isOwnMessage
    ? 'border border-white/20 bg-white/12 text-white'
    : 'border border-[#f1d7a5] bg-[#fff8ec] text-[#6f4c12]'
  const secondaryTextClassName = isOwnMessage ? 'text-[#f5eadf]' : 'text-[#8b6c32]'

  return (
    <div>
      <p className="font-medium">{text}</p>
      <div className={`mt-4 rounded-[1.5rem] p-4 ${quoteClassName}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.18em]">Current Quote</p>
        <p className="mt-2 text-xl font-semibold">{quote?.packageName || 'Custom package'}</p>
        <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <p><span className="font-semibold">Price:</span> {quote?.packagePrice || 'Not provided'}</p>
          <p><span className="font-semibold">Deposit:</span> {quote?.depositAmount || 'Not required'}</p>
          <p><span className="font-semibold">Date:</span> {quote?.date || 'To be confirmed'}</p>
          <p><span className="font-semibold">Time:</span> {quote?.time || 'To be confirmed'}</p>
          <p><span className="font-semibold">Duration:</span> {quote?.estimatedDuration || 'To be confirmed'}</p>
          <p><span className="font-semibold">Location:</span> {quote?.location || 'To be confirmed'}</p>
          <p className="sm:col-span-2"><span className="font-semibold">Deliverables:</span> {formatQuoteDeliverables(quote?.deliverables)}</p>
        </div>
      </div>
      {canRespond ? (
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onAccept}
            disabled={isResponding}
            className="rounded-full bg-[#f2a93b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#de9525] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResponding ? 'Updating...' : 'Accept'}
          </button>
          <button
            type="button"
            onClick={onReject}
            disabled={isResponding}
            className="rounded-full border border-[#e7c8c8] bg-white px-5 py-2.5 text-sm font-semibold text-[#a34d4d] transition hover:bg-[#fff7f7] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Reject
          </button>
        </div>
      ) : quote?.status ? (
        <p className={`mt-3 text-sm font-semibold ${secondaryTextClassName}`}>
          Status: {quote.status === 'accepted' ? 'Accepted' : quote.status === 'rejected' ? 'Rejected' : 'Pending'}
        </p>
      ) : null}
    </div>
  )
}

function QuoteResponseCard({ status, isOwnMessage }) {
  const accepted = status === 'accepted'

  return (
    <div className={`rounded-[1.3rem] border px-4 py-3 ${isOwnMessage ? 'border-white/20 bg-white/12 text-white' : accepted ? 'border-[#bfe4c9] bg-[#eefaf1] text-[#18733b]' : 'border-[#eed4d4] bg-[#fff5f5] text-[#9f4f4f]'}`}>
      <p className="text-sm font-semibold">
        {accepted ? 'Quotation accepted. Shoot Prep is now active.' : 'Quotation rejected. The chat stays in Quoting.'}
      </p>
    </div>
  )
}


function populateTemplate(templateText, details) {
  return templateText
    .replaceAll('[date]', details.date || 'your preferred date')
    .replaceAll('[location]', details.location || 'your preferred location')
    .replaceAll('[budget]', details.budget || 'my planned budget')
    .replaceAll('[photographer]', details.photographerName || 'there')
    .replaceAll('[client]', details.clientName || 'there')
    .replaceAll('my shoot type', details.shootType ? `my ${details.shootType.toLowerCase()} shoot` : 'my shoot type')
    .replaceAll('[shoot type]', details.shootType || 'my shoot type')
    .replaceAll('[remarks]', details.remarks || 'the request details I shared')
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Unable to read selected image.'))
        return
      }

      const image = new Image()
      image.onload = () => {
        const maxDimension = 900
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height))
        const targetWidth = Math.max(1, Math.round(image.width * scale))
        const targetHeight = Math.max(1, Math.round(image.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = targetWidth
        canvas.height = targetHeight

        const context = canvas.getContext('2d')

        if (!context) {
          reject(new Error('Unable to prepare image upload.'))
          return
        }

        context.drawImage(image, 0, 0, targetWidth, targetHeight)
        resolve(canvas.toDataURL('image/jpeg', 0.72))
      }

      image.onerror = () => reject(new Error('Unable to process selected image.'))
      image.src = reader.result
    }

    reader.onerror = () => reject(new Error('Unable to read selected image.'))
    reader.readAsDataURL(file)
  })
}

function getInitials(name) {
  return (name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'PM'
}

function ConversationAvatar({ src, alt, initials, className, fallbackClassName }) {
  if (src) {
    return <img src={src} alt={alt} className={`${className} rounded-full object-cover`} />
  }

  return (
    <div className={`flex items-center justify-center rounded-full text-sm font-semibold ${className} ${fallbackClassName}`}>
      {initials}
    </div>
  )
}

function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-2 block text-sm font-semibold text-soft-ink">{label}</span>
      {children}
    </label>
  )
}

function EmptyState({ text }) {
  return <p className="rounded-[1.5rem] bg-sand/60 px-5 py-4 text-sm leading-7 text-soft-ink">{text}</p>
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

function formatBookingStatus(status) {
  if (status === 'completed') {
    return 'Completed'
  }

  if (status === 'cancelled') {
    return 'Cancelled'
  }

  return 'Confirmed'
}

function formatCurrency(value) {
  const amount = Number(value || 0)
  return `S$ ${amount.toLocaleString()}`
}

const inputClassName =
  'w-full rounded-[1.2rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] px-4 py-3 text-sm text-ink outline-none transition focus:border-gold'

const messageInputClassName =
  'w-full rounded-[1.8rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] px-5 py-4 text-sm text-ink outline-none transition focus:border-gold'

function AccessMessage({ title, description, primaryHref, primaryLabel, secondaryHref, secondaryLabel }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 lg:px-10">
      <div className="rounded-[2.3rem] border border-[color:var(--color-stroke)] bg-white/78 p-8 text-center shadow-[0_20px_60px_rgba(73,56,37,0.08)] sm:p-10">
        <h1 className="font-display text-5xl leading-none text-ink">{title}</h1>
        <p className="mt-5 text-base leading-8 text-soft-ink">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={primaryHref} className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f]">{primaryLabel}</Link>
          {secondaryHref ? <Link to={secondaryHref} className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand">{secondaryLabel}</Link> : null}
        </div>
      </div>
    </div>
  )
}

export default MessagesPage
