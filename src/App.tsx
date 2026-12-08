import { lazy, Suspense, useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Nav, Page } from './components/Layout'
import { Skeleton } from './components/ui'
import Story from './story/Story'

const Explore = lazy(() => import('./explore/Explore'))
const Country = lazy(() => import('./pages/Country'))
const Firm = lazy(() => import('./pages/Firm'))
const Methods = lazy(() => import('./pages/Methods'))
const Scenarios = lazy(() => import('./pages/Scenarios'))
const Present = lazy(() => import('./present/Present'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname !== '/' && !pathname.startsWith('/present')) window.scrollTo(0, 0)
  }, [pathname])
  return null
}

const Loading = () => (
  <div className="container" style={{ paddingTop: 96 }}>
    <Skeleton height={48} style={{ maxWidth: 480, marginBottom: 24 }} />
    <Skeleton height={360} />
  </div>
)

/** Present keeps the site nav but drops the footer: the page is a run of full-screen sections. */
const PresentPage = () => (
  <>
    <Nav />
    <main id="main">
      <Present />
    </main>
  </>
)

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Page><Story /></Page>} />
          <Route path="/explore" element={<Page><Explore /></Page>} />
          <Route path="/country/:iso3" element={<Page><Country /></Page>} />
          <Route path="/firm/:slug" element={<Page><Firm /></Page>} />
          <Route path="/methods" element={<Page><Methods /></Page>} />
          <Route path="/scenarios" element={<Page><Scenarios /></Page>} />
          <Route path="/present" element={<PresentPage />} />
          <Route path="/present/:slide" element={<PresentPage />} />
          <Route path="*" element={<Page><div className="narrow" style={{ padding: '20vh 0' }}><h1>Not found</h1></div></Page>} />
        </Routes>
      </Suspense>
    </HashRouter>
  )
}
