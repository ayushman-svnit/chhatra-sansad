const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'dytot2ls9'
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'chhatra_sansad'

export async function uploadToCloudinary(file, folder = 'chhatra_sansad') {
  const data = new FormData()
  data.append('file', file)
  data.append('upload_preset', UPLOAD_PRESET)
  data.append('folder', folder)

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: data }
  )

  const json = await res.json()

  if (!res.ok || json.error) {
    throw new Error(json.error?.message || 'Cloudinary upload failed')
  }

  return json.secure_url
}
