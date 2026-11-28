import { useId } from 'react'

export function TravelIllustration() {
  const titleId = useId()
  const descId = useId()

  return (
    <figure className="hero-art">
      <svg viewBox="0 0 520 400" role="img" aria-labelledby={`${titleId} ${descId}`}>
        <title id={titleId}>Bus and train</title>
        <desc id={descId}>
          Illustration of a public bus beside a passenger train.
        </desc>
        <rect width="520" height="400" rx="28" fill="#0B1F33" />
        <circle cx="430" cy="72" r="28" fill="#FFB45B" />
        <path
          d="M0 286c80-48 150 18 230-8 70-22 120-8 170-28 40-16 80-10 120 6v144H0Z"
          fill="#00B8A9"
          opacity="0.45"
        />
        <path
          d="M36 214h220"
          stroke="#F8FAFC"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path d="M36 318h448" stroke="#E2E8F0" strokeWidth="3" />
        <path d="M36 330h448" stroke="#E2E8F0" strokeWidth="3" />
        <g>
          <rect x="48" y="132" width="210" height="72" rx="16" fill="#F8FAFC" />
          <rect x="64" y="146" width="42" height="26" rx="4" fill="#102A43" />
          <rect x="114" y="146" width="42" height="26" rx="4" fill="#102A43" />
          <rect x="164" y="146" width="36" height="26" rx="4" fill="#102A43" />
          <rect x="210" y="146" width="32" height="42" rx="6" fill="#00B8A9" />
          <circle cx="92" cy="204" r="14" fill="#102A43" />
          <circle cx="196" cy="204" r="14" fill="#102A43" />
          <circle cx="92" cy="204" r="5" fill="#F8FAFC" />
          <circle cx="196" cy="204" r="5" fill="#F8FAFC" />
        </g>
        <g>
          <rect x="250" y="228" width="220" height="78" rx="14" fill="#F8FAFC" />
          <rect x="266" y="244" width="34" height="24" rx="4" fill="#102A43" />
          <rect x="308" y="244" width="34" height="24" rx="4" fill="#102A43" />
          <rect x="350" y="244" width="34" height="24" rx="4" fill="#102A43" />
          <rect x="396" y="242" width="54" height="44" rx="8" fill="#38BDF8" />
          <rect x="250" y="306" width="220" height="10" rx="4" fill="#00B8A9" />
        </g>
      </svg>
      <figcaption>Illustration of bus and train travel</figcaption>
    </figure>
  )
}
