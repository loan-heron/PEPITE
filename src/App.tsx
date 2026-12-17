import logo from './assets/images/logo-pepite.png'

export default function App() {
  return (
    <main style={{ padding: 'var(--gutter)', background: 'var(--fond)', minHeight: '100dvh' }}>
      <img src={logo} alt="PÉPITE" width={154} height={29} />
      <p style={{ marginTop: 24 }}>Socle du projet prêt.</p>
    </main>
  )
}
