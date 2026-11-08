// CSV export for analysis in Excel, SPSS, R or Python.
//   results.csv - one row per participant per task, with their profile, measures and ratings
//   events.csv  - every logged event, for detailed behaviour analysis
import { getTask } from './tasks.js'
import { errorCount, loadBand } from './metrics.js'
import { TLX_ITEMS, STAGE_STATEMENTS, rawTlx } from './questionnaires.js'

function cell(value) {
  if (value === null || value === undefined) return ''
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

function toCsv(rows) {
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0])
  return [headers.join(','), ...rows.map((row) => headers.map((h) => cell(row[h])).join(','))].join('\n')
}

function tlxColumns(prefix, tlx) {
  const columns = {}
  for (const item of TLX_ITEMS) columns[`${prefix}${item.id}`] = tlx?.[item.id] ?? null
  columns[`${prefix}raw`] = tlx ? rawTlx(tlx) : null
  return columns
}

function stageColumns(values) {
  const columns = {}
  for (const item of STAGE_STATEMENTS) columns[`block_stage_${item.id}_1to5`] = values?.[item.id] ?? null
  return columns
}

const flag = (value) => (value === null || value === undefined ? null : value ? 1 : 0)

// Share of attempted swipes that worked (empty when no swipes were attempted)
function gestureRate(r) {
  const attempts = (r.gesturesCompleted ?? 0) + (r.gesturesCancelled ?? 0)
  return attempts ? Math.round(((r.gesturesCompleted ?? 0) / attempts) * 100) / 100 : null
}

export function resultsCsv(sessions) {
  const rows = []
  for (const s of sessions) {
    const p = s.profile ?? {}
    for (const r of s.tasks) {
      const task = getTask(r.taskId)
      rows.push({
        participant_id: s.participantId,
        condition: r.condition,
        counterbalance_order: s.counterbalanceOrder,
        block_order: r.blockOrder,
        task_set: r.taskSet,
        task_type: r.taskType, // T1–T4: pairs the A and B versions for within-subjects comparison
        session_started: s.createdAt,
        age_band: p.ageBand,
        gender: p.gender,
        online_shopping: p.onlineShopping,
        computer_use: p.computerUse,
        smartphone_use: p.smartphoneUse,
        reading_glasses: p.readingGlasses,
        education: p.education,
        confidence_1to5: p.confidence,
        motivation_mean_1to5: p.motivationMean,
        task_id: r.taskId,
        task_order: r.order,
        outcome: r.outcome,
        success: r.success ? 1 : 0,
        duration_s: r.durationS,
        time_to_success_s: r.timeToSuccessS,
        expert_benchmark_s: task.expertSeconds,
        errors_total: errorCount(r),
        form_error_events: r.formErrorEvents,
        field_error_events: r.fieldErrorEvents,
        wrong_items_added: r.wrongItemsAdded,
        back_navigations: r.backNavigations,
        clicks: r.clicks,
        page_views: r.pageViews,
        searches: r.searches,
        searches_no_results: r.searchesWithNoResults,
        idle_periods_over_10s: r.idlePeriods,
        longest_idle_s: r.longestIdleS,
        rage_clicks: r.rageClicks,
        gestures_completed: r.gesturesCompleted ?? 0,
        gestures_cancelled: r.gesturesCancelled ?? 0,
        gesture_success_rate: gestureRate(r),
        swipe_backs: r.swipeBacks ?? 0,
        removes_by_swipe: r.removesBySwipe ?? 0,
        removes_by_button: r.removesByButton ?? 0,
        photo_changes_by_swipe: r.photoChangesBySwipe ?? 0,
        photo_changes_by_button: r.photoChangesByButton ?? 0,
        zooms_by_gesture: r.zoomsByGesture ?? 0,
        zooms_by_button: r.zoomsByButton ?? 0,
        gesture_hints_shown: r.gestureHintsShown ?? 0,
        // Norman's stages: gulf of execution and gulf of evaluation (empty for sessions recorded before)
        time_to_first_action_s: r.timeToFirstActionS,
        help_views: r.helpViews,
        success_to_finish_s: r.successToFinishS,
        page_views_after_success: r.pageViewsAfterSuccess,
        false_finish: flag(r.falseFinish),
        spoken_feedback_on: flag(r.spokenFeedbackOn),
        answer: r.answer,
        answer_correct: r.answerCorrect === null ? null : r.answerCorrect ? 1 : 0,
        paas_effort_1to9: r.paas,
        load_band: loadBand(r, task.expertSeconds),
        ...tlxColumns('task_tlx_', r.tlx),
        ...tlxColumns('block_tlx_', s.blockTlx?.[r.blockOrder - 1]), // workload for this store (part)
        ...stageColumns(s.blockStages?.[r.blockOrder - 1]), // Norman's-stages statements for this store
      })
    }
  }
  return toCsv(rows)
}

export function eventsCsv(sessions) {
  const rows = []
  for (const s of sessions) {
    const starts = {}
    const conditionOf = Object.fromEntries(s.tasks.map((r) => [r.taskId, r.condition]))
    for (const e of s.events) {
      if (e.type === 'task_start') starts[e.taskId] = e.t
      const { t, taskId, type, path, ...detail } = e
      rows.push({
        participant_id: s.participantId,
        condition: conditionOf[taskId] ?? '',
        task_id: taskId,
        ms_since_task_start: starts[taskId] !== undefined ? t - starts[taskId] : '',
        time: new Date(t).toISOString(),
        type,
        page: path,
        detail: Object.keys(detail).length ? JSON.stringify(detail) : '',
      })
    }
  }
  return toCsv(rows)
}

// Gives the researcher a file to save (on the researcher's own computer; nothing is uploaded)
export function downloadCsv(filename, text) {
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }) // BOM so Excel reads it correctly
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
