// The study tasks (strategy §5B). Each task has:
//   basket      - what the basket contains when the task starts (same for every participant)
//   startPath   - which page the participant starts on
//   check()     - success rule, checked automatically while they work (time-to-success)
//   question()  - for information tasks: a multiple-choice answer given after "I have finished"
//   expertSeconds - benchmark time for the Low/Medium/High load bands.
//                   PLACEHOLDERS: replace with your own measured times (do each task yourself 3 times, take the median).
//   targetProducts - products the task is about; adding anything else counts as a "wrong item" error.
//
// All names, addresses and phone numbers here are fictional.
import { addDays, formatDate, toISODate } from '../utils/dates.js'
import { digitsOnly } from '../utils/validation.js'
import { SAVED_ADDRESS } from '../data/savedAddress.js'

export const TASK_ADDRESS = {
  name: 'Nasreen Akhtar',
  city: 'Rawalpindi',
  area: 'Satellite Town, Block B',
  street: 'House 7, Street 14',
  phone: '0312-3456789',
}

const SEED_ORDER_ID = 'SK-30001'

export const TASKS = [
  {
    id: 'T1-find-add',
    title: 'Find a product and add it to your basket',
    short: 'Put one 5 kg bag of basmati rice in your basket.',
    instruction: [
      'You would like to buy rice.',
      'Find a 5 kg bag of basmati rice and put one bag in your basket.',
      'When you have done it, press "I have finished" at the bottom of the screen.',
    ],
    startPath: '/',
    basket: {},
    targetProducts: ['basmati-5kg'],
    expertSeconds: 30,
    check: ({ items }) => (items['basmati-5kg'] ?? 0) >= 1,
  },
  {
    id: 'T2-quantity',
    title: 'Change how many you are buying',
    short: 'Change the sugar in your basket to 2 bags. Keep the tea.',
    instruction: [
      'There is already some sugar and some tea in your basket.',
      'You need more sugar. Change your basket so that you are buying 2 bags of sugar.',
      'Keep the tea in your basket.',
      'When you have done it, press "I have finished".',
    ],
    startPath: '/',
    basket: { 'sugar-1kg': 1, 'tea-450g': 1 },
    targetProducts: ['sugar-1kg'],
    expertSeconds: 20,
    check: ({ items }) => items['sugar-1kg'] === 2 && items['tea-450g'] === 1,
  },
  {
    id: 'T3-checkout',
    title: 'Buy what is in your basket',
    short: 'Order the basket to the address on the card. Pay in cash.',
    instruction: [
      'Your basket already has flour and daal in it.',
      'Buy these things. Send them to the address below, and choose to pay in cash when they arrive.',
      'When you see that your order is placed, press "I have finished".',
    ],
    details: TASK_ADDRESS,
    startPath: '/',
    basket: { 'atta-5kg': 1, 'daal-masoor-1kg': 1 },
    expertSeconds: 150,
    check: ({ ordersSince }) =>
      ordersSince.some(
        (o) =>
          o.paymentMethod === 'cod' &&
          o.address?.city === TASK_ADDRESS.city &&
          digitsOnly(o.address?.phone ?? '') === digitsOnly(TASK_ADDRESS.phone),
      ),
  },
  {
    id: 'T4-information',
    title: 'Find some information',
    short: `Find the day your order ${SEED_ORDER_ID} will arrive.`,
    instruction: [
      `You ordered some groceries earlier. Your order number is ${SEED_ORDER_ID}.`,
      'Find out on which day this order will arrive.',
      'When you know, press "I have finished". We will then ask you the day.',
    ],
    startPath: '/',
    basket: {},
    expertSeconds: 30,
    // An order "placed earlier" that the participant must find
    seedOrder: (today) => ({
      id: SEED_ORDER_ID,
      date: toISODate(today),
      placedAt: today.getTime(),
      items: [
        { productId: 'tea-950g', quantity: 1, price: 2450 },
        { productId: 'milk-1l', quantity: 4, price: 290 },
      ],
      subtotal: 3610,
      deliveryFee: 0,
      total: 3610,
      deliverySpeed: 'standard',
      deliveryDate: toISODate(addDays(today, 3)),
      address: SAVED_ADDRESS,
      paymentMethod: 'cod',
      status: 'Being packed',
    }),
    question: (today) => ({
      prompt: `On which day will order ${SEED_ORDER_ID} arrive?`,
      options: [1, 2, 3, 4].map((d) => formatDate(addDays(today, d))),
      correct: formatDate(addDays(today, 3)),
    }),
  },
]

export function getTask(id) {
  return TASKS.find((t) => t.id === id)
}
