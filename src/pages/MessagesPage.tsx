import { useState } from 'react'
import { Link } from 'react-router'
import searchIcon from '../assets/icons/icon-search.svg'
import { Avatar } from '../components/Avatar'
import { ButtonLink } from '../components/Button'
import { EmptyState, ErrorState, Loader } from '../components/States'
import { useAuth } from '../features/auth/useAuth'
import { filterConversations, useConversations } from '../features/messages/api'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { fullName, shortTime } from '../lib/format'
import s from './MessagesPage.module.css'

/** Messagerie — maquette nœud 1:39 : titre, recherche, liste des conversations. */
export default function MessagesPage() {
  useDocumentTitle('Messagerie')
  const { me } = useAuth()
  const query = useConversations()
  const [search, setSearch] = useState('')
  const list = filterConversations(query.data ?? [], search)

  return (
    <div className={s.page}>
      <h1 className={s.title}>Messagerie</h1>

      <label className={s.search}>
        <img src={searchIcon} alt="" width={20} height={20} />
        <span className={s.srOnly}>Rechercher une conversation</span>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher"
          enterKeyHint="search"
          autoComplete="off"
        />
      </label>

      {query.isPending ? (
        <Loader />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => query.refetch()} />
      ) : query.data.length === 0 ? (
        <EmptyState
          title="Aucune conversation"
          text={
            me?.role === 'recruiter'
              ? 'Ouvrez le profil d’un étudiant puis touchez « Contacter » pour lui écrire.'
              : 'Les entreprises intéressées par votre profil vous écriront ici.'
          }
        >
          {me?.role === 'recruiter' && (
            <ButtonLink to="/profils" variant="dark">
              Voir les profils
            </ButtonLink>
          )}
        </EmptyState>
      ) : list.length === 0 ? (
        <p className={s.none}>Aucune conversation ne correspond à « {search.trim()} ».</p>
      ) : (
        <ul className={s.list}>
          {list.map((c) => {
            const name = fullName(c.otherFirstName, c.otherLastName)
            const preview = c.lastBody ? (c.lastFromMe ? `Vous : ${c.lastBody}` : c.lastBody) : 'Nouvelle conversation'
            return (
              <li key={c.id}>
                <Link
                  to={`/messagerie/${c.id}`}
                  className={c.unread > 0 ? `${s.item} ${s.unread}` : s.item}
                  aria-label={`${name}${c.unread > 0 ? `, ${c.unread} message(s) non lu(s)` : ''} : ${preview}`}
                >
                  <Avatar src={c.otherAvatarUrl} firstName={c.otherFirstName} lastName={c.otherLastName} size={56} />
                  <span className={s.body}>
                    <span className={s.row}>
                      <span className={s.name}>{name}</span>
                      <time className={s.time} dateTime={c.lastMessageAt}>
                        {shortTime(c.lastMessageAt)}
                      </time>
                    </span>
                    <span className={s.row}>
                      <span className={s.preview}>{preview}</span>
                      {c.unread > 0 && <span className={s.badge}>{c.unread > 9 ? '9+' : c.unread}</span>}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
