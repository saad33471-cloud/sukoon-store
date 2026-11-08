// Runs a study session: which step the participant is on, the active task, and the event log.
//
// While a task is running it records (paper: performance + behavioural measures):
//   page_view       every page visited (address only)
//   click           a real mouse click: what was clicked (element type and visible label) and where
//   activate        a click the browser generated (Enter key, label forwarding): not counted as a click
//   back_forward    the browser Back/Forward buttons
//   basket_add/remove  basket changes
//   idle            a pause of more than 10 seconds with no mouse/keyboard activity (hesitation)
//   search, form_errors, field_error, order_placed  (reported by the store pages via track())
//   success_reached the moment the task's goal is first met (time-to-success)
// It never records what is typed into fields.
//
// A task ends when the participant presses "I have finished" or "Stop", or after the time limit
// (paper: performance measures break down if a user is stuck, so a stuck task counts as a failure).
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { StudyContext } from './studyStore.js'
import { setTrackHandler } from './track.js'
import { getTask, currentTasks, isSavedAddress } from './tasks.js'
import { computeTaskMetrics, round1 } from './metrics.js'
import * as storage from './studyStorage.js'
import { useBasket } from '../state/basketStore.js'
import { useCheckout } from '../state/checkoutStore.js'
import { allOrders, saveOrder, forgetEnteredAddresses } from '../state/ordersStore.js'
import { setSpokenFeedback, isSpokenFeedbackOn } from '../hooks/useSpokenFeedback.js'

const IDLE_MS = 10000

// "button: Add to basket" - enough to see what was clicked, nothing personal
function describe(element) {
  if (!element || !element.tagName) return 'unknown'
  const tag = element.tagName.toLowerCase()
  const label =
    element.getAttribute('aria-label') ||
    (tag === 'input' || tag === 'select' ? element.id || element.name : element.textContent) ||
    ''
  return `${tag}: ${label.replace(/\s+/g, ' ').trim().slice(0, 60)}`
}

function readActiveSession() {
  const id = storage.getActiveId()
  return id ? storage.loadSession(id) : null
}

