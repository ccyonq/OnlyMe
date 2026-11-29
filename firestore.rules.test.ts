/**
 * Phase 0: Dirty Dozen Security Rule Verification Spec for OnlyMe
 * Run against Firebase Local Emulator Suite (@firebase/rules-unit-testing)
 * when testing locally with `firebase emulators:start`.
 */

export const DIRTY_DOZEN_CASES = [
  {
    id: 1,
    name: 'Unauthenticated status write',
    collection: 'status/current',
    auth: null,
    payload: { currentlyDoing: 'hijacked', fullness: 100, energy: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-admin signed-in user status update',
    collection: 'status/current',
    auth: { uid: 'stranger-1', email: 'stranger@example.com', email_verified: true },
    payload: { mood: 'hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified admin email spoof',
    collection: 'status/current',
    auth: { uid: 'spoof-1', email: 'cc.yonq@gmail.com', email_verified: false },
    payload: { mood: 'spoofed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on status',
    collection: 'status/current',
    auth: { uid: 'admin-1', email: 'cc.yonq@gmail.com', email_verified: true },
    payload: { isSuperAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Out-of-bounds stat value (fullness > 100)',
    collection: 'status/current',
    auth: { uid: 'admin-1', email: 'cc.yonq@gmail.com', email_verified: true },
    payload: { fullness: 999, energy: -5 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized string payload in currentlyDoing',
    collection: 'status/current',
    auth: { uid: 'admin-1', email: 'cc.yonq@gmail.com', email_verified: true },
    payload: { currentlyDoing: 'x'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unbounded timeline array (> 40 entries)',
    collection: 'status/current',
    auth: { uid: 'admin-1', email: 'cc.yonq@gmail.com', email_verified: true },
    payload: { timeline: Array.from({ length: 45 }, (_, i) => ({ id: `${i}`, timestamp: 1, text: 'a', category: 'status' })) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Spoofed client updatedAt timestamp',
    collection: 'status/current',
    auth: { uid: 'admin-1', email: 'cc.yonq@gmail.com', email_verified: true },
    payload: { updatedAt: new Date('2099-01-01T00:00:00Z') },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Identity spoofing on updatedBy',
    collection: 'status/current',
    auth: { uid: 'admin-1', email: 'cc.yonq@gmail.com', email_verified: true },
    payload: { updatedBy: 'victim-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Boost counter jump / decrement attack',
    collection: 'boosts/2026-11-28',
    auth: null,
    payload: { count: 999999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invalid boost dateKey format',
    collection: 'boosts/invalid-date-key',
    auth: null,
    payload: { dateKey: 'invalid-date-key', count: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-assigned admin privilege escalation',
    collection: 'admins/attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com' },
    expected: 'PERMISSION_DENIED',
  },
] as const;
