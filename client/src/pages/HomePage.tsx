import { Bus, Calendar, Route, Sparkles, TrainFront } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SearchPanel } from '../components/SearchPanel'
import { TransportCard } from '../components/TransportCard'
import { TravelIllustration } from '../components/TravelIllustration'
import { usePageTitle } from '../hooks/usePageTitle'
import type { JourneySearchValues } from '../types'

const features = [
  {
    title: 'Smart Route Planning',
    text: 'Find transport options between your locations.',
    icon: <Route size={22} aria-hidden="true" />,
  },
  {
    title: 'Easy Schedule Access',
    text: 'View available bus and train schedule information.',
    icon: <Calendar size={22} aria-hidden="true" />,
  },
  {
    title: 'AI Travel Assistance',
    text: 'Get help understanding your journey options.',
    icon: <Sparkles size={22} aria-hidden="true" />,
  },
]

const steps = [
  'Enter your starting location.',
  'Choose your destination.',
  'Explore available journey options.',
]

export function HomePage() {
  usePageTitle('RouteMate LK')
  const [preview, setPreview] = useState<JourneySearchValues | null>(null)

  return (
    <>
      <section className="hero">
        <div className="section-inner hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Plan Smarter. Travel Easier.</p>
            <h1>Your Journey, Made Simpler.</h1>
            <p className="lead">
              Discover smarter bus and train journeys across Sri Lanka. Find
              routes, explore schedules and plan your travel with confidence.
            </p>
          </div>
          <TravelIllustration />
        </div>
        <div className="section-inner">
          <SearchPanel
            submitLabel="Find Journey"
            onSubmit={(values) => setPreview(values)}
          />
          {preview ? (
            <div className="result-note" role="status">
              <p>
                Journey search is not connected yet, so RouteMate cannot look
                up trips from {preview.from} to {preview.to}. Open the journey
                planner to see demonstration cards.
              </p>
              <Link className="btn btn-secondary" to="/journey-planner">
                Go to Journey Planner
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <section className="section section-white" aria-labelledby="why-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="why-heading">Why RouteMate LK</h2>
            <p>A calmer way to plan public transport before you travel.</p>
          </div>
          <div className="card-grid three">
            {features.map((feature) => (
              <article key={feature.title} className="feature-card">
                <div className="card-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="how-heading">
        <div className="section-inner">
          <div className="section-heading">
            <h2 id="how-heading">How it works</h2>
            <p>Three steps from the first idea to a journey you can review.</p>
          </div>
          <ol className="steps">
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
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
    </>
  )
}
