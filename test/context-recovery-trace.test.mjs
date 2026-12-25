import test from 'node:test';
import assert from 'node:assert/strict';
import traceChecks from '../scripts/context-recovery-trace.cjs';
const {recoveryReveal,walkingPreparationFence}=traceChecks;
const restore={t:80,epoch:1,drawSerial:1600};
const duringLoss={t:79.4,epoch:1,open:true};
const paused={t:110,epoch:1,open:true,entryPaused:true,drawSerial:2482};
const reveal={t:111,epoch:1,open:false,entryPaused:true,drawSerial:2902};
const snapshots=[{t:79.2,epoch:1,open:false},duringLoss,{t:80.1,epoch:1,open:true},paused,reveal];
const earlyFence={t:81,epoch:1,drawSerial:1650,lastDrawAt:80.5,complete:82,overview:false};
const prepFence={t:86,epoch:1,drawSerial:2482,lastDrawAt:85,complete:109,overview:false};
test('capture listener before loss handler is not a restored loader reveal',()=>{
 assert.equal(recoveryReveal(snapshots,duringLoss,restore),reveal);
 assert.equal(recoveryReveal([...snapshots.slice(0,2),{t:79.5,epoch:1,open:false},...snapshots.slice(2)],duringLoss,restore),null);
 assert.equal(recoveryReveal(snapshots.map(s=>s===reveal?{...s,epoch:0}:s),duringLoss,restore),null);
});
test('restored walking completion is the frame prepared at the paused cover, not shader-only fences',()=>{
 assert.equal(walkingPreparationFence([earlyFence,prepFence],snapshots,duringLoss,restore,reveal),prepFence);
 assert.equal(walkingPreparationFence([earlyFence],snapshots,duringLoss,restore,reveal),null);
 assert.equal(walkingPreparationFence([earlyFence,{...prepFence,complete:112}],snapshots,duringLoss,restore,reveal),null);
 assert.equal(walkingPreparationFence([earlyFence,{...prepFence,epoch:0}],snapshots,duringLoss,restore,reveal),null);
 assert.equal(walkingPreparationFence([earlyFence,prepFence],snapshots.filter(s=>!s.entryPaused),duringLoss,restore,reveal),null);
});
