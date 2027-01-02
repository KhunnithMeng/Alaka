/**
 * Crops an image to a centered square and shrinks it, so a large photo stays quick to send
 * and store. Returns a JPEG. Rejects when the browser cannot read the file.
 */
export async function toSquareImage(file: Blob, size = 256) {
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas is not available')

    // JPEG has no transparency
    context.fillStyle = '#fff'
    context.fillRect(0, 0, size, size)
    context.imageSmoothingQuality = 'high'
    const side = Math.min(image.width, image.height)
    const left = (image.width - side) / 2
    const top = (image.height - side) / 2
    context.drawImage(image, left, top, side, side, 0, 0, size, size)
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('The image could not be saved'))),
        'image/jpeg',
        0.85,
      ),
    )
  } finally {
    image.close()
  }
}
