// Decides which design the store shows:
// - during a study task: the condition of the current block (set by the study)
// - otherwise: the preview choice from the researcher menu (default: low-load)
// It marks <html data-design="…"> so the conventional styles (conventional.css) apply,
// except on the study's own screens, which always look the same.
//
// "visitKey" changes at the start of every study task (and on every fresh page load outside the
// study), so pop-ups appear again for each task, the way they would on a first visit.
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { DesignContext, readPreviewDesign } from './designStore.js'
import { useStudy } from '../study/studyStore.js'

const pageLoadKey = `load-${Date.now()}`

export function DesignProvider({ children }) {
  const { session, activeTask } = useStudy()
  const { pathname } = useLocation()
  const [dismissed, setDismissed] = useState({}) // { popupName: visitKey when it was closed }

  const blockCondition = session?.blocks?.[session.blockIndex]?.condition
  const design = activeTask && blockCondition ? blockCondition : readPreviewDesign()
  const visitKey = activeTask ? `task-${activeTask.startedAt}` : pageLoadKey
  const onStudyScreen = pathname.startsWith('/study')

  useEffect(() => {
    document.documentElement.dataset.design = onStudyScreen ? 'low-load' : design
  }, [design, onStudyScreen])

  const value = {
    design,
    visitKey,
    isDismissed: (name) => dismissed[name] === visitKey,
    dismiss: (name) => setDismissed((d) => ({ ...d, [name]: visitKey })),
  }

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>
}
