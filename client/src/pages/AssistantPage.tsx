import { AIChatInterface } from '../components/AIChatInterface'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { demoDataLabel } from '../data/labels'

export function AssistantPage() {
  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          eyebrow="AI Assistant"
          title="Ask RouteMate AI"
          description="Your intelligent assistant for planning public transport journeys in Sri Lanka."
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
