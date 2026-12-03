// Simple lightbox for the instructions page. Each photo is wrapped in
// <a data-lightbox href="full-size.jpg">, so without JavaScript the link just
// opens the image. With JavaScript the image opens in a modal <dialog>.
// The dialog closes on Escape (native), the close button or any click.

const createLightbox = (): { dialog: HTMLDialogElement, image: HTMLImageElement } => {
  const dialog = document.createElement('dialog')
  dialog.className = 'lightbox'

  const closeButton = document.createElement('button')
  closeButton.type = 'button'
  closeButton.className = 'lightbox-close'
  closeButton.setAttribute('aria-label', 'Close')
  closeButton.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>'

  const image = document.createElement('img')
  image.className = 'lightbox-img'

  dialog.append(closeButton, image)
  dialog.addEventListener('click', () => { dialog.close() })
  // Don't keep a stale image around for the next opening
  dialog.addEventListener('close', () => { image.removeAttribute('src') })

  document.body.append(dialog)
  return { dialog, image }
}

const initLightbox = () => {
  const links = document.querySelectorAll<HTMLAnchorElement>('a[data-lightbox]')
  if (links.length === 0) {
    return
  }

  const { dialog, image } = createLightbox()

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault()
      const thumbnail = link.querySelector('img')
      image.src = link.href
      image.alt = thumbnail?.alt ?? ''
      dialog.showModal()
    })
  })
}

initLightbox()
