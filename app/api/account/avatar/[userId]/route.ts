import { NextResponse } from 'next/server'
import { requireAuth, handleAuthError } from '@/lib/auth-utils'
import { prisma } from '@/lib/db'

/**
 * Serves a profile photo that is still stored as base64 in the database, so the session
 * cookie can carry this short URL instead of the image. Photos in Vercel Blob are redirected.
 */
export async function GET(_request: Request, { params }: { params: { userId: string } }) {
  try {
    await requireAuth()
    const user = await prisma.user.findUnique({ where: { id: params.userId }, select: { avatarUrl: true } })
    const photo = user?.avatarUrl
    if (!photo) return new NextResponse(null, { status: 404 })
    if (photo.startsWith('https://')) return NextResponse.redirect(photo)

    const match = photo.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,(.+)$/)
    if (!match) return new NextResponse(null, { status: 404 })
    return new NextResponse(Buffer.from(match[2], 'base64'), {
      headers: {
        'Content-Type': match[1],
        // The URL carries a version, so a new photo gets a new URL
        'Cache-Control': 'private, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    return handleAuthError(error)
  }
}
