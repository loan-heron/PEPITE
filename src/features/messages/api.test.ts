import { describe, expect, it, vi } from 'vitest'

// Le client Supabase n'est pas utile ici : on ne teste que la recherche.
vi.mock('../../lib/supabase', () => ({ supabase: {} }))

const { filterConversations } = await import('./api')

const base = {
  otherId: null,
  otherAvatarUrl: null,
  lastFromMe: false,
  lastMessageAt: '2026-12-18T10:00:00Z',
  unread: 0,
}
const list = [
  { ...base, id: '1', otherFirstName: 'Léa', otherLastName: 'Martin', otherSubtitle: 'Studio Nova', lastBody: 'Bonjour' },
  { ...base, id: '2', otherFirstName: 'Hugo', otherLastName: 'Bernard', otherSubtitle: null, lastBody: 'Disponible lundi ?' },
]

describe('filterConversations', () => {
  it('renvoie tout sans recherche', () => {
    expect(filterConversations(list, '  ')).toHaveLength(2)
  })
  it('ignore accents et majuscules', () => {
    expect(filterConversations(list, 'LEA').map((c) => c.id)).toEqual(['1'])
  })
  it('cherche aussi dans l’entreprise et le dernier message', () => {
    expect(filterConversations(list, 'nova').map((c) => c.id)).toEqual(['1'])
    expect(filterConversations(list, 'lundi').map((c) => c.id)).toEqual(['2'])
  })
})
