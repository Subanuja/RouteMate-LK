import { AIChatInterface } from '../components/AIChatInterface'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { demoDataLabel } from '../data/labels'

export function AssistantPage() {
  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="assistant"
          eyebrow="Your Smart Travel Companion."
          title="Meet Your AI Travel Assistant"
          description="Ask questions, explore routes and get help planning your journey across Sri Lanka."
        />
        <DemoNotice>
          {demoDataLabel}. RouteMate AI can explain journeys, but the times come
          from the demonstration dataset. They are not live or officially verified.
        </DemoNotice>
        <AIChatInterface />
      </div>
    </div>
  )
}
