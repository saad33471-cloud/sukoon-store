// The bar at the bottom of the store while a task is running: the task in one line, and three buttons.
// data-study-ui marks it so its clicks are logged separately and NOT counted as shopping clicks.
// No timer is shown: visible time pressure would itself add load.
import { useEffect, useState } from 'react'
import { useStudy } from './studyStore.js'
import { TASKS_PER_BLOCK, getTask } from './tasks.js'
import { TaskCard } from './screens/TaskScreens.jsx'
import Button from '../components/Button.jsx'

export default function StudyTaskBar() {
  const { session, activeTask, endTask } = useStudy()
  const [showTask, setShowTask] = useState(false)
  const [confirmStop, setConfirmStop] = useState(false)

  // Leave room at the bottom of the page so the bar never covers content
  useEffect(() => {
    if (!activeTask) return undefined
    document.body.classList.add('has-study-bar')
    return () => document.body.classList.remove('has-study-bar')
  }, [activeTask])

  if (!activeTask) return null
  const task = getTask(activeTask.taskId)
  const number = Number(task.type.slice(1))
  const part = session.blocks.length > 1 ? `Part ${session.blockIndex + 1} · ` : ''

  return (
    <div data-study-ui className="study-bar" role="region" aria-label="Study task">
      <div className="container study-bar__row">
        <p className="study-bar__task">
          <strong>{part}Task {number} of {TASKS_PER_BLOCK}:</strong> {task.short}
        </p>
        {confirmStop ? (
          <div className="study-bar__buttons">
            <span>Stop this task and move on?</span>
            <Button variant="secondary" onClick={() => setConfirmStop(false)}>No, keep going</Button>
            <Button variant="secondary" onClick={() => endTask('gave_up')}>Yes, stop</Button>
          </div>
        ) : (
          <div className="study-bar__buttons">
            <Button variant="secondary" onClick={() => setShowTask(true)}>Show the task again</Button>
            <Button variant="secondary" onClick={() => setConfirmStop(true)}>Stop this task</Button>
            <Button onClick={() => endTask('finished')}>I have finished</Button>
          </div>
        )}
      </div>

      {showTask && (
        <div className="study-dialog" role="dialog" aria-modal="true" aria-labelledby="study-dialog-title">
          <div className="study-dialog__box">
            <h2 id="study-dialog-title">Task {number}: {task.title}</h2>
            <TaskCard task={task} />
            <Button onClick={() => setShowTask(false)}>Back to the shop</Button>
          </div>
        </div>
      )}
    </div>
  )
}
