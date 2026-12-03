import { useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { CameraIcon, TrashIcon } from '@heroicons/react/24/outline'
import { Avatar } from '@shared/ui/Avatar'
import { useToast } from '@shared/ui/Toast'

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 4 * 1024 * 1024
const OUTPUT = 512

/** Centre-crops to a square and shrinks to 512px so uploads stay small; falls back to the original on any failure. */
async function prepare(file) {
  try {
    const url = URL.createObjectURL(file)
    const image = await new Promise((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = reject
      element.src = url
    })
    URL.revokeObjectURL(url)
    const side = Math.min(image.naturalWidth, image.naturalHeight)
    const size = Math.min(OUTPUT, side)
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, size, size)
    context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, size, size)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
    if (!blob) return file
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '') || 'photo'}.jpg`, { type: 'image/jpeg' })
  } catch {
    return file
  }
}

/**
 * Profile photo with a camera button to change it and a link to remove it. `onUpload(file)` and `onRemove()` return
 * promises; this component checks the file, shows progress and reports success or failure.
 */
export function PhotoUploader({ name, src, size = 'xl', onUpload, onRemove, disabled = false, canRemove = true }) {
  const input = useRef(null)
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function choose(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      toast.push({ tone: 'error', message: 'Choose a JPG, PNG or WebP image.' })
      return
    }
    if (file.size > MAX_BYTES * 3) {
      toast.push({ tone: 'error', message: 'That photo is too large. Choose one under 12 MB.' })
      return
    }
    setBusy(true)
    try {
      await onUpload(await prepare(file))
      toast.push({ tone: 'success', message: 'Photo updated.' })
    } catch (error) {
      toast.push({ tone: 'error', message: error?.message || 'The photo could not be uploaded.' })
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    setBusy(true)
    try {
      await onRemove()
      toast.push({ tone: 'success', message: 'Photo removed.' })
    } catch (error) {
      toast.push({ tone: 'error', message: error?.message || 'The photo could not be removed.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="inline-flex">
      <div className="relative inline-block">
        <span className={busy ? 'opacity-60 transition' : 'transition'}>
          <Avatar key={src || 'none'} name={name} src={src} size={size} />
        </span>
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={disabled || busy}
          aria-label={src ? 'Change photo' : 'Add photo'}
          className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white shadow-md transition hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <CameraIcon className="h-4 w-4" aria-hidden="true" />
        </button>
        {src && canRemove && !disabled ? (
          <button
            type="button"
            onClick={remove}
            disabled={busy}
            aria-label="Remove photo"
            title="Remove photo"
            className="absolute -bottom-1 -left-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-white text-muted shadow-md transition hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <TrashIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={choose} data-testid="photo-input" />
      </div>
    </div>
  )
}

PhotoUploader.propTypes = {
  name: PropTypes.string,
  src: PropTypes.string,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl']),
  onUpload: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  canRemove: PropTypes.bool,
}
