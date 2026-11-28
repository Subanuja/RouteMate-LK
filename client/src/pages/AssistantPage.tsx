import { AIChatInterface } from '../components/AIChatInterface'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'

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
          Chat preview only. The assistant is not connected, and replies are
          not travel advice. The Gemini connection is planned for a later
          phase.
        </DemoNotice>
        <AIChatInterface />
      </div>
    </div>
  )
}
