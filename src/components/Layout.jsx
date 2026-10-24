// The frame around every shop page: header, page content, footer.
import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import StudyTaskBar from '../study/StudyTaskBar.jsx'
import GestureHint from '../gestures/GestureHint.jsx'
import { useGestures } from '../gestures/gestureStore.js'
import ConventionalHeader from '../design/ConventionalHeader.jsx'
import ConventionalExtras from '../design/ConventionalExtras.jsx'
import { useFeature } from '../design/designStore.js'
import { useBasket } from '../state/basketStore.js'
import { useScrollToTop } from '../hooks/useScrollToTop.js'

export default function Layout() {
  const { count } = useBasket()
  const conventionalNav = useFeature('iconNav')
  const { canGoBack } = useGestures()
  useScrollToTop()

  return (
    <>
      {conventionalNav ? <ConventionalHeader basketCount={count} /> : <Header basketCount={count} />}

      <main className="container" id="main">
        <GestureHint id="back" when={canGoBack} />
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>Sukoon Store · Cash on Delivery across Pakistan</p>
        </div>
      </footer>
      <ConventionalExtras />
      <StudyTaskBar />
    </>
  )
}
