// The participant's path through a session, one screen at a time:
//   profile → digit span → for each task: instructions → (shop) → [answer] → effort rating [→ TLX]
//   → NASA-TLX for the whole session → thank you
// The researcher can always step out with the small link at the bottom; the session can be resumed.
import { Link, Navigate } from 'react-router-dom'
import { useStudy } from './studyStore.js'
import { TASKS, getTask } from './tasks.js'
import ProfileForm from './screens/ProfileForm.jsx'
import DigitSpan from './screens/DigitSpan.jsx'
import { TaskIntro, TaskQuestion, PaasScale, NasaTlx } from './screens/TaskScreens.jsx'
import Button from '../components/Button.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

function Screen({ session, study }) {
  const { stage, taskIndex, taskPhase } = session

  if (stage === 'profile') {
    return <ProfileForm onDone={(profile) => study.update({ profile, stage: 'digit-span' })} />
  }
  if (stage === 'digit-span') {
    return <DigitSpan onDone={(digitSpan) => study.update({ digitSpan, stage: 'tasks' })} />
  }
  if (stage === 'tasks') {
    if (taskPhase === 'intro') return <TaskIntro index={taskIndex} onStart={study.startTask} />
    if (taskPhase === 'running') {
      const task = TASKS[taskIndex]
      return (
        <>
          <h1>Task {taskIndex + 1} is still running</h1>
          <Button to={task.startPath}>Go back to the shop</Button>
        </>
      )
    }
    if (taskPhase === 'question') {
      const last = session.tasks[session.tasks.length - 1]
      const question = getTask(last.taskId).question(new Date(last.startedAt))
      return <TaskQuestion question={question} onAnswer={(answer) => study.recordAnswer(answer, question.correct)} />
    }
    if (taskPhase === 'paas') return <PaasScale onDone={study.recordPaas} />
    if (taskPhase === 'task-tlx') return <NasaTlx title="About the task you just did" onDone={study.recordTaskTlx} />
  }
  if (stage === 'tlx') {
    return <NasaTlx title="Thinking about all the tasks together" onDone={(tlx) => study.update({ tlx, stage: 'done' })} />
  }
  return (
    <>
      <h1>Thank you very much</h1>
      <p className="study-big">You have finished. Your help will make online shopping easier for many people.</p>
      <p>Please let the researcher know you are done.</p>
    </>
  )
}

export default function StudyRun() {
  usePageTitle('Study')
  const study = useStudy()
  if (!study.session) return <Navigate to="/study" replace />

  return (
    <main className="container study-page" id="main">
      <Screen session={study.session} study={study} />
      <p className="study-researcher-link">
        <Link to="/study">Researcher menu</Link> · Participant {study.session.participantId}
      </p>
    </main>
  )
}
