import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Landing } from '@/session/landing'
import { AppLayout } from '@/components/layout/layouts'
import { RequireRole } from '@/session/guard'
import { SessionProvider, endSessionOn401 } from '@/session/session'
import ComingSoon from '@/pages/coming-soon'
import LoginPa from '@/pages/login-pa'
import LoginPolitician from '@/pages/login-politician'
import { NAV } from '@/components/layout/nav'
import NewRequestPage from '@/pages/pa/new-request'
import ApprovedPage from '@/pages/pa/approved'
import ListsPage from '@/pages/pa/lists'
import SearchPage from '@/pages/pa/search'
import HistoryPage from '@/pages/history'
import PriorityPage from '@/pages/priority'
import AuditPage from '@/pages/politician/audit'
import QueuePage from '@/pages/politician/queue'
import SettingsPage from '@/pages/politician/settings'

/** Screens built so far. Everything else in the navigation shows a placeholder until its ticket is done. */
const SCREENS: Record<string, React.ReactElement> = {
  '/queue': <QueuePage />,
  '/audit': <AuditPage />,
  '/settings': <SettingsPage />,
  '/lists': <ListsPage manage />,
  '/priority': <PriorityPage manage />,
  '/history': <HistoryPage canCancel />,
  '/pa/approved': <ApprovedPage />,
  '/pa/lists': <ListsPage />,
  '/pa/new': <NewRequestPage />,
  '/pa/search': <SearchPage />,
  '/pa/priority': <PriorityPage confirmDates />,
  '/pa/history': <HistoryPage />,
  // The politician uses the same screens as the PA, at the top level.
  '/new': <NewRequestPage />,
  '/search': <SearchPage />,
  '/approved': <ApprovedPage />,
}

export const createQueryClient = () => {
  // A 401 from any call means the session is gone, so every failure passes through endSessionOn401.
  const qc: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError: (error) => endSessionOn401(qc, error) }),
    mutationCache: new MutationCache({ onError: (error) => endSessionOn401(qc, error) }),
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  })
  return qc
}

const appQueryClient = createQueryClient()

export default function App({ queryClient = appQueryClient }: { queryClient?: QueryClient }) {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPa />} />
            <Route path="/login/politician" element={<LoginPolitician />} />
            <Route path="/pa" element={<RequireRole role="pa"><AppLayout role="pa" /></RequireRole>}>
              {NAV.pa.map((n) => (
                <Route key={n.to} path={n.to.replace('/pa/', '')} element={SCREENS[n.to] ?? <ComingSoon name={n.label} />} />
              ))}
            </Route>
            <Route element={<RequireRole role="politician"><AppLayout role="politician" /></RequireRole>}>
              {NAV.politician.map((n) => (
                <Route key={n.to} path={n.to} element={SCREENS[n.to] ?? <ComingSoon name={n.label} />} />
              ))}
            </Route>
            <Route path="*" element={<Landing />} />
          </Routes>
        </BrowserRouter>
      </SessionProvider>
    </QueryClientProvider>
  )
}
