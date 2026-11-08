// The participant's path through a session, one screen at a time:
//   profile → for each task: instructions → (shop) → [answer] → effort rating [→ TLX]
//   → NASA-TLX for the store → Norman's-stages statements for the store → (break → next store) → thank you
// The researcher can always step out with the small link at the bottom; the session can be resumed.
import { Link, Navigate } from 'react-router-dom'
import { useStudy } from './studyStore.js'
import { getTask, currentTasks } from './tasks.js'
import ProfileForm from './screens/ProfileForm.jsx'
import { TaskIntro, TaskQuestion, PaasScale, NasaTlx, StageRatings } from './screens/TaskScreens.jsx'
import Button from '../components/Button.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

function Screen({ session, study }) {
  const { stage, taskIndex, taskPhase } = session
  const twoParts = session.blocks.length > 1
  const part = twoParts ? `Part ${session.blockIndex + 1} · ` : ''

  if (stage === 'profile') {
    return <ProfileForm onDone={(profile) => study.update({ profile, stage: 'tasks' })} />
  }
  if (stage === 'tasks') {
    if (taskPhase === 'intro') {
      return <TaskIntro tasks={currentTasks(session)} index={taskIndex} part={part} onStart={study.startTask} />
    }
    if (taskPhase === 'running') {
      const task = currentTasks(session)[taskIndex]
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
    const title = twoParts ? `Thinking about the shop in part ${session.blockIndex + 1}` : 'Thinking about all the tasks together'
    // key: a fresh, empty questionnaire for each part
    return <NasaTlx key={session.blockIndex} title={title} onDone={study.recordBlockTlx} />
  }
  if (stage === 'stages') {
    const title = twoParts ? `More about the shop in part ${session.blockIndex + 1}` : 'More about the shop'
    return <StageRatings key={session.blockIndex} title={title} onDone={study.recordBlockStages} />
  }
  if (stage === 'break') {
    return (
      <>
        <h1>Well done – part {session.blockIndex} is finished</h1>
        <p className="study-big">Please take a short break. Have some water if you like.</p>
        <p className="study-big">
          In part {session.blockIndex + 1} you will do similar tasks in a shop that <strong>looks different</strong>.
          Just do your best, the same as before.
        </p>
        <Button onClick={study.startNextBlock}>Start part {session.blockIndex + 1}</Button>
      </>
    )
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
