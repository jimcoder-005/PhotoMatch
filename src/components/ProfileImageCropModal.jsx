import { useCallback, useState } from 'react'
import Cropper from 'react-easy-crop'

function ProfileImageCropModal({ imageSrc, onCancel, onSave }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const handleCropComplete = useCallback((_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels)
  }, [])

  async function handleSave() {
    if (!croppedAreaPixels || isSaving) {
      return
    }

    setIsSaving(true)

    try {
      const croppedImage = await getCroppedImage(imageSrc, croppedAreaPixels)
      onSave(croppedImage)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/45 px-4 py-6 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-[2.4rem] border border-[color:var(--color-stroke)] bg-[#fffdf9] p-6 shadow-[0_30px_80px_rgba(43,36,31,0.25)] sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-gold">Crop profile photo</p>
        <h2 className="mt-4 font-display text-5xl leading-none text-ink">Adjust your profile picture</h2>
        <p className="mt-4 max-w-2xl text-base leading-8 text-soft-ink">
          Drag the image to position it inside the circular frame, then save when it looks right.
        </p>

        <div className="relative mt-8 h-[22rem] overflow-hidden rounded-[2rem] bg-[#f2eadf] sm:h-[26rem]">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            objectFit="horizontal-cover"
            onCropChange={setCrop}
            onCropComplete={handleCropComplete}
            onZoomChange={setZoom}
          />
        </div>

        <div className="mt-6">
          <label className="block">
            <span className="mb-3 block text-sm font-semibold text-soft-ink">Zoom</span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.01}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="w-full accent-[#54624d]"
            />
          </label>
        </div>

        <div className="mt-8 flex flex-col justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-[color:var(--color-stroke)] bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:bg-sand"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-full bg-olive px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#46523f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSaving ? 'Saving...' : 'Save Photo'}
          </button>
        </div>
      </div>
    </div>
  )
}

async function getCroppedImage(imageSrc, cropArea) {
  const image = await createImage(imageSrc)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  const size = Math.min(cropArea.width, cropArea.height)

  canvas.width = size
  canvas.height = size

  context.beginPath()
  context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
  context.closePath()
  context.clip()

  context.drawImage(
    image,
    cropArea.x,
    cropArea.y,
    size,
    size,
    0,
    0,
    size,
    size,
  )

  return canvas.toDataURL('image/jpeg', 0.92)
}

function createImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.addEventListener('load', () => resolve(image))
    image.addEventListener('error', reject)
    image.setAttribute('crossOrigin', 'anonymous')
    image.src = src
  })
}

export default ProfileImageCropModal
