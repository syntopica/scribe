import assert from 'node:assert/strict'
import test from 'node:test'
import { conversationArtifactFingerprintsEqual } from './conversationArtifactFingerprintsEqual'

void test('a new device number keeps the cache, a new inode or ctime does not', () => {
  const cached = {
    device: '16777229',
    inode: '1',
    size: '2',
    mtimeNs: '3',
    ctimeNs: '4',
    birthtimeNs: '5',
    sidecars: [],
  }
  const equal = (change: Partial<typeof cached>) =>
    conversationArtifactFingerprintsEqual(cached, { ...cached, ...change })
  assert.ok(equal({ device: '16777233' }))
  assert.ok(!equal({ inode: '9' }))
  assert.ok(!equal({ ctimeNs: '9' }))
})
