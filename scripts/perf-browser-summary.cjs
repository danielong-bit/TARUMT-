// Summarize existing production telemetry without altering the timed browser
// windows. These are observed rAF/submission proxies, not displayed FPS.
const fs=require('node:fs');
const quantile=(values,q)=>values.length?values.slice().sort((a,b)=>a-b)[Math.floor((values.length-1)*q)]:null;
const dist=values=>({samples:values.length,medianMs:quantile(values,.5),p95Ms:quantile(values,.95),maxMs:quantile(values,1)});
const endOf=p=>(p?.event?.inputMs??0)+(p?.elapsedMs??0);
function summarize(report,frames=[]){
 const startup=report.steps?.startup,entry=report.steps?.firstPersonEntry,slow=report.telemetry?.glSlow??[],tasks=report.telemetry?.tasks??[],frameTraceAvailable=frames.length>0,slowTraceAvailable=Array.isArray(report.telemetry?.glSlow);
 const startupEnd=startup?.stats?.windowMs??null;
 const walkInput=entry?.event?.inputMs??null,firstWalkAt=walkInput!==null&&entry?.firstWalkDrawSampleMs!==null&&entry?.firstWalkDrawSampleMs!==undefined?walkInput+entry.firstWalkDrawSampleMs:null;
 const phase=(name)=>{
  const value=report.steps?.[name];if(!value)return null;
  const events=value.pointerEvents??[],stats=value.stats??{},end=endOf(value);
  // Events are captured before game handlers; a later probe rAF confirms
  // the event loop sampled again. It does not prove the camera state was
  // shown on screen, because the GPU can still be processing prior work.
  const subsequent=events.map(e=>frames.find(f=>f.observed>=e.observed&&f.observed<=end));
  const inputToEarliestLaterRAF=events.flatMap((e,i)=>subsequent[i]?[subsequent[i].observed-e.t]:[]);
  const observedToEarliestLaterRAF=events.flatMap((e,i)=>subsequent[i]?[subsequent[i].observed-e.observed]:[]);
  return {durationMs:stats.windowMs??value.elapsedMs??null,glSubmissionFrames:stats.drawFrames??null,glSubmissionsPerSecond:stats.drawFps??null,glCalls:stats.glDrawCalls??null,medianGLCallsPerSubmission:stats.medianGLCallsPerDrawSample??null,firstGLSubmissionProxyMs:value.firstGLDrawSampleMs??null,
   submissionMedianGapMs:stats.drawp50ms??null,submissionMaxGapMs:stats.drawMaxMs??null,uiRafPerSecond:stats.rAFfps??null,uiRafP95GapMs:stats.rAFp95ms??null,uiRafMaxGapMs:stats.rAFMaxMs??null,longestTaskMs:stats.longestTaskMs??null,
   programsCreated:value.glProgramsAdded??stats.glProgramsAdded??null,programCount:stats.programCount??null,buffer:value.buffer??null,error:value.error??null,
   pointerEvents:events.length,maxAbsPointerDeltaPx:events.length?Math.max(...events.map(e=>Math.max(Math.abs(e.dx),Math.abs(e.dy)))):null,
   inputObservedDelay:dist(events.map(e=>e.observed-e.t)),inputToEarliestLaterRAF:dist(inputToEarliestLaterRAF),pointerObservationToEarliestLaterRAF:dist(observedToEarliestLaterRAF),inputsWithNoLaterRAFInWindow:frameTraceAvailable?events.length-inputToEarliestLaterRAF.length:null};
 };
 const atlas=slow.filter(e=>startupEnd!==null&&e.start<=startupEnd&&/^tex(?:Sub)?Image2D$/.test(e.method)&&e.sourceWidth===1024&&e.sourceHeight===640);
 const initial=frames.filter(f=>walkInput!==null&&f.t<walkInput).at(-1);
 const atFirstWalk=frames.find(f=>firstWalkAt!==null&&f.t>=firstWalkAt&&f.draws>0&&f.walk);
 const startupProgramCount=startup?.stats?.programCount??null;
 const entryPhase=phase('firstPersonEntry');
 const completeSteps=Object.keys(report.steps??{}).filter(k=>!report.steps[k].error);
 const failedSteps=Object.keys(report.steps??{}).filter(k=>report.steps[k].error);
 return {schemaVersion:1,sha256:report.sha256??null,browser:report.browser??null,renderer:report.gpu?.unmaskedRenderer??null,viewport:report.viewport??null,mobileEmulation:!!report.mobileEmulation,
  verificationStatus:report.partial?(report.interrupted?'partial-interrupted':'partial-budget'):report.errors?.length||failedSteps.length?'error':'completed',partialReason:report.partialReason??null,frameTraceAvailable,completedSteps:completeSteps,failedSteps,errors:report.errors??[],
  notes:['Actual production browser telemetry. GL submissions are not completed GPU/display FPS.','Pointer timestamp→next observed probe rAF is a scheduling/input-response proxy, not end-to-end motion-to-photon latency.','Slow GL trace records only calls taking at least 20ms; atlas dimension matches not independently proven asset identities.'],
  startup:{firstContentfulPaintMs:startup?.paints?.find(e=>e.name==='first-contentful-paint')?.start??report.telemetry?.paints?.find(e=>e.name==='first-contentful-paint')?.start??null,
   firstLoaderObservedRafMs:startup?.firstLoadingOpenObservedMs??null,overviewUncoveredMs:startup?.firstOverviewUncoveredRAFMs??null,longestTaskMs:startup?.stats?.longestTaskMs??(tasks.length?Math.max(...tasks.map(e=>e.duration)):null),programCount:startupProgramCount,
   customTexture1024x640Stalls:{traceMinDurationMs:20,traceAvailable:slowTraceAvailable&&startupEnd!==null,count:slowTraceAvailable&&startupEnd!==null?atlas.length:null,totalMs:slowTraceAvailable&&startupEnd!==null?atlas.reduce((n,e)=>n+e.duration,0):null,maxMs:atlas.length?Math.max(...atlas.map(e=>e.duration)):null,events:atlas.map(e=>({method:e.method,startMs:e.start,durationMs:e.duration,sourceType:e.sourceType??null}))}},
  dayEntry:entry?{inputType:entry.event?.inputType??null,domObservedFeedbackMs:entry.domObservedFeedbackMs??null,firstWorldSubmissionMs:entry.firstWalkDrawSampleMs??null,fullyUncoveredMs:entry.fullyUncoveredWalkSampleMs??null,
   actualProgramsCreatedDuringEntry:entry.glProgramsAdded??null,programCountAtLastSampleBeforeInput:initial?.programs??null,programCountAtFirstWorldSubmission:atFirstWalk?.programs??null,programCountAfterEntry:entryPhase.programCount,longestTaskMs:entryPhase.longestTaskMs}:null,
  phases:Object.fromEntries(['dryDayStationary','dryDayYaw','wetNightStationary','wetNightYaw','overviewStationary','overviewOrbit'].map(k=>[k,phase(k)])),
  busChecks:report.busChecks??null,openedBusMarker:report.openedBusMarker??null,busSearchFallback:!!report.busSearchFallback,flightChecks:report.flightChecks??null};
}
const fmt=x=>x===null||x===undefined?'—':typeof x==='number'?x.toFixed(1):String(x);
function markdown(s){
 const a=s.startup,e=s.dayEntry,t=a.customTexture1024x640Stalls;
 const lines=['# Production browser profile summary','','SHA `'+s.sha256+'` · '+s.verificationStatus,'','Renderer: '+(s.renderer??'unavailable')+'; viewport: '+(s.viewport?`${s.viewport.width}×${s.viewport.height}`:'unknown')+'.','','- First content paint: '+fmt(a.firstContentfulPaintMs)+'ms; overview uncovered: '+fmt(a.overviewUncoveredMs)+'ms; startup longest task: '+fmt(a.longestTaskMs)+'ms.',
  '- Recorded ≥20ms 1024×640 texture upload stalls: '+(t.traceAvailable?t.count+', total '+fmt(t.totalMs)+'ms, maximum '+fmt(t.maxMs)+'ms.':'full trace unavailable; do not infer zero.')];
 if(e)lines.push('- Day entry: first world submission '+fmt(e.firstWorldSubmissionMs)+'ms; uncovered '+fmt(e.fullyUncoveredMs)+'ms; actual GL programs created during entry: '+fmt(e.actualProgramsCreatedDuringEntry)+' (before click '+fmt(e.programCountAtLastSampleBeforeInput)+', first draw '+fmt(e.programCountAtFirstWorldSubmission)+', end '+fmt(e.programCountAfterEntry)+').');
 lines.push('','| Phase | GL submissions/s | Submission gap median/max (ms) | UI rAF p95/max (ms) | Programs created | Trusted moves | Input→observed rAF median/p95 (ms) |','|---|---:|---:|---:|---:|---:|---:|');
 for(const [name,p] of Object.entries(s.phases))if(p)lines.push(`| ${name} | ${p.glSubmissionsPerSecond??'—'} | ${fmt(p.submissionMedianGapMs)}/${fmt(p.submissionMaxGapMs)} | ${fmt(p.uiRafP95GapMs)}/${fmt(p.uiRafMaxGapMs)} | ${fmt(p.programsCreated)} | ${p.pointerEvents} | ${fmt(p.inputToEarliestLaterRAF.medianMs)}/${fmt(p.inputToEarliestLaterRAF.p95Ms)} |`);
 if(s.busChecks)lines.push('','Shuttle UI: '+Object.keys(s.busChecks).join(', ')+'; '+(s.openedBusMarker?'direct marker '+s.openedBusMarker:s.busSearchFallback?'search fallback (no direct marker)':'no confirmed marker')+'.');
 if(s.flightChecks)lines.push('','Flight menu: '+(s.flightChecks.menu??[]).map(e=>e.text+' ('+(e.visible?'visible':'not visible')+')').join('; ')+'.','Flight launch: '+(s.flightChecks.launch?.state?'worldReady '+s.flightChecks.launch.state.worldReady+', first world GL submission '+fmt(s.flightChecks.launch.firstWorldSubmissionMs)+'ms':String(s.flightChecks.launch??'not verified'))+'.');
 lines.push('','Completed steps: '+s.completedSteps.join(', ')+'.','Errors: '+s.errors.length+'; failed steps: '+s.failedSteps.length+'.',...(s.partialReason?['Partial: '+s.partialReason]:[]),'',...s.notes.map(n=>'- '+n));return lines.join('\n')+'\n';
}
function writeSummary(prefix,report,frames){const result=summarize(report,frames);fs.writeFileSync(prefix+'.summary.json',JSON.stringify(result,null,2)+'\n');fs.writeFileSync(prefix+'.summary.md',markdown(result));return result;}
module.exports={summarize,markdown,writeSummary};
if(require.main===module){const path=process.argv[2];if(!path)throw Error('Usage: node scripts/perf-browser-summary.cjs report.json');const report=JSON.parse(fs.readFileSync(path,'utf8'));const frames=fs.existsSync(path+'.frames.json')?JSON.parse(fs.readFileSync(path+'.frames.json','utf8')):[];const result=writeSummary(path,report,frames);console.log('profile-summary',JSON.stringify(result));}
