import { UserFacingError } from '../../lib/errors'
import { supabase } from '../../lib/supabase'

/** Taille maximale acceptée par le stockage Supabase (voir migration). */
export const MAX_FILE_SIZE = 5 * 1024 * 1024

type Bucket = 'avatars' | 'gallery' | 'cvs'

function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, 0.85))
}

/**
 * Réduit une photo avant envoi (les photos de téléphone dépassent souvent 5 Mo).
 * Sortie WebP, ou JPEG si le navigateur ne sait pas produire du WebP.
 */
export async function prepareImage(file: File, maxSide: number): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new UserFacingError('Choisissez une image (JPG, PNG ou WebP).')
  }
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new UserFacingError('Image illisible. Essayez une autre photo.')
  }
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const draw = (background: string | null) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new UserFacingError('Votre navigateur ne peut pas préparer cette image.')
    if (background) {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, width, height)
    }
    ctx.drawImage(bitmap, 0, 0, width, height)
    return canvas
  }

  try {
    let blob = await canvasToBlob(draw(null), 'image/webp')
    if (!blob || blob.type !== 'image/webp') blob = await canvasToBlob(draw('#ffffff'), 'image/jpeg')
    if (!blob) throw new UserFacingError('Impossible de préparer cette image.')
    if (blob.size > MAX_FILE_SIZE) throw new UserFacingError('Image trop lourde (5 Mo maximum).')
    return blob
  } finally {
    bitmap.close()
  }
}

/** Vérifie un CV avant envoi : PDF de 5 Mo maximum. */
export function checkCv(file: File): void {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name)
  if (!isPdf) throw new UserFacingError('Le CV doit être un fichier PDF.')
  if (file.size > MAX_FILE_SIZE) throw new UserFacingError('CV trop lourd (5 Mo maximum).')
}

/** Envoie un fichier dans le dossier de l'utilisateur et renvoie son adresse publique. */
export async function uploadFile(bucket: Bucket, userId: string, kind: string, blob: Blob): Promise<string> {
  const type = blob.type || 'application/octet-stream'
  const ext = type === 'image/webp' ? 'webp' : type === 'image/jpeg' ? 'jpg' : type === 'image/png' ? 'png' : 'pdf'
  const path = `${userId}/${kind}-${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: bucket === 'cvs' ? 'application/pdf' : type,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/**
 * Supprime un ancien fichier remplacé (sans bloquer si ça échoue).
 * Ne touche qu'aux fichiers du dossier de l'utilisateur.
 */
export async function removeOldFile(bucket: Bucket, userId: string, url: string | null | undefined) {
  if (!url) return
  const marker = `/storage/v1/object/public/${bucket}/`
  const index = url.indexOf(marker)
  if (index === -1) return
  const path = decodeURIComponent(url.slice(index + marker.length))
  if (!path.startsWith(`${userId}/`)) return
  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) console.warn('Ancien fichier non supprimé', error)
}

/** Image choisie sur l'appareil, pas encore envoyée, avec son adresse d'aperçu. */
export type PickedImage = { file: File; url: string }

/** Remplace l'image choisie (libère l'aperçu précédent). */
export function pickImage(previous: PickedImage | null, file: File): PickedImage {
  if (previous) URL.revokeObjectURL(previous.url)
  return { file, url: URL.createObjectURL(file) }
}
