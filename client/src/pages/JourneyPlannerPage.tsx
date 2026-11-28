import { useState } from 'react'
import { DemoNotice } from '../components/DemoNotice'
import { EmptyState } from '../components/EmptyState'
import { JourneyCard } from '../components/JourneyCard'
import { PageHeader } from '../components/PageHeader'
import { SearchPanel } from '../components/SearchPanel'
import { journeySamples } from '../data/samples'
import type { JourneySearchValues } from '../types'

export function JourneyPlannerPage() {
  const [search, setSearch] = useState<JourneySearchValues | null>(null)

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          eyebrow="Journey Planner"
          title="Plan a journey"
          description="Set a starting point and destination, then review sample journey cards. The cards are not calculated from your search."
        />
        <SearchPanel
          submitLabel="Search Journey"
          showTime
          onSubmit={(values) => setSearch(values)}
        />
        <DemoNotice>
          Demonstration data only. Times, transfers, and fares on this page are
          samples for the layout. They are not live or verified.
        </DemoNotice>

        {search ? (
          <section aria-labelledby="sample-journeys">
            <div className="section-heading">
              <h2 id="sample-journeys">Demonstration journeys</h2>
              <p>
                {`These cards are the same samples every time. They were not calculated for ${search.from} to ${search.to}${search.date ? ` on ${search.date}` : ''}.`}
              </p>
            </div>
            <div className="stack">
              {journeySamples.map((journey) => (
                <JourneyCard key={journey.id} journey={journey} />
              ))}
            </div>
          </section>
        ) : (
          <EmptyState
            title="Demonstration journeys appear after search"
            description="Enter a starting location and destination, then choose Search Journey. You will see sample cards, not live routes."
          />
        )}
      </div>
    </div>
  )
}
