import { NextRequest, NextResponse } from 'next/server'
import { requireAuth, handleAuthError } from '@/lib/auth-utils'
import { put, del } from '@vercel/blob'
import { prisma } from '@/lib/db'

const MAX_SIZE_BYTES = 500_000 // ~500KB base64 string limit

export async function PUT(request: NextRequest) {
  try {
    const session = await requireAuth()
    const userId = session.user.id

    const { avatarUrl } = await request.json()

    if (!avatarUrl || typeof avatarUrl !== 'string') {
      return NextResponse.json({ error: 'avatarUrl es requerido' }, { status: 400 })
    }

    // Validate it's a data URI with image type
    if (!avatarUrl.startsWith('data:image/')) {
      return NextResponse.json({ error: 'Formato de imagen inválido' }, { status: 400 })
    }

    // Check size
    if (avatarUrl.length > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: 'La imagen es demasiado grande (máximo ~375KB)' }, { status: 400 })
    }

    // Store the file in Vercel Blob so the session cookie only carries a short URL, not the base64 image
    let storedUrl = avatarUrl
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const match = avatarUrl.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,(.+)$/)
      if (!match) {
        return NextResponse.json({ error: 'Formato de imagen inválido' }, { status: 400 })
      }
      const extension = match[1].split('/')[1].replace('jpeg', 'jpg')
      const blob = await put(`avatars/${userId}.${extension}`, Buffer.from(match[2], 'base64'), {
        access: 'public',
        contentType: match[1],
        addRandomSuffix: true,
      })
      storedUrl = blob.url
    }

    const previous = await prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } })
    await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: storedUrl },
    })
    await deleteStoredAvatar(previous?.avatarUrl)

    return NextResponse.json({ success: true, avatarUrl: storedUrl })
  } catch (error) {
    return handleAuthError(error)
  }
}

export async function DELETE() {
  try {
    const session = await requireAuth()
    const userId = session.user.id

    const previous = await prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } })
    await prisma.user.update({
      where: { id: userId },
      data: { avatarUrl: null },
    })
    await deleteStoredAvatar(previous?.avatarUrl)

    return NextResponse.json({ success: true })
  } catch (error) {
    return handleAuthError(error)
  }
}

/** Removes an old avatar from Vercel Blob; never fails the request */
async function deleteStoredAvatar(url: string | null | undefined) {
  if (!url || !process.env.BLOB_READ_WRITE_TOKEN || !url.includes('.blob.vercel-storage.com/avatars/')) return
  await del(url).catch((error) => console.error('Old avatar delete failed:', error))
}
