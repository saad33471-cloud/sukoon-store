// The study tasks (strategy §5B), in two MATCHED sets, A and B.
// Within-subjects: each participant does one set in each store, so they never repeat an identical
// task. Both sets come from the same 4 templates below, so they match in structure and steps;
// only the product, address and order number differ.
//
// Each task has:
//   type          - T1..T4: pairs the A and B versions of the same task in the analysis
//   basket        - what the basket contains when the task starts (same for every participant)
//   startPath     - which page the participant starts on
//   check()       - success rule, checked automatically while they work (time-to-success)
//   question()    - for information tasks: a multiple-choice answer given after "I have finished"
//   expertSeconds - benchmark time for the Low/Medium/High load bands.
//                   PLACEHOLDERS: replace with your own measured times (do each task yourself 3 times,
//                   in the LOW-LOAD store, and take the median). Use the same benchmark for A and B.
//   targetProducts - products the task is about; adding anything else counts as a "wrong item" error.
//
// All names, addresses and phone numbers here are fictional.
import { addDays, formatDate, toISODate } from '../utils/dates.js'
import { digitsOnly } from '../utils/validation.js'
import { SAVED_ADDRESS } from '../data/savedAddress.js'

// T1: find one product among similar ones (each has one same-type distractor: sella rice / 5 litre oil)
function findAndAdd(set, { productId, lookingFor, find }) {
  return {
    id: `${set}1-find-add`,
    type: 'T1',
    title: 'Find a product and add it to your basket',
    short: `Put one ${find} in your basket.`,
    instruction: [
      `You would like to buy ${lookingFor}.`,
      `Find a ${find} and put one in your basket.`,
      'When you have done it, press "I have finished" at the bottom of the screen.',
    ],
    startPath: '/',
    basket: {},
    targetProducts: [productId],
    expertSeconds: 30,
    check: ({ items }) => (items[productId] ?? 0) >= 1,
  }
}

// T2: change a quantity in the basket, keeping the other item
function changeQuantity(set, { change, keep, changeWords, keepWords, intro }) {
  return {
    id: `${set}2-quantity`,
    type: 'T2',
    title: 'Change how many you are buying',
    short: `Change the ${changeWords.one} in your basket to 2 ${changeWords.many}. Keep the ${keepWords}.`,
    instruction: [
      intro,
      `You need more ${changeWords.one}. Change your basket so that you are buying 2 ${changeWords.many}.`,
      `Keep the ${keepWords} in your basket.`,
      'When you have done it, press "I have finished".',
    ],
    startPath: '/',
    basket: { [change]: 1, [keep]: 1 },
    targetProducts: [change],
    expertSeconds: 20,
    check: ({ items }) => items[change] === 2 && items[keep] === 1,
  }
}

// T3: check out to the participant's OWN address (familiar details, nothing to copy from a card),
// paying with Cash on Delivery. The saved address belongs to the demo shopper, so choosing it is not
// a success. Nothing typed is logged, and the address is erased from the order when the task ends
// (forgetEnteredAddresses in StudyProvider).
function checkout(set, { basket, basketWords }) {
  return {
    id: `${set}3-checkout`,
    type: 'T3',
    title: 'Buy what is in your basket',
    short: 'Order the basket to your own home. Pay in cash.',
    instruction: [
      `Your basket already has ${basketWords} in it.`,
      'Buy these things and have them sent to your own home. Write your own name, address and mobile number.',
      'Choose to pay in cash when they arrive.',
      'This is only practice: nothing will be delivered, and your details are deleted as soon as the task ends.',
      'When you see that your order is placed, press "I have finished".',
    ],
    startPath: '/',
    basket,
    expertSeconds: 150,
    check: ({ ordersSince }) =>
      ordersSince.some((o) => o.paymentMethod === 'cod' && o.address && !isSavedAddress(o.address)),
  }
}

export function isSavedAddress(address) {
  return digitsOnly(address.phone ?? '') === digitsOnly(SAVED_ADDRESS.phone) && address.street === SAVED_ADDRESS.street
}