export function StudyProvider({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const basket = useBasket()
  const checkout = useCheckout()

  const [session, setSession] = useState(readActiveSession)
  const [storageOk, setStorageOk] = useState(true)
  const activeTask = session?.activeTask ?? null
  const activeTaskId = activeTask?.taskId ?? null

  // Save the session after every change, so a refresh never loses data
  useEffect(() => {
    // Reports whether the browser's storage accepted the save (an external system)
    // eslint-disable-next-line react/set-state-in-effect
    if (session) setStorageOk(storage.saveSession(session))
  }, [session])

  // ---------- Event logging ----------
  const log = useCallback((type, data = {}) => {
    setSession((s) => {
      if (!s?.activeTask) return s
      const event = {
        t: Date.now(),
        taskId: s.activeTask.taskId,
        type,
        path: window.location.pathname + window.location.search,
        ...data,
      }
      return { ...s, events: [...s.events, event] }
    })
  }, [])

  useEffect(() => {
    setTrackHandler(log)
    return () => setTrackHandler(null)
  }, [log])

  // Clicks, Back/Forward and pauses: only while a task is running
  useEffect(() => {
    if (!activeTaskId) return undefined
    let lastActivity = Date.now()

    const onActivity = (event) => {
      const now = Date.now()
      if (now - lastActivity > IDLE_MS) log('idle', { ms: now - lastActivity, endedBy: event.type })
      lastActivity = now
    }
    // When a label is clicked, the browser sends a second click to the box it belongs to
    let lastLabelClick = { control: null, time: 0 }

    const onClick = (event) => {
      onActivity(event)
      const element = event.target.closest?.('a, button, input, select, textarea, label, [role="button"]') ?? event.target
      const studyUi = Boolean(event.target.closest?.('[data-study-ui]'))
      const now = Date.now()
      // Clicks the browser generates itself are logged as 'activate' and NOT counted as clicks:
      // - the forwarded click a box gets right after its label was clicked
      // - pressing Enter or Space on a button (event.detail is 0: no mouse involved)
      const forwardedFromLabel = element === lastLabelClick.control && now - lastLabelClick.time < 100
      if (element.tagName === 'LABEL') lastLabelClick = { control: element.control, time: now }
      const type = studyUi ? 'study_ui_click' : forwardedFromLabel || event.detail === 0 ? 'activate' : 'click'
      log(type, {
        target: describe(element),
        x: Math.round(event.clientX),
        y: Math.round(event.clientY),
      })
    }
    const onBackForward = () => log('back_forward')

    const activityEvents = ['mousemove', 'keydown', 'wheel', 'touchstart']
    activityEvents.forEach((name) => window.addEventListener(name, onActivity, { passive: true }))
    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', onBackForward)
    return () => {
      activityEvents.forEach((name) => window.removeEventListener(name, onActivity))
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onBackForward)
    }
  }, [activeTaskId, log])

  // Page views
  const page = location.pathname + location.search
  const onStudyScreen = location.pathname.startsWith('/study')
  useEffect(() => {
    // Logging a page change is exactly "reacting to an outside change" (the address bar)
    // eslint-disable-next-line react/set-state-in-effect
    if (activeTaskId && !onStudyScreen) log('page_view')
  }, [page, activeTaskId, onStudyScreen, log])

  // Basket changes (compared with the previous basket)
  const previousItems = useRef(basket.items)
  useEffect(() => {
    const before = previousItems.current
    previousItems.current = basket.items
    if (!activeTaskId) return
    const ids = new Set([...Object.keys(before), ...Object.keys(basket.items)])
    for (const productId of ids) {
      const from = before[productId] ?? 0
      const to = basket.items[productId] ?? 0
      if (to > from) log('basket_add', { productId, from, to })
      if (to < from) log('basket_remove', { productId, from, to })
    }
  }, [basket.items, activeTaskId, log])

  // ---------- Success check: record the first moment the task goal is met ----------
  const eventCount = session?.events.length ?? 0
  useEffect(() => {
    if (!activeTask || activeTask.firstSuccessAt) return
    const task = getTask(activeTask.taskId)
    if (!task.check) return
    const ordersSince = allOrders().filter((o) => (o.placedAt ?? 0) >= activeTask.startedAt)
    if (task.check({ items: basket.items, ordersSince })) {
      // Orders live in browser storage, outside React, so this check has to run as an effect
      // eslint-disable-next-line react/set-state-in-effect
      setSession((s) => ({ ...s, activeTask: { ...s.activeTask, firstSuccessAt: Date.now() } }))
      log('success_reached')
    }
  }, [activeTask, basket.items, eventCount, log])

  // ---------- Session steps ----------
  function update(changes) {
    setSession((s) => ({ ...s, ...changes }))
  }

  // blocks: one part per store, e.g. [{ condition: 'low-load', taskSet: 'A' }, { condition: 'conventional', taskSet: 'B' }]
  // counterbalanceOrder: 1–4 for within-subjects sessions (see COUNTERBALANCE_ORDERS), null otherwise
  function createSession({ participantId, blocks, counterbalanceOrder, timeoutMinutes, tlxPerTask }) {
    const created = {
      id: `${participantId}-${Date.now()}`,
      participantId,
      blocks,
      counterbalanceOrder,
      timeoutMinutes,
      tlxPerTask,
      createdAt: new Date().toISOString(),
      // profile -> [ tasks -> tlx -> stages -> break ] for each block -> done
      stage: 'profile',
      blockIndex: 0,
      taskIndex: 0, // within the current block
      taskPhase: 'intro', // intro -> running -> (question) -> paas -> (task-tlx)
      profile: null,
      tasks: [],
      blockTlx: [], // NASA-TLX for each block (each store)
      blockStages: [], // Norman's-stages statements for each block (each store)
      events: [],
      activeTask: null,
    }
    storage.setActiveId(created.id)
    setSpokenFeedback(false) // every participant starts with the same settings
    setSession(created)
    navigate('/study/run')
  }

  function resumeSession(id) {
    storage.setActiveId(id)
    setSession(storage.loadSession(id))
    navigate('/study/run')
  }

  function leaveSession() {
    forgetEnteredAddresses(isSavedAddress)
    storage.setActiveId(null)
    setSpokenFeedback(false)
    setSession(null)
    basket.replace({})
    checkout.resetAll()
    navigate('/study')
  }

  function startTask() {
    const task = currentTasks(session)[session.taskIndex]
    const now = Date.now()
    // Identical starting point for every participant
    previousItems.current = task.basket // so the setup itself is not logged as basket changes
    basket.replace(task.basket)
    checkout.resetAll()
    if (task.seedOrder) saveOrder(task.seedOrder(new Date(now)))
    setSession((s) => ({
      ...s,
      taskPhase: 'running',
      activeTask: { taskId: task.id, startedAt: now, firstSuccessAt: null },
      events: [...s.events, { t: now, taskId: task.id, type: 'task_start', path: task.startPath }],
    }))
    navigate(task.startPath)
  }

  // outcome: 'finished' (participant says done) | 'gave_up' | 'timeout'
  function endTask(outcome) {
    // The participant's own address (checkout task) must not stay on the tablet
    forgetEnteredAddresses(isSavedAddress)
    checkout.resetAll()
    setSession((s) => {
      const current = s.activeTask
      if (!current) return s
      const task = getTask(current.taskId)
      // A timed-out task ends AT the time limit. The timer can fire late (a sleeping tablet or a background
      // tab pauses it), and the time spent away must not count as task time; nor do actions after the limit.
      const limitAt = current.startedAt + (s.timeoutMinutes ?? 5) * 60000
      const endedAt = outcome === 'timeout' ? Math.min(Date.now(), limitAt) : Date.now()
      const taskEnd = { t: endedAt, taskId: task.id, type: 'task_end', outcome, path: window.location.pathname }
      const events = [...s.events, taskEnd]
      const metrics = computeTaskMetrics(
        events.filter((e) => e.taskId === task.id && e.t <= endedAt),
        task,
      )
      const goalMet = Boolean(current.firstSuccessAt) && current.firstSuccessAt <= endedAt
      const block = s.blocks[s.blockIndex]
      const result = {
        taskId: task.id,
        taskType: task.type,
        taskSet: block.taskSet,
        condition: block.condition,
        blockOrder: s.blockIndex + 1,
        order: s.taskIndex + 1,
        outcome,
        startedAt: current.startedAt,
        endedAt,
        durationS: round1((endedAt - current.startedAt) / 1000),
        timeToSuccessS: goalMet ? round1((current.firstSuccessAt - current.startedAt) / 1000) : null,
        // Information tasks are scored from the answer; others from the goal check
        success: task.question ? false : outcome === 'finished' && goalMet,
        ...metrics,
        spokenFeedbackOn: isSpokenFeedbackOn(),
        answer: null,
        answerCorrect: null,
        paas: null,
        tlx: null,
      }
      return {
        ...s,
        events,
        activeTask: null,
        tasks: [...s.tasks, result],
        taskPhase: task.question && outcome === 'finished' ? 'question' : 'paas',
      }
    })
    navigate('/study/run')
  }

  // Keep the latest endTask for the timer below
  const endTaskRef = useRef(endTask)
  useEffect(() => {
    endTaskRef.current = endTask
  })

  // Time limit
  const timeoutMs = (session?.timeoutMinutes ?? 5) * 60000
  const startedAt = activeTask?.startedAt
  useEffect(() => {
    if (!startedAt) return undefined
    const timer = setInterval(() => {
      if (Date.now() - startedAt > timeoutMs) endTaskRef.current('timeout')
    }, 1000)
    return () => clearInterval(timer)
  }, [startedAt, timeoutMs])

  function updateLastTask(changes) {
    setSession((s) => {
      const tasks = [...s.tasks]
      tasks[tasks.length - 1] = { ...tasks[tasks.length - 1], ...changes }
      return { ...s, tasks }
    })
  }

  function recordAnswer(answer, correct) {
    updateLastTask({ answer, answerCorrect: answer === correct, success: answer === correct })
    update({ taskPhase: 'paas' })
  }

  // After a block: a break before the next store, or the end of the session
  function afterBlock(s) {
    return s.blockIndex + 1 < s.blocks.length
      ? { ...s, stage: 'break', blockIndex: s.blockIndex + 1, taskIndex: 0, taskPhase: 'intro' }
      : { ...s, stage: 'done' }
  }

  function nextTaskOrStage() {
    setSession((s) => {
      if (s.taskIndex + 1 < currentTasks(s).length) return { ...s, taskIndex: s.taskIndex + 1, taskPhase: 'intro' }
      return { ...s, stage: s.tlxPerTask ? 'stages' : 'tlx' }
    })
  }

  // NASA-TLX for the block just finished (one per store), then the Norman's-stages statements
  function recordBlockTlx(values) {
    setSession((s) => {
      const blockTlx = [...s.blockTlx]
      blockTlx[s.blockIndex] = values
      return { ...s, blockTlx, stage: 'stages' }
    })
  }

  function recordBlockStages(values) {
    setSession((s) => {
      const blockStages = [...(s.blockStages ?? [])] // sessions started before this question have none
      blockStages[s.blockIndex] = values
      return afterBlock({ ...s, blockStages })
    })
  }

  function startNextBlock() {
    update({ stage: 'tasks' })
  }

  function recordPaas(value) {
    updateLastTask({ paas: value })
    if (session.tlxPerTask) update({ taskPhase: 'task-tlx' })
    else nextTaskOrStage()
  }

  function recordTaskTlx(values) {
    updateLastTask({ tlx: values })
    nextTaskOrStage()
  }

  const value = {
    session,
    activeTask,
    storageOk,
    createSession,
    resumeSession,
    leaveSession,
    update,
    startTask,
    endTask,
    recordAnswer,
    recordPaas,
    recordTaskTlx,
    recordBlockTlx,
    recordBlockStages,
    startNextBlock,
  }

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>
}
