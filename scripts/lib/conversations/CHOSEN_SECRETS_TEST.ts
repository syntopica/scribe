import assert from 'node:assert/strict'
import test from 'node:test'
import { createChosenSecretFixture } from './fixtures/createChosenSecretFixture'
import { redactFragmentsInArchive } from './fixtures/redactFragmentsInArchive'
import { hashConversationFragment } from './hashConversationFragment'
import { leavesNoPartOfValue } from './leavesNoPartOfValue'
import { validateConversationErasurePlan } from './validators/validateConversationErasurePlan'

void test('a word a person points out is replaced everywhere and never written in the plan', async (context) => {
  const { word, labelled, bare, passage } = createChosenSecretFixture()
  const { plan, applied, verified } = await redactFragmentsInArchive(
    context,
    [labelled, bare],
    ['l', 'b'],
    [passage],
  )
  assert.deepEqual(plan.conversationIds, ['b', 'l'])
  assert.equal(applied.fragmentsReplaced, 2)
  assert.equal(verified.ok, true, JSON.stringify(verified))
  assert.ok(!JSON.stringify(plan).includes(word))
  assert.deepEqual(validateConversationErasurePlan(plan), plan)
})

void test('the same word stays in other conversations when nobody points it out', async (context) => {
  const { labelled, bare } = createChosenSecretFixture()
  const { plan } = await redactFragmentsInArchive(
    context,
    [labelled, bare],
    ['l', 'b'],
  )
  assert.deepEqual(plan.conversationIds, ['l'])
  assert.equal(plan.chosenSecrets, undefined)
})

void test('a passage that does not fit its fragment is refused', async (context) => {
  const { labelled, bare, passage } = createChosenSecretFixture()
  for (const [wrong, message] of [
    [{ ...passage, start: 500 }, /lies outside its text/],
    [
      { ...passage, fragmentSha256: hashConversationFragment(bare), start: 7 },
      /does not redact/,
    ],
    [{ ...passage, length: passage.length - 1 }, /part of a longer word/],
  ] as const)
    await assert.rejects(
      redactFragmentsInArchive(context, [labelled, bare], ['l'], [wrong]),
      message,
    )
})

void test('a plan refuses a malformed passage', async (context) => {
  const { labelled, passage } = createChosenSecretFixture()
  const { plan } = await redactFragmentsInArchive(context, [labelled], ['l'])
  assert.throws(
    () =>
      validateConversationErasurePlan({
        ...plan,
        chosenSecrets: [{ ...passage, length: 3 }],
      }),
    /chosenSecrets is a list of passages/,
  )
  assert.throws(
    () =>
      validateConversationErasurePlan({
        ...plan,
        chosenSecrets: [{ ...passage, fragmentSha256: 'a'.repeat(64) }],
      }),
    /does not replace/,
  )
})

void test('a value a pattern would cut in two is not left half readable', () => {
  const { word, labelled } = createChosenSecretFixture()
  const text = labelled.events[0]?.text ?? ''
  assert.equal(leavesNoPartOfValue(text, word), true)
  assert.equal(leavesNoPartOfValue(`it was ${word}`, word), true)
  assert.equal(leavesNoPartOfValue(text, `${word}" for`), false)
})
