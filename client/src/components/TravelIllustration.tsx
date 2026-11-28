const photos = [
  {
    src: '/photos/sri-lanka-bus.jpg',
    alt: 'A Sri Lankan bus parked near Galle Fort',
    label: 'Bus',
  },
  {
    src: '/photos/sri-lanka-train.jpg',
    alt: 'A Sri Lanka Railways train on the line near Jaffna',
    label: 'Train',
  },
]

export function TravelIllustration() {
  return (
    <figure className="hero-art">
      <div className="hero-photos">
        {photos.map((photo) => (
          <div key={photo.label} className={`hero-photo is-${photo.label.toLowerCase()}`}>
            <img src={photo.src} alt={photo.alt} />
            <span>{photo.label}</span>
          </div>
        ))}
      </div>
      <figcaption>
        Bus photograph by Dudva, public domain. Train photograph by K.K.Shanthirakumar,{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noreferrer">
          CC BY-SA 4.0
        </a>
        .
      </figcaption>
    </figure>
  )
}
