/** Affiché si .env.local manque : évite une page blanche incompréhensible. */
export default function ConfigError() {
  return (
    <main style={{ padding: 'var(--gutter)', maxWidth: 480, margin: '0 auto', lineHeight: 1.5 }}>
      <h1 style={{ fontSize: 24, marginBottom: 12 }}>Configuration manquante</h1>
      <p>
        Les variables <code>VITE_SUPABASE_URL</code> et <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
        ne sont pas définies.
      </p>
      <p style={{ marginTop: 12 }}>
        Copiez <code>.env.example</code> en <code>.env.local</code>, remplissez les deux valeurs
        (Supabase → Project Settings → API), puis relancez <code>npm run dev</code>.
      </p>
    </main>
  )
}
