// Researcher dashboard (/study): start a session, see all sessions, export CSV, delete data.
// Not linked from the store. Open it yourself before handing the computer to the participant.
import { useState } from 'react'
import { useStudy } from './studyStore.js'
import { TASKS } from './tasks.js'
import { loadAllSessions, deleteAllSessions } from './studyStorage.js'
import { resultsCsv, eventsCsv, downloadCsv } from './csv.js'
import { TextField, SelectField } from '../components/FormFields.jsx'
import Button from '../components/Button.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

const STAGE_NAMES = {
  profile: 'Questions about them',
  'digit-span': 'Digit span test',
  tasks: 'Doing tasks',
  tlx: 'Final questionnaire',
  done: 'Finished',
}

export default function StudyDashboard() {
  usePageTitle('Study – researcher')
  const study = useStudy()
  const [sessions, setSessions] = useState(loadAllSessions)
  const [participantId, setParticipantId] = useState('')
  const [condition, setCondition] = useState('low-load')
  const [timeoutMinutes, setTimeoutMinutes] = useState('5')
  const [tlxPerTask, setTlxPerTask] = useState(false)
  const [error, setError] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const id = participantId.trim().toUpperCase()
  const duplicate = sessions.some((s) => s.participantId === id)

  function start(event) {
    event.preventDefault()
    if (!/^P\d{2,3}$/.test(id)) {
      setError('Use an anonymous code like P01 or P012 – never a name.')
      return
    }
    study.createSession({ participantId: id, condition, timeoutMinutes: Number(timeoutMinutes), tlxPerTask })
  }

  function exportAll() {
    const all = loadAllSessions()
    const today = new Date().toISOString().slice(0, 10)
    downloadCsv(`sukoon-results-${today}.csv`, resultsCsv(all))
    downloadCsv(`sukoon-events-${today}.csv`, eventsCsv(all))
  }

  function deleteAll() {
    deleteAllSessions()
    study.leaveSession()
    setSessions([])
    setConfirmDelete(false)
  }

  return (
    <main className="container study-page" id="main">
      <h1>Study – researcher menu</h1>
      <p>
        Data stays in this browser only. <strong>Download the CSV files after every session</strong> – clearing
        the browser&apos;s data deletes everything.
      </p>
      {!study.storageOk && (
        <p className="error-summary" role="alert">
          ⚠ The browser could not save the latest study data (storage may be full). Download the CSV files now.
        </p>
      )}

      {study.session && (
        <section className="review-box">
          <h2>Session in progress: {study.session.participantId}</h2>
          <p>Now at: {STAGE_NAMES[study.session.stage]}{study.session.stage === 'tasks' && ` (task ${study.session.taskIndex + 1} of ${TASKS.length})`}</p>
          <div className="checkout-actions__buttons">
            <Button onClick={() => study.resumeSession(study.session.id)}>Continue this session</Button>
            <Button variant="secondary" onClick={study.leaveSession}>Close this session</Button>
          </div>
        </section>
      )}

      {!study.session && (
        <form className="form-panel" onSubmit={start}>
          <h2>Start a new session</h2>
          <TextField
            id="participant-id"
            label="Participant code"
            hint="Anonymous, e.g. P01. Keep the list linking codes to people separately and securely."
            width="medium"
            value={participantId}
            onChange={(v) => { setParticipantId(v); setError(null) }}
            error={error ?? (duplicate ? `There is already a session for ${id}. Use a new code unless this is a planned repeat.` : null)}
          />
          <SelectField
            id="condition"
            label="Condition"
            value={condition}
            onChange={setCondition}
            options={[
              { value: 'low-load', label: 'Low-load design (this store)' },
              { value: 'conventional', label: 'Conventional design (needs Phase 6)' },
            ]}
          />
          <SelectField
            id="timeout"
            label="Time limit per task"
            hint="A task still not done after this counts as a failure (the paper's 'stuck' caveat)."
            value={timeoutMinutes}
            onChange={setTimeoutMinutes}
            options={['3', '5', '8', '10'].map((m) => ({ value: m, label: `${m} minutes` }))}
          />
          <label className="study-checkbox">
            <input type="checkbox" checked={tlxPerTask} onChange={(e) => setTlxPerTask(e.target.checked)} />
            Ask the full NASA-TLX after every task (longer). Otherwise: a quick effort rating after each task and NASA-TLX once at the end.
          </label>
          <div className="checkout-actions__buttons">
            <Button type="submit" className="checkout-actions__continue">Start session and hand over</Button>
          </div>
        </form>
      )}

      <section className="section">
        <h2>Sessions ({sessions.length})</h2>
        {sessions.length === 0 ? (
          <p>No sessions yet.</p>
        ) : (
          <table className="study-table">
            <thead>
              <tr><th>Participant</th><th>Started</th><th>Condition</th><th>Stage</th><th>Tasks done</th><th>Successful</th></tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id}>
                  <td>{s.participantId}</td>
                  <td>{new Date(s.createdAt).toLocaleString('en-GB')}</td>
                  <td>{s.condition}</td>
                  <td>{STAGE_NAMES[s.stage]}</td>
                  <td>{s.tasks.length} of {TASKS.length}</td>
                  <td>{s.tasks.filter((t) => t.success).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <div className="checkout-actions__buttons">
          <Button variant="secondary" onClick={exportAll} disabled={sessions.length === 0}>
            Download results and events (2 CSV files)
          </Button>
          {confirmDelete ? (
            <span className="study-confirm">
              Delete ALL study data in this browser? This cannot be undone.{' '}
              <Button variant="secondary" onClick={() => setConfirmDelete(false)}>No</Button>{' '}
              <Button variant="secondary" onClick={deleteAll}>Yes, delete everything</Button>
            </span>
          ) : (
            <Button variant="quiet" onClick={() => setConfirmDelete(true)} disabled={sessions.length === 0}>Delete all study data</Button>
          )}
        </div>
      </section>
    </main>
  )
}