// T4: find information about an earlier order. The participant's own T3 order (arriving in 2 days)
// is a natural wrong answer, so the options test whether they found the RIGHT order.
function findInformation(set, { orderId, arrivesInDays, items }) {
  return {
    id: `${set}4-information`,
    type: 'T4',
    title: 'Find some information',
    short: `Find the day your order ${orderId} will arrive.`,
    instruction: [
      `You ordered some groceries earlier. Your order number is ${orderId}.`,
      'Find out on which day this order will arrive.',
      'When you know, press "I have finished". We will then ask you the day.',
    ],
    startPath: '/',
    basket: {},
    expertSeconds: 30,
    seedOrder: (today) => {
      const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
      return {
        id: orderId,
        date: toISODate(today),
        placedAt: today.getTime() - 1, // "earlier" than anything placed during the task
        items,
        subtotal,
        deliveryFee: 0,
        total: subtotal,
        deliverySpeed: 'standard',
        deliveryDate: toISODate(addDays(today, arrivesInDays)),
        address: SAVED_ADDRESS,
        paymentMethod: 'cod',
        status: 'Being packed',
      }
    },
    question: (today) => ({
      prompt: `On which day will order ${orderId} arrive?`,
      options: [1, 2, 3, 4].map((d) => formatDate(addDays(today, d))),
      correct: formatDate(addDays(today, arrivesInDays)),
    }),
  }
}

export const TASK_SETS = {
  A: [
    findAndAdd('A', { productId: 'basmati-5kg', lookingFor: 'rice', find: '5 kg bag of basmati rice' }),
    changeQuantity('A', {
      change: 'sugar-1kg',
      keep: 'tea-450g',
      changeWords: { one: 'sugar', many: 'bags of sugar' },
      keepWords: 'tea',
      intro: 'There is already some sugar and some tea in your basket.',
    }),
    checkout('A', {
      basket: { 'atta-5kg': 1, 'daal-masoor-1kg': 1 },
      basketWords: 'flour and daal',
    }),
    findInformation('A', {
      orderId: 'SK-30001',
      arrivesInDays: 3,
      items: [
        { productId: 'tea-950g', quantity: 1, price: 2450 },
        { productId: 'milk-1l', quantity: 4, price: 290 },
      ],
    }),
  ],
  B: [
    findAndAdd('B', { productId: 'oil-1l', lookingFor: 'cooking oil', find: '1 litre pouch of cooking oil' }),
    changeQuantity('B', {
      change: 'milk-1l',
      keep: 'rusk-200g',
      changeWords: { one: 'milk', many: 'cartons of milk' },
      keepWords: 'rusk',
      intro: 'There is already some milk and some rusk in your basket.',
    }),
    checkout('B', {
      basket: { 'sella-rice-5kg': 1, 'daal-chana-1kg': 1 },
      basketWords: 'rice and daal',
    }),
    findInformation('B', {
      orderId: 'SK-30002',
      arrivesInDays: 4,
      items: [
        { productId: 'oil-5l', quantity: 1, price: 2750 },
        { productId: 'salt-800g', quantity: 2, price: 70 },
      ],
    }),
  ],
}

// Products that Task 1 asks for in either set (kept off the conventional home page for fairness)
export const TASK1_TARGETS = [...TASK_SETS.A, ...TASK_SETS.B].filter((t) => t.type === 'T1').flatMap((t) => t.targetProducts)

export const TASKS_PER_BLOCK = 4

export function getTask(id) {
  return [...TASK_SETS.A, ...TASK_SETS.B].find((t) => t.id === id)
}

// Counterbalancing (within-subjects): 4 orders cover both store orders × both task-set pairings.
export const COUNTERBALANCE_ORDERS = {
  1: [{ condition: 'low-load', taskSet: 'A' }, { condition: 'conventional', taskSet: 'B' }],
  2: [{ condition: 'conventional', taskSet: 'A' }, { condition: 'low-load', taskSet: 'B' }],
  3: [{ condition: 'low-load', taskSet: 'B' }, { condition: 'conventional', taskSet: 'A' }],
  4: [{ condition: 'conventional', taskSet: 'B' }, { condition: 'low-load', taskSet: 'A' }],
}

// P01 -> order 1, P02 -> 2, P03 -> 3, P04 -> 4, P05 -> 1 ...
export function suggestedOrder(participantId) {
  const n = Number(participantId.replace(/\D/g, ''))
  return n > 0 ? ((n - 1) % 4) + 1 : 1
}

// The tasks of the session's current block
export function currentTasks(session) {
  const block = session.blocks[session.blockIndex]
  return TASK_SETS[block.taskSet]
}
