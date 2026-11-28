import { Bell, Bus, Calendar, GraduationCap, Map, Route, Sparkles, TrainFront } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { JourneySearchForm } from '../components/JourneySearchForm'
import { TransportCard } from '../components/TransportCard'
import { TravelIllustration } from '../components/TravelIllustration'
import { usePageTitle } from '../hooks/usePageTitle'
import type { JourneySearchValues } from '../types'
import { journeyPlannerPath } from '../utils/journeySearch'

const quickLinks = [
  { title: 'Find Bus Routes', href: '/routes?mode=bus', icon: <Bus size={18} aria-hidden="true" /> },
  { title: 'Find Train Routes', href: '/routes?mode=train', icon: <TrainFront size={18} aria-hidden="true" /> },
  { title: 'University Travel', href: '/universities', icon: <GraduationCap size={18} aria-hidden="true" /> },
  { title: 'Explore Map', href: '/map', icon: <Map size={18} aria-hidden="true" /> },
  { title: 'AI Travel Assistant', href: '/assistant', icon: <Sparkles size={18} aria-hidden="true" /> },
]

const features = [
  {
    title: 'Smart Journey Planning',
    text: 'Compare demonstration bus and train options between two listed stops.',
    tone: 'feature-plan',
    href: '/journey-planner',
    icon: <Route size={22} aria-hidden="true" />,
  },
  {
    title: 'Bus and Train Information',
    text: 'Browse named corridors, then open a timetable only where demonstration times exist.',
    tone: 'feature-schedule',
    href: '/routes',
    icon: <Calendar size={22} aria-hidden="true" />,
  },
  {
    title: 'University Connectivity',
    text: 'See which campuses share a city with a listed stop, and which do not.',
    tone: 'feature-ai',
    href: '/universities',
    icon: <GraduationCap size={22} aria-hidden="true" />,
  },
  {
    title: 'AI Travel Assistant',
    text: 'Ask a travel question and review the journey options that come back.',
    tone: 'feature-alerts',
    href: '/assistant',
    icon: <Sparkles size={22} aria-hidden="true" />,
  },
  {
    title: 'Passenger Transport Reports',
    text: 'Read pending passenger reports and submit one of your own.',
    tone: 'feature-plan',
    href: '/alerts',
    icon: <Bell size={22} aria-hidden="true" />,
  },
]

const steps = [
  {
    title: 'Choose Your Destination.',
    text: 'Pick a starting place and a destination from the demonstration list.',
  },
  {
    title: 'Discover Available Journeys.',
    text: 'Review the bus and train options the planner calculates.',
  },
  {
    title: 'Travel with Confidence.',
    text: 'Check the times, transfers, and the demonstration-data notice.',
  },
]

const places = [
  { name: 'Ella', note: 'Hill country', tone: 'place-ella' },
  { name: 'Kandy', note: 'Lake city', tone: 'place-kandy' },
  { name: 'Galle', note: 'Fort coast', tone: 'place-galle' },
  { name: 'Nuwara Eliya', note: 'Tea country', tone: 'place-nuwara' },
  { name: 'Sigiriya', note: 'Rock fortress', tone: 'place-sigiriya' },
  { name: 'Polonnaruwa', note: 'Ancient city', tone: 'place-polonnaruwa' },
]

export function HomePage() {
  usePageTitle('RouteMate LK')
  const navigate = useNavigate()

  function handleSearch(values: JourneySearchValues) {
    navigate(journeyPlannerPath(values))
  }

  return (
    <>
      <section className="hero">
        <div className="section-inner hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Sri Lanka mobility</p>
            <h1>
              Move Smarter
              <br />
              <span className="headline-accent">Across Sri Lanka.</span>
            </h1>
            <p className="lead">
              Plan journeys, discover bus and train routes, explore universities
              and travel destinations with RouteMate LK.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#journey-search">
                Find Journey
              </a>
              <Link className="btn btn-secondary" to="/schedules">
                View schedules
              </Link>
            </div>
          </div>
          <TravelIllustration />
        </div>
        <div className="section-inner" id="journey-search">
          <JourneySearchForm submitLabel="Search journey" onSubmit={handleSearch} />
        </div>
        <div className="section-inner">
          <div className="quick-access">
            {quickLinks.map((item) => (
              <Link key={item.title} to={item.href}>
                {item.icon}
                {item.title}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="why-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="why-heading">What you can do</h2>
            <p>Planning, route names, universities, the assistant, and passenger reports. Timetables stay labelled as demonstration data.</p>
          </div>
          <div className="card-grid five">
            {features.map((feature) => (
              <Link key={feature.title} className={`feature-card ${feature.tone}`} to={feature.href}>
                <div className="card-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft" aria-labelledby="how-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="how-heading">How it works</h2>
            <p>Three steps from the first idea to a journey you can review.</p>
          </div>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step.title}>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="places-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="places-heading">Places to explore</h2>
            <p>
              These cards introduce well-known places in Sri Lanka. They are
              discovery examples, not proof of a verified timetable for every
              destination.
            </p>
          </div>
          <div className="place-grid">
            {places.map((place) => (
              <article key={place.name} className={`place-card ${place.tone}`}>
                <strong>{place.name}</strong>
                <span>{place.note}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white" aria-labelledby="options-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="options-heading">Transport options</h2>
            <p>Choose the kind of journey you want to explore.</p>
          </div>
          <div className="card-grid three">
            <TransportCard
              title="Bus Travel"
              description="Review bus journey layouts between the places you enter."
              icon={<Bus size={22} />}
              href="/journey-planner"
            />
            <TransportCard
              title="Train Travel"
              description="Review train journey layouts between sample stations."
              icon={<TrainFront size={22} />}
              href="/journey-planner"
            />
            <TransportCard
              title="Combined Journeys"
              description="See how a trip that uses both a bus and a train will be shown."
              icon={<Route size={22} />}
              href="/journey-planner"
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
            <p className="eyebrow">RouteMate AI</p>
            <h2 id="assistant-heading">Your Personal Travel Assistant</h2>
            <p>
              Ask questions about your journey and get travel guidance with
              AI-powered assistance.
            </p>
            <Link className="btn btn-accent" to="/assistant">
              Explore AI Assistant
            </Link>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cta-heading">
        <div className="section-inner">
          <div className="final-cta">
            <p className="eyebrow">Move smarter</p>
            <h2 id="cta-heading">Plan your next journey</h2>
            <p>
              Open the journey planner and compare the demonstration bus and
              train options for your route.
            </p>
            <Link className="btn btn-primary" to="/journey-planner">
              Start planning
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
