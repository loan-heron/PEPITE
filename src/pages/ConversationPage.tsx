import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Link, useParams } from 'react-router'
import { Avatar } from '../components/Avatar'
import { EmptyState, ErrorState, Loader } from '../components/States'
import { ButtonLink } from '../components/Button'
import { useToast } from '../components/toastContext'
import { useAuth } from '../features/auth/useAuth'
import {
  markConversationRead,
  MESSAGE_MAX,
  useConversation,
  useMessages,
  useSendMessage,
  type ConversationDetail,
  type Message,
} from '../features/messages/api'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { toFrenchMessage } from '../lib/errors'
import { dayLabel, fullName, isUuid } from '../lib/format'
import s from './ConversationPage.module.css'
import NotFoundPage from './NotFoundPage'

/** Conversation — maquette nœud 1:69 : bandeau rose, bulles, champ « Message » en bas. */
export default function ConversationPage() {
  const { id = '' } = useParams()
  const valid = isUuid(id)
  const detail = useConversation(valid ? id : null)
  const name = detail.data ? fullName(detail.data.otherFirstName, detail.data.otherLastName) : null
  useDocumentTitle(!valid ? 'Page introuvable' : name ? `${name} · Messagerie` : 'Messagerie')

  if (!valid) return <NotFoundPage />
  if (detail.isPending) return <Loader />
  if (detail.isError) return <ErrorState error={detail.error} onRetry={() => detail.refetch()} />
  if (!detail.data) {
    return (
      <EmptyState title="Conversation introuvable" text="Elle n’existe pas ou ne vous concerne pas.">
        <ButtonLink to="/messagerie" variant="dark">
          Retour à la messagerie
        </ButtonLink>
      </EmptyState>
    )
  }
  return <Conversation key={id} detail={detail.data} />
}

function Conversation({ detail }: { detail: ConversationDetail }) {
  const { userId, me } = useAuth()
  const messages = useMessages(detail.id)
  const queryClient = useQueryClient()
  const endRef = useRef<HTMLDivElement>(null)
  const list = messages.data ?? []
  const lastId = list.at(-1)?.id
  const hasUnread = list.some((m) => m.senderId !== userId && !m.readAt)

  // Les messages reçus sont marqués comme lus dès qu'ils sont affichés.
  useEffect(() => {
    if (!hasUnread) return
    markConversationRead(detail.id)
      .then(() => queryClient.invalidateQueries({ queryKey: ['conversations'] }))
      .catch(() => {
        // Sans gravité : ils seront marqués lus à la prochaine ouverture.
      })
  }, [hasUnread, lastId, detail.id, queryClient])

  // Toujours afficher le dernier message.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [lastId])

  const name = fullName(detail.otherFirstName, detail.otherLastName)
  const header = (
    <>
      <Avatar src={detail.otherAvatarUrl} firstName={detail.otherFirstName} lastName={detail.otherLastName} size={62} tone="light" />
      <span className={s.who}>
        <span className={s.name}>{name}</span>
        {detail.otherSubtitle && <span className={s.subtitle}>{detail.otherSubtitle}</span>}
      </span>
    </>
  )

  return (
    <div className={s.page}>
      <div className={s.banner}>
        <Link to="/messagerie" className={s.back} aria-label="Retour à la messagerie">
          ‹
        </Link>
        {me?.role === 'recruiter' ? (
          <Link to={`/profil/${detail.studentId}`} className={s.person} aria-label={`Voir le profil de ${name}`}>
            {header}
          </Link>
        ) : (
          <div className={s.person}>{header}</div>
        )}
      </div>

      <div className={s.thread} role="log" aria-live="polite" aria-label={`Messages avec ${name}`}>
        {messages.isPending ? (
          <Loader />
        ) : messages.isError ? (
          <ErrorState error={messages.error} onRetry={() => messages.refetch()} />
        ) : list.length === 0 ? (
          <p className={s.empty}>Écrivez votre premier message à {detail.otherFirstName || 'cette personne'}.</p>
        ) : (
          <Thread messages={list} detail={detail} myId={userId} />
        )}
        <div ref={endRef} />
      </div>

      <Composer conversationId={detail.id} />
    </div>
  )
}

function Thread({ messages, detail, myId }: { messages: Message[]; detail: ConversationDetail; myId: string | null }) {
  const lastMine = [...messages].reverse().find((m) => m.senderId === myId)
  return (
    <ol className={s.messages}>
      {messages.map((m, i) => {
        const mine = m.senderId === myId
        const day = dayLabel(m.createdAt)
        const newDay = i === 0 || dayLabel(messages[i - 1].createdAt) !== day
        const time = new Date(m.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        return (
          <li key={m.id} className={s.entry}>
            {newDay && <p className={s.day}>{day}</p>}
            <div className={mine ? `${s.message} ${s.mine}` : s.message}>
              {!mine && (
                <Avatar src={detail.otherAvatarUrl} firstName={detail.otherFirstName} lastName={detail.otherLastName} size={29} />
              )}
              <div className={s.bubble}>
                <span className={s.srOnly}>{mine ? 'Vous : ' : `${detail.otherFirstName} : `}</span>
                <p className={s.text}>{m.body}</p>
                <time className={s.meta} dateTime={m.createdAt}>
                  {time}
                  {mine && m.id === lastMine?.id && m.readAt ? ' · Lu' : ''}
                </time>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Composer({ conversationId }: { conversationId: string }) {
  const [text, setText] = useState('')
  const send = useSendMessage(conversationId)
  const toast = useToast()
  const tooLong = text.trim().length > MESSAGE_MAX
  const canSend = text.trim().length > 0 && !tooLong && !send.isPending

  function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!canSend) return
    const value = text
    setText('')
    send.mutate(value, {
      onError: (error) => {
        setText(value) // On rend le texte pour ne rien perdre.
        toast.show(toFrenchMessage(error, 'Message non envoyé. Réessayez.'))
      },
    })
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Entrée envoie, Maj + Entrée va à la ligne (sur ordinateur).
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <form className={s.composer} onSubmit={submit}>
      <label className={s.srOnly} htmlFor="message">
        Votre message
      </label>
      <textarea
        id="message"
        className={s.input}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Message"
        rows={1}
        enterKeyHint="send"
        aria-invalid={tooLong || undefined}
      />
      <button type="submit" className={s.send} disabled={!canSend} aria-label="Envoyer le message">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M3 20.5 21 12 3 3.5l.01 6.6L15 12 3.01 13.9z" fill="currentColor" />
        </svg>
      </button>
      {tooLong && <p className={s.error}>Message trop long ({MESSAGE_MAX} caractères maximum).</p>}
    </form>
  )
}
