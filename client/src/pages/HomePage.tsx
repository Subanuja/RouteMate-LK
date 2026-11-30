import { Bell, Bus, Calendar, GraduationCap, Map, Radio, Route, Sparkles, TrainFront } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { JourneySearchForm } from '../components/JourneySearchForm'
import { TransportCard } from '../components/TransportCard'
import { TravelIllustration } from '../components/TravelIllustration'
import { usePageTitle } from '../hooks/usePageTitle'
import { useI18n } from '../i18n/LanguageProvider'
import type { JourneySearchValues } from '../types'
import { todayIsoDate } from '../utils/dates'
import { journeyPlannerPath } from '../utils/journeySearch'

const quickLinks = [
  { titleKey: 'home.quickBus', href: '/routes?mode=bus', icon: <Bus size={18} aria-hidden="true" /> },
  { titleKey: 'home.quickTrain', href: '/routes?mode=train', icon: <TrainFront size={18} aria-hidden="true" /> },
  { titleKey: 'home.quickUniversity', href: '/universities', icon: <GraduationCap size={18} aria-hidden="true" /> },
  { titleKey: 'home.quickMap', href: '/map', icon: <Map size={18} aria-hidden="true" /> },
  { titleKey: 'home.quickLive', href: '/live-tracking', icon: <Radio size={18} aria-hidden="true" /> },
  { titleKey: 'home.quickAssistant', href: '/assistant', icon: <Sparkles size={18} aria-hidden="true" /> },
] as const

const features = [
  {
    titleKey: 'home.planTitle',
    textKey: 'home.planText',
    tone: 'feature-plan',
    href: '/journey-planner',
    icon: <Route size={22} aria-hidden="true" />,
  },
  {
    titleKey: 'home.infoTitle',
    textKey: 'home.infoText',
    tone: 'feature-schedule',
    href: '/routes',
    icon: <Calendar size={22} aria-hidden="true" />,
  },
  {
    titleKey: 'home.uniTitle',
    textKey: 'home.uniText',
    tone: 'feature-ai',
    href: '/universities',
    icon: <GraduationCap size={22} aria-hidden="true" />,
  },
  {
    titleKey: 'home.aiTitle',
    textKey: 'home.aiText',
    tone: 'feature-alerts',
    href: '/assistant',
    icon: <Sparkles size={22} aria-hidden="true" />,
  },
  {
    titleKey: 'home.reportsTitle',
    textKey: 'home.reportsText',
    tone: 'feature-plan',
    href: '/alerts',
    icon: <Bell size={22} aria-hidden="true" />,
  },
  {
    titleKey: 'home.liveTitle',
    textKey: 'home.liveText',
    tone: 'feature-schedule',
    href: '/live-tracking',
    icon: <Radio size={22} aria-hidden="true" />,
  },
] as const

const steps = [
  { titleKey: 'home.step1Title', textKey: 'home.step1Text' },
  { titleKey: 'home.step2Title', textKey: 'home.step2Text' },
  { titleKey: 'home.step3Title', textKey: 'home.step3Text' },
] as const

const places = [
  {
    name: 'Ella',
    note: 'Hill country',
    tone: 'place-ella',
    image: '/photos/places/ella.jpg',
    alt: 'The Nine Arch Bridge in Ella, surrounded by forest',
    from: 'Colombo Fort',
    to: 'Ella',
    fromId: 'colombo-fort',
    toId: 'ella',
    mode: 'train' as const,
    nearest: '',
  },
  {
    name: 'Kandy',
    note: 'Lake city',
    tone: 'place-kandy',
    image: '/photos/places/kandy.jpg',
    alt: 'The Temple of the Sacred Tooth Relic in Kandy',
    from: 'Colombo Fort',
    to: 'Kandy',
    fromId: 'colombo-fort',
    toId: 'kandy',
    mode: 'both' as const,
    nearest: '',
  },
  {
    name: 'Galle',
    note: 'Fort coast',
    tone: 'place-galle',
    image: '/photos/places/galle.jpg',
    alt: 'The lighthouse on the ramparts of Galle Fort',
    from: 'Colombo Fort',
    to: 'Galle',
    fromId: 'colombo-fort',
    toId: 'galle',
    mode: 'both' as const,
    nearest: '',
  },
  {
    name: 'Nuwara Eliya',
    note: 'Tea country',
    tone: 'place-nuwara',
    image: '/photos/places/nuwara.jpg',
    alt: 'Tea plantations on the hills near Nuwara Eliya',
    from: 'Kandy',
    to: 'Nanu Oya',
    fromId: 'kandy',
    toId: 'nanu-oya',
    mode: 'train' as const,
    nearest: 'Nanu Oya',
  },
  {
    name: 'Sigiriya',
    note: 'Rock fortress',
    tone: 'place-sigiriya',
    image: '/photos/places/sigiriya.jpg',
    alt: 'Sigiriya rock rising above the surrounding forest',
    from: 'Colombo Fort',
    to: 'Dambulla',
    fromId: 'colombo-fort',
    toId: 'dambulla',
    mode: 'bus' as const,
    nearest: 'Dambulla',
  },
  {
    name: 'Polonnaruwa',
    note: 'Ancient city',
    tone: 'place-polonnaruwa',
    image: '/photos/places/polonnaruwa.jpg',
    alt: 'The reclining stone figure at Gal Vihara in Polonnaruwa',
    from: 'Colombo Fort',
    to: 'Polonnaruwa',
    fromId: 'colombo-fort',
    toId: 'polonnaruwa',
    mode: 'bus' as const,
    nearest: '',
  },
]

