// Questionnaire content, kept apart from the screens so it can be cited and checked in one place.

// Participant profile (paper: user model = prior knowledge + motivation, measured BEFORE the tasks).
// Anonymous: an age band, never a date of birth or name.
export const PROFILE_QUESTIONS = [
  {
    id: 'ageBand',
    question: 'How old are you?',
    options: ['60–64', '65–69', '70–74', '75–79', '80 or older'],
  },
  {
    id: 'gender',
    question: 'Are you…',
    options: ['A woman', 'A man', 'Prefer not to say'],
  },
  {
    id: 'onlineShopping',
    question: 'How often have you bought things on the internet?',
    options: ['Never', 'Once or twice', 'A few times a year', 'About once a month', 'Every week'],
  },
  {
    id: 'computerUse',
    question: 'How often do you use a computer or laptop?',
    options: ['Never', 'Less than once a week', 'Every week', 'Every day'],
  },
  {
    id: 'smartphoneUse',
    question: 'How often do you use a smartphone?',
    options: ['I do not have one', 'Less than once a week', 'Every week', 'Every day'],
  },
  {
    id: 'readingGlasses',
    question: 'Do you usually wear glasses for reading?',
    options: ['Yes', 'No'],
  },
  {
    id: 'education',
    question: 'What is the highest level of education you finished?',
    options: ['No formal schooling', 'Primary or middle school', 'Matric or Intermediate', "Bachelor's degree", "Master's degree or higher"],
  },
]

export const AGREE_SCALE = ['Strongly disagree', 'Disagree', 'Not sure', 'Agree', 'Strongly agree']

// Prior knowledge (confidence) and motivation, 1–5. The motivation items are the researcher's own
// short adaptation of the motivation idea in the paper (it cites the MSLQ); report them as such.
export const CONFIDENCE_STATEMENT = { id: 'confidence', statement: 'I feel confident using shopping websites.' }
export const MOTIVATION_STATEMENTS = [
  { id: 'motivation1', statement: 'I would like to buy my groceries on the internet.' },
  { id: 'motivation2', statement: 'Shopping on the internet would make my life easier.' },
  { id: 'motivation3', statement: 'I want to learn how to use online shops.' },
]

// Paas single-item mental effort scale (Paas, 1992; cited in the paper via Paas & Van Merriënboer, 1994), 1–9, after each task.
export const PAAS_LABELS = [
  'Very, very low mental effort',
  'Very low mental effort',
  'Low mental effort',
  'Rather low mental effort',
  'Neither low nor high mental effort',
  'Rather high mental effort',
  'High mental effort',
  'Very high mental effort',
  'Very, very high mental effort',
]

// NASA-TLX (Hart & Staveland, 1988), "raw" version: six scales, 0–100 in steps of 5, no weighting.
// Questions are lightly reworded into plain English for older participants, and made device-neutral
// (tablet or laptop); anchors are unchanged.
export const TLX_ITEMS = [
  { id: 'mental', name: 'Mental demand', question: 'How much thinking did the tasks need?', low: 'Very low', high: 'Very high' },
  { id: 'physical', name: 'Physical demand', question: 'How much physical effort did the tasks need (for example tapping, scrolling or using the mouse)?', low: 'Very low', high: 'Very high' },
  { id: 'temporal', name: 'Temporal demand', question: 'How hurried or rushed did you feel?', low: 'Very low', high: 'Very high' },
  { id: 'performance', name: 'Performance', question: 'How successful were you in doing what you were asked?', low: 'Perfect', high: 'Failure' },
  { id: 'effort', name: 'Effort', question: 'How hard did you have to work to do the tasks?', low: 'Very low', high: 'Very high' },
  { id: 'frustration', name: 'Frustration', question: 'How unsure, discouraged, irritated, stressed or annoyed did you feel?', low: 'Very low', high: 'Very high' },
]

export function rawTlx(values) {
  const scores = TLX_ITEMS.map((item) => values[item.id]).filter((v) => typeof v === 'number')
  return scores.length === TLX_ITEMS.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null
}

// Norman's stages of action (Norman, 2013, The Design of Everyday Things), asked once per store after its
// NASA-TLX: one statement per stage of the cognitive model (docs/COGNITIVE_MODEL.md), 1-5 on AGREE_SCALE.
// These are the researcher's own items, written for this study and not a validated scale: report them as
// such, item by item (no total score is claimed).
export const STAGE_STATEMENTS = [
  { id: 'perception', stage: 'Perception', statement: 'I could easily see what I was looking for on the screen.' },
  { id: 'comprehension', stage: 'Comprehension', statement: 'I understood the words and pictures in this shop.' },
  { id: 'decision', stage: 'Decision-making', statement: 'I always knew what to press next.' },
  { id: 'execution', stage: 'Action execution', statement: 'It was easy to press the right thing without mistakes.' },
  { id: 'feedback', stage: 'Feedback', statement: 'After I pressed something, I could tell whether it had worked.' },
  { id: 'learning', stage: 'Memory and learning', statement: 'I could use this shop again without help.' },
]
