import assert from 'node:assert/strict'
import test from 'node:test'
import { REDACTION_AWKWARD_UNITS } from './fixtures/REDACTION_AWKWARD_UNITS'
import { redactSensitiveText } from './redactSensitiveText'

for (const unit of REDACTION_AWKWARD_UNITS) {
  void test(`awkward input is redacted in linear time: ${JSON.stringify(unit)}`, () => {
    const head = /^(?:-u|-U|--user|--proxy-user)/.test(unit) ? 'curl ' : ''
    const seconds = (length: number) => {
      const text = head + unit.repeat(Math.floor(length / unit.length))
      const started = process.cpuUsage()
      redactSensitiveText(text)
      const spent = process.cpuUsage(started)
      return (spent.user + spent.system) / 1e6
    }
    const size = 200_000
    const spent = seconds(size)
    // On a slow machine, four times the text must still take about four times
    // as long; a backtracking pattern takes sixteen.
    assert.ok(spent < 1 || spent < 8 * seconds(size / 4), `${String(spent)} s`)
  })
}
