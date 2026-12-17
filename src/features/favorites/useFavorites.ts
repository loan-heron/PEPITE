import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useToast } from '../../components/toastContext'
import { toFrenchMessage } from '../../lib/errors'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../auth/useAuth'

/** Identifiants des étudiants mis en favori par la personne connectée. */
export function useFavoriteIds(): ReadonlySet<string> {
  const { userId } = useAuth()
  const query = useQuery({
    queryKey: ['favorites', 'ids', userId],
    queryFn: async () => {
      const { data, error } = await supabase.from('favorites').select('student_id')
      if (error) throw error
      return data.map((row) => row.student_id)
    },
    enabled: userId !== null,
  })
  return useMemo(() => new Set(userId ? (query.data ?? []) : []), [userId, query.data])
}

type ToggleInput = { studentId: string; favorite: boolean }

/** Ajoute / retire un favori, avec mise à jour immédiate de l'écran (annulée en cas d'erreur). */
export function useToggleFavorite() {
  const { userId } = useAuth()
  const queryClient = useQueryClient()
  const toast = useToast()
  const idsKey = ['favorites', 'ids', userId]

  return useMutation({
    mutationFn: async ({ studentId, favorite }: ToggleInput) => {
      if (favorite) {
        const { error } = await supabase.from('favorites').insert({ student_id: studentId })
        // 23505 = déjà en favori : ce n'est pas une erreur pour l'utilisateur.
        if (error && error.code !== '23505') throw error
      } else {
        const { error } = await supabase.from('favorites').delete().eq('student_id', studentId)
        if (error) throw error
      }
    },
    onMutate: async ({ studentId, favorite }: ToggleInput) => {
      await queryClient.cancelQueries({ queryKey: idsKey })
      const previous = queryClient.getQueryData<string[]>(idsKey)
      queryClient.setQueryData<string[]>(idsKey, (list = []) =>
        favorite ? [...new Set([...list, studentId])] : list.filter((id) => id !== studentId),
      )
      return { previous }
    },
    onError: (error, _input, context) => {
      queryClient.setQueryData(idsKey, context?.previous)
      toast.show(toFrenchMessage(error, 'Impossible de mettre à jour vos favoris.'))
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  })
}
