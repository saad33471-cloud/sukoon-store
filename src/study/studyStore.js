// The study's shared "channel" and the hook study screens use to read it.
// The provider that fills it lives in StudyProvider.jsx.
import { createContext, useContext } from 'react'

export const StudyContext = createContext(null)

export function useStudy() {
  const study = useContext(StudyContext)
  if (!study) throw new Error('useStudy must be used inside <StudyProvider>')
  return study
}
