import { useI18n } from '../i18n/LanguageProvider'

const photos = [
  {
    src: '/photos/sri-lanka-bus.jpg',
    alt: 'A Sri Lankan bus parked near Galle Fort',
    labelKey: 'search.bus',
    kind: 'bus',
  },
  {
    src: '/photos/sri-lanka-train.jpg',
    alt: 'A Sri Lanka Railways train on the line near Jaffna',
    labelKey: 'search.train',
    kind: 'train',
  },
] as const

export function TravelIllustration() {
  const { t, tx } = useI18n()

  return (
    <figure className="hero-art">
      <div className="hero-photos">
        {photos.map((photo) => (
          <div key={photo.kind} className={`hero-photo is-${photo.kind}`}>
            <img src={photo.src} alt={tx(photo.alt)} />
            <span>{t(photo.labelKey)}</span>
          </div>
        ))}
      </div>
      <figcaption>
        {t('home.photoCaption')}{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noreferrer">
          CC BY-SA 4.0
        </a>
        .
      </figcaption>
    </figure>
  )
}
