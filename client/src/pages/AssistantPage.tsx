import { AIChatInterface } from '../components/AIChatInterface'
import { DemoNotice } from '../components/DemoNotice'
import { PageHeader } from '../components/PageHeader'
import { demoDataLabel } from '../data/labels'
import { useI18n } from '../i18n/LanguageProvider'

export function AssistantPage() {
  const { t, tx } = useI18n()

  return (
    <div className="page">
      <div className="section-inner stack">
        <PageHeader
          tone="assistant"
          eyebrow={t('assistant.eyebrow')}
          title={t('assistant.title')}
          description={t('assistant.description')}
        />
        <DemoNotice>
          {tx(demoDataLabel)}. {t('assistant.notice')}
        </DemoNotice>
        <AIChatInterface />
      </div>
    </div>
  )
}