export function HomePage() {
  const { t, tx } = useI18n()
  usePageTitle(t('brand.title'))
  const navigate = useNavigate()

  function handleSearch(values: JourneySearchValues) {
    navigate(journeyPlannerPath(values))
  }

  return (
    <>
      <section className="hero">
        <div className="section-inner hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{t('home.eyebrow')}</p>
            <h1>
              {t('home.title')}
              <br />
              <span className="headline-accent">{t('home.titleAccent')}</span>
            </h1>
            <p className="lead">{t('home.lead')}</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#journey-search">
                {t('search.findJourney')}
              </a>
              <Link className="btn btn-secondary" to="/schedules">
                {t('home.viewSchedules')}
              </Link>
            </div>
          </div>
          <TravelIllustration />
        </div>
        <div className="section-inner" id="journey-search">
          <JourneySearchForm submitLabel={t('search.searchJourney')} onSubmit={handleSearch} />
        </div>
        <div className="section-inner">
          <div className="quick-access">
            {quickLinks.map((item) => (
              <Link key={item.titleKey} to={item.href}>
                {item.icon}
                {t(item.titleKey)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="why-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="why-heading">{t('home.whyTitle')}</h2>
            <p>{t('home.whyText')}</p>
          </div>
          <div className="card-grid five">
            {features.map((feature) => (
              <Link key={feature.titleKey} className={`feature-card ${feature.tone}`} to={feature.href}>
                <div className="card-icon">{feature.icon}</div>
                <h3>{t(feature.titleKey)}</h3>
                <p>{t(feature.textKey)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft" aria-labelledby="how-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="how-heading">{t('home.howTitle')}</h2>
            <p>{t('home.howText')}</p>
          </div>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step.titleKey}>
                <strong>{t(step.titleKey)}</strong>
                <span>{t(step.textKey)}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="places-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="places-heading">{t('home.placesTitle')}</h2>
            <p>{t('home.placesText')}</p>
          </div>
          <div className="place-grid">
            {places.map((place) => (
              <Link
                key={place.name}
                className={`place-card ${place.tone}`}
                to={journeyPlannerPath({
                  from: place.from,
                  to: place.to,
                  fromStopId: place.fromId,
                  toStopId: place.toId,
                  date: todayIsoDate(),
                  time: '',
                  mode: place.mode,
                })}
              >
                <img src={place.image} alt={tx(place.alt)} />
                <strong>{tx(place.name)}</strong>
                <span>{tx(place.note)}</span>
                {place.nearest ? (
                  <span>{t('home.nearest', { stop: tx(place.nearest) })}</span>
                ) : null}
                <span className="place-action">{t('home.placeCta')}</span>
              </Link>
            ))}
          </div>
          <p className="place-credits">{t('home.credits')}</p>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="options-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="options-heading">{t('home.optionsTitle')}</h2>
            <p>{t('home.optionsText')}</p>
          </div>
          <div className="card-grid three">
            <TransportCard
              title={t('home.busTitle')}
              description={t('home.busText')}
              icon={<Bus size={22} />}
              href={journeyPlannerPath({
                from: 'Colombo Fort',
                to: 'Kandy',
                fromStopId: 'colombo-fort',
                toStopId: 'kandy',
                date: todayIsoDate(),
                time: '',
                mode: 'bus',
              })}
              image="/photos/sri-lanka-bus.jpg"
              imageAlt={tx('A Sri Lankan bus parked near Galle Fort')}
            />
            <TransportCard
              title={t('home.trainTitle')}
              description={t('home.trainText')}
              icon={<TrainFront size={22} />}
              href={journeyPlannerPath({
                from: 'Colombo Fort',
                to: 'Galle',
                fromStopId: 'colombo-fort',
                toStopId: 'galle',
                date: todayIsoDate(),
                time: '',
                mode: 'train',
              })}
              image="/photos/sri-lanka-train.jpg"
              imageAlt={tx('A Sri Lanka Railways train on the line near Jaffna')}
            />
            <TransportCard
              title={t('home.mixedTitle')}
              description={t('home.mixedText')}
              icon={<Route size={22} />}
              href={journeyPlannerPath({
                from: 'Colombo Fort',
                to: 'Ella',
                fromStopId: 'colombo-fort',
                toStopId: 'ella',
                date: todayIsoDate(),
                time: '',
                mode: 'both',
              })}
            />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="assistant-heading">
        <div className="section-inner">
          <div className="ai-promo">
            <div className="ai-promo-icon" aria-hidden="true">
              <Sparkles size={24} />
            </div>
            <p className="eyebrow">{t('home.promoEyebrow')}</p>
            <h2 id="assistant-heading">{t('home.promoTitle')}</h2>
            <p>{t('home.promoText')}</p>
            <Link className="btn btn-accent" to="/assistant">
              {t('home.promoButton')}
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cta-heading">
        <div className="section-inner">
          <div className="final-cta">
            <p className="eyebrow">{t('home.ctaEyebrow')}</p>
            <h2 id="cta-heading">{t('home.ctaTitle')}</h2>
            <p>{t('home.ctaText')}</p>
            <Link className="btn btn-primary" to="/journey-planner">
              {t('home.ctaButton')}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
