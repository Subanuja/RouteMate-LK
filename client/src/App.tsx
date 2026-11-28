import { LanguageProvider } from './i18n/LanguageProvider'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AlertsPage } from './pages/AlertsPage'
import { AssistantPage } from './pages/AssistantPage'
import { HomePage } from './pages/HomePage'
import { JourneyPlannerPage } from './pages/JourneyPlannerPage'
import { MapPage } from './pages/MapPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RoutesPage } from './pages/RoutesPage'
import { SchedulesPage } from './pages/SchedulesPage'
import { UniversitiesPage } from './pages/UniversitiesPage'

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="journey-planner" element={<JourneyPlannerPage />} />
          <Route path="schedules" element={<SchedulesPage />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="universities" element={<UniversitiesPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      </BrowserRouter>
    </LanguageProvider>
  )
}
