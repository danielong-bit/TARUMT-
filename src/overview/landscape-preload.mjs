import LandscapeWorker from './landscape.worker.mjs?worker&inline';
import {runLandscapeJobs} from './landscape-jobs.mjs';

export function prepareOverviewLandscape(plan,lite,streets){
 if(typeof Worker!=='function'||typeof OffscreenCanvas!=='function')return Promise.resolve(null);
 // Only spend a second worker on desktops with headroom. Small/mobile
 // devices retain one worker and never duplicate the large pixel buffer.
 const parallel=navigator.hardwareConcurrency>=6&&(!navigator.deviceMemory||navigator.deviceMemory>4)&&
  !globalThis.matchMedia?.('(pointer:coarse)').matches;
 // Hashed production modules change whenever the survey, rendering code or
 // bundled map changes. Inline HTML and unversioned development URLs skip it.
 const version=!__OWNER__&&!lite&&parallel&&import.meta.env.PROD?
  new URL(import.meta.url).pathname.match(/\/(?:play|index)-[\w-]{8,}\.m?js$/)?.[0]:null;
 return runLandscapeJobs(LandscapeWorker,plan,lite,streets,parallel,version);
}
