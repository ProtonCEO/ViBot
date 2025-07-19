// pages/api/upload-avatar.ts
import type { NextApiRequest, NextApiResponse } from 'next'
import { IncomingForm } from 'formidable'
import { verifyToken } from '@/lib/token'
import cloudinary from '@/lib/cloudinary'
import { prisma } from '@/lib/prisma'

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const token = req.cookies.token
    if (!token) return res.status(401).json({ error: 'Unauthorized' })

    const decoded = verifyToken(token)
    if (!decoded?.userId) return res.status(403).json({ error: 'Invalid token' })

    const form = new IncomingForm()
    form.parse(req, async (err, fields, files) => {
      if (err) {
        console.error('Form parsing error:', err)
        return res.status(400).json({ error: 'Error parsing form' })
      }

      const file = files.avatar as any
      if (!file) return res.status(400).json({ error: 'No file uploaded' })

      const uploadResult = await cloudinary.uploader.upload(file.filepath, {
        folder: 'avatars',
        public_id: `user_${decoded.userId}`,
        transformation: [{ width: 300, height: 300, crop: 'thumb', gravity: 'face' }],
      })

      await prisma.user.update({
        where: { id: decoded.userId },
        data: { avatarUrl: uploadResult.secure_url },
      })

      return res.status(200).json({ success: true, url: uploadResult.secure_url })
    })
  } catch (error) {
    console.error('Upload error:', error)
    return res.status(500).json({ error: 'Server error' })
  }
}
