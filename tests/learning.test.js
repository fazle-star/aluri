import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  explainStep,
  nextPrediction,
  predictionAt,
  predictionHints,
  questionsFor,
  matchQuestion,
} from '../src/learning.js'

const examples = JSON.parse(
  readFileSync(new URL('../src/data/examples.json', import.meta.url), 'utf8'),
)
const [, , , source, trace] = examples[1]

test('both sources, previous value and calculation are shown before print', () => {
  const step = explainStep(trace, 3)
  assert.equal(step.old, '36000')
  assert.equal(step.result, '34000')
  assert.equal(step.calculation, '36000 − 2000')
  assert.deepEqual(step.operands[0].origin, {
    kind: 'set',
    index: 2,
    line: 3,
    calculation: '12000 × 3',
  })
  assert.equal(step.operands[1].kind, 'literal')
  assert.deepEqual(
    explainStep(trace, 2).operands.map((t) => t.origin.line),
    [1, 2],
  )
  assert.equal(trace[3].out, '')
  const questions = questionsFor(step, trace[3], 5)
  const qa = Object.fromEntries(questions)
  assert.match(qa['2000 dari mana?'], /literal/)
  assert.match(qa['Kenapa total berubah?'], /36000 − 2000 = 34000/)
  assert.match(qa['Kenapa output masih kosong?'], /baris 5/)
  assert.match(qa['Kapan prediksi muncul?'], /sebelum.*baris 5/)
  assert.equal(matchQuestion(questions, 'angka 2000 dari mana?'), 0)
  assert.equal(matchQuestion(questions, 'Kenapa total berubah?'), 1)
  assert.equal(matchQuestion(questions, 'tidak terkait'), -1)
})

test('the same language works for a changed variable, literal, operator and result', () => {
  const changed = structuredClone(trace)
  changed[3].facts = {
    line: 4,
    name: 'tabungan',
    old: '37',
    result: '44',
    op: '+',
    calculation: '37 + 7',
    operands: [
      { token: 'tabungan', kind: 'name', value: '37' },
      { token: '7', value: '7', kind: 'literal' },
    ],
  }
  const info = explainStep(changed, 3)
  const qa = Object.fromEntries(questionsFor(info, changed[3], 5))
  assert.match(qa['7 dari mana?'], /baris 4/)
  assert.match(qa['Kenapa tabungan berubah?'], /37 \+ 7 = 44/)
  assert.doesNotMatch(JSON.stringify(qa), /total|34000|2000/)
  assert.equal(info.operands[0].origin, null)
})

test('questions follow the executed branch, function, loop and exception', () => {
  const qa = (demo, i) => {
    const rows = examples[demo][4]
    return questionsFor(explainStep(rows, i), rows[i], null)[0]
  }
  assert.match(qa(2, 1)[0], /False/)
  assert.match(qa(2, 2)[0], /True/)
  assert.match(qa(0, 3)[1], /angka menerima 15/)
  assert.match(qa(3, 4)[1], /iterasi ke-2/)
  assert.match(qa(6, 3)[1], /ZeroDivisionError/)
  assert.match(qa(1, 4)[1], /34000/)
})

test('unknown sources and absent facts are handled without guessing or altering snapshots', () => {
  const copy = structuredClone(trace)
  copy[3].facts.operands[0].source = 4
  const before = JSON.stringify(copy)
  assert.equal(explainStep(copy, 3).operands[0].origin, null)
  assert.equal(explainStep(copy, 5), null)
  assert.equal(JSON.stringify(copy), before)
})

test('only new output starts a prediction, including repeated loop lines', () => {
  assert.equal(nextPrediction(trace, 3), 4)
  assert.equal(nextPrediction(trace, 4), -1)
  assert.equal(predictionAt(trace, 5), false)
  const loop = examples[3][4]
  assert.equal(nextPrediction(loop, 0), 3)
  assert.equal(nextPrediction(loop, 3), 6)
  assert.equal(loop[3].n, loop[6].n)
  assert.equal(
    predictionAt(
      [
        { kind: 'print', out: 'x' },
        { kind: 'print', out: 'x' },
      ],
      1,
    ),
    false,
  )
})

test('hints refer to the variable and prior operation without giving away the solution', () => {
  const hints = predictionHints(source, trace, 4)
  assert.equal(hints.length, 2)
  assert.match(hints[0], /total/)
  assert.match(hints[1], /baris 4/)
  assert.doesNotMatch(hints.join(' '), /34000|36000|2000/)
})
