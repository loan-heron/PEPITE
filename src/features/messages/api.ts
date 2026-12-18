import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { UserFacingError } from '../../lib/errors'
import { safeHref, yearShort } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../auth/useAuth'

export const MESSAGE_MAX = 2000

export type ConversationSummary = {
  id: string
  otherId: string | null
  otherFirstName: string
  otherLastName: string
  otherAvatarUrl: string | null
  otherSubtitle: string | null
  lastBody: string | null
  lastFromMe: boolean
  lastMessageAt: string
  unread: number
}

export type Message = {
  id: string
  senderId: string
  body: string
  createdAt: string
  readAt: string | null
}

export type ConversationDetail = {
  id: string
  /** Profil étudiant de la conversation (lien cliquable pour l'entreprise). */
  studentId: string
  otherFirstName: string
  otherLastName: string
  otherAvatarUrl: string | null
  otherSubtitle: string | null
}

// ---------- Liste des conversations (et nombre de messages non lus) ----------

export function useConversations() {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['conversations', userId],
    enabled: userId !== null,
    queryFn: async (): Promise<ConversationSummary[]> => {
      const { data, error } = await supabase.rpc('my_conversations')
      if (error) throw error
      return (data ?? []).map((row) => ({
        id: row.id,
        otherId: row.other_id,
        otherFirstName: row.other_first_name ?? '',
        otherLastName: row.other_last_name ?? '',
        otherAvatarUrl: safeHref(row.other_avatar_url) ?? null,
        otherSubtitle: row.other_subtitle,
        lastBody: row.last_body,
        lastFromMe: row.last_sender_id === userId,
        lastMessageAt: row.last_message_at,
        unread: row.unread_count ?? 0,
      }))
    },
  })
}

/** Nombre total de messages non lus (badge de l'en-tête et du menu). */
export function useUnreadCount(): number {
  const { data } = useConversations()
  return data?.reduce((sum, c) => sum + c.unread, 0) ?? 0
}

/** Conversations dont le nom ou le dernier message contient la recherche (sans accents ni majuscules). */
export function filterConversations(list: readonly ConversationSummary[], search: string): ConversationSummary[] {
  const needle = normalize(search)
  if (!needle) return [...list]
  return list.filter((c) =>
    normalize(`${c.otherFirstName} ${c.otherLastName} ${c.otherSubtitle ?? ''} ${c.lastBody ?? ''}`).includes(needle),
  )
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

// ---------- Une conversation ----------

type RawDetail = {
  id: string
  student_id: string
  recruiter_id: string
  student: {
    first_name: string
    last_name: string
    avatar_url: string | null
    study_year: number | null
    specialty: { name: string } | null
  } | null
  recruiter: { first_name: string; last_name: string; avatar_url: string | null; company: string } | null
}

export function useConversation(id: string | null) {
  const { userId } = useAuth()
  return useQuery({
    queryKey: ['conversation', id, userId],
    enabled: id !== null && userId !== null,
    queryFn: async (): Promise<ConversationDetail | null> => {
      const { data, error } = await supabase
        .from('conversations')
        .select(
          'id, student_id, recruiter_id, ' +
            'student:students(first_name, last_name, avatar_url, study_year, ' +
            'specialty:specialties!students_specialty_id_fkey(name)), ' +
            'recruiter:recruiters(first_name, last_name, avatar_url, company)',
        )
        .eq('id', id!)
        .maybeSingle<RawDetail>()
      if (error) throw error
      if (!data) return null
      // On affiche l'autre personne : l'étudiant pour une entreprise, l'entreprise pour un étudiant.
      if (data.student_id === userId) {
        const r = data.recruiter
        return {
          id: data.id,
          studentId: data.student_id,
          otherFirstName: r?.first_name ?? '',
          otherLastName: r?.last_name ?? '',
          otherAvatarUrl: safeHref(r?.avatar_url) ?? null,
          otherSubtitle: r?.company ?? null,
        }
      }
      const st = data.student
      const year = yearShort(st?.study_year)
      const spe = st?.specialty?.name ?? null
      return {
        id: data.id,
        studentId: data.student_id,
        otherFirstName: st?.first_name ?? '',
        otherLastName: st?.last_name ?? '',
        otherAvatarUrl: safeHref(st?.avatar_url) ?? null,
        otherSubtitle: spe && year ? `${spe} - ${year}` : (spe ?? year),
      }
    },
  })
}

export function useMessages(conversationId: string | null) {
  return useQuery({
    queryKey: ['messages', conversationId],
    enabled: conversationId !== null,
    queryFn: async (): Promise<Message[]> => {
      // Les 300 derniers messages, remis dans l'ordre chronologique.
      const { data, error } = await supabase
        .from('messages')
        .select('id, sender_id, body, created_at, read_at')
        .eq('conversation_id', conversationId!)
        .order('created_at', { ascending: false })
        .limit(300)
      if (error) throw error
      return data
        .map((m) => ({ id: m.id, senderId: m.sender_id, body: m.body, createdAt: m.created_at, readAt: m.read_at }))
        .reverse()
    },
  })
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (text: string) => {
      const body = text.trim()
      if (!body) throw new UserFacingError('Le message est vide.')
      if (body.length > MESSAGE_MAX) {
        throw new UserFacingError(`Le message est trop long (${MESSAGE_MAX} caractères maximum).`)
      }
      const { error } = await supabase.from('messages').insert({ conversation_id: conversationId, body })
      if (error) throw error
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['messages', conversationId] })
      void queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}

/** Marque la conversation comme lue (à l'ouverture et à chaque nouveau message reçu). */
export async function markConversationRead(conversationId: string): Promise<void> {
  const { error } = await supabase.rpc('mark_conversation_read', { p_conversation_id: conversationId })
  if (error) throw error
}

/** Ouvre (ou retrouve) la conversation avec un étudiant. Réservé aux entreprises. */
export async function startConversation(studentId: string): Promise<string> {
  const { data, error } = await supabase.rpc('start_conversation', { p_student_id: studentId })
  if (error) throw error
  if (!data) throw new UserFacingError('Impossible d’ouvrir la conversation.')
  return data
}

// ---------- Temps réel ----------

/**
 * Écoute les nouveaux messages (et les messages lus) de la personne connectée.
 * La base ne transmet que les messages de SES conversations (règles d'accès).
 */
export function useMessagesRealtime() {
  const { userId } = useAuth()
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!userId) return
    const refresh = (conversationId: unknown) => {
      if (typeof conversationId === 'string') {
        void queryClient.invalidateQueries({ queryKey: ['messages', conversationId] })
      }
      void queryClient.invalidateQueries({ queryKey: ['conversations'] })
    }
    const channel = supabase
      .channel(`messages:${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) =>
        refresh(payload.new.conversation_id),
      )
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'messages' }, (payload) =>
        refresh(payload.new.conversation_id),
      )
      .subscribe()
    return () => {
      void supabase.removeChannel(channel)
    }
  }, [userId, queryClient])
}
