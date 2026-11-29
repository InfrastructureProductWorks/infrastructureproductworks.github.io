const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function harness({realRendering=false}={}) {
  const errors = [], renders = [], requests = [], elements = new Map(), shown = new Set();
  const timers=new Map(),documentEvents=new Map(),windowEvents=new Map();
  let now=Date.parse('2026-11-28T20:00:00Z'),timerId=0,context;
  class ClockDate extends Date {
    constructor(...args){super(...(args.length?args:[now]));}
    static now(){return now;}
  }
  const register=(events,type,callback)=>{
    if(!events.has(type))events.set(type,[]);
    events.get(type).push(callback);
  };
  const matches=(el,selector)=>{
    if(selector==='[data-roadmap-key]')return !!el.dataset.roadmapKey;
    if(selector==='[hidden]')return !!el.hidden;
    if(selector==='[data-roadmap-filter]')return !!el.dataset.roadmapFilter;
    if(selector.endsWith(':not([hidden])'))return !el.hidden&&matches(el,selector.replace(':not([hidden])',''));
    if(selector.startsWith('.'))return el.className.split(/\s+/).includes(selector.slice(1));
    return el.tagName===selector.toUpperCase();
  };
  const makeElement=(tag='div')=>{
    const attributes=new Map();
    const el={tagName:tag.toUpperCase(),children:[],dataset:{},style:{},className:'',open:false,hidden:false,parentElement:null,
      append(...children){children.forEach(child=>{child.parentElement=this;this.children.push(child);});},
      replaceChildren(...children){
        if(context?.document.activeElement&&this.contains(context.document.activeElement))context.document.activeElement=null;
        this.children.forEach(child=>child.parentElement=null);this.children=[];this.append(...children);
      },
      querySelectorAll(selector){return this.children.flatMap(child=>[...(matches(child,selector)?[child]:[]),...child.querySelectorAll(selector)]);},
      querySelector(selector){return this.querySelectorAll(selector)[0]||null;},
      closest(selector){for(let item=this;item;item=item.parentElement)if(matches(item,selector))return item;return null;},
      contains(item){return item===this||this.children.some(child=>child.contains(item));},
      setAttribute(name,value){attributes.set(name,String(value));},getAttribute(name){return attributes.get(name)??null;},
      focus(options){context.document.activeElement=this;this.focusOptions=options;}
    };
    el.classList={
      contains(value){return el.className.split(/\s+/).includes(value);},
      add(value){if(!this.contains(value))el.className=(el.className+' '+value).trim();},
      remove(value){el.className=el.className.split(/\s+/).filter(item=>item!==value).join(' ');},
      toggle(value,force){if(force??!this.contains(value))this.add(value);else this.remove(value);}
    };
    return el;
  };
  const filters=realRendering?['all','active','gated','accepted','documentation','future'].map(value=>{
    const button=makeElement('button');button.dataset.roadmapFilter=value;button.setAttribute('aria-pressed',String(value==='all'));return button;
  }):[];
  context = {
    console: {warn() {}}, AbortController, Date:ClockDate,
    setTimeout(callback,delay){const id=++timerId;timers.set(id,{callback,due:now+delay});return id;},
    clearTimeout(id){timers.delete(id);},
    window:{addEventListener(type,callback){register(windowEvents,type,callback);}},
    document: {
      visibilityState:'visible',activeElement:null,
      addEventListener(type,callback){register(documentEvents,type,callback);},
      createElement:makeElement,querySelectorAll(selector){return selector==='[data-roadmap-filter]'?filters:[];},
      getElementById(id) {
        if(!elements.has(id)){
          const el=makeElement(),classes=el.classList;el.id=id;
          el.classList={...classes,add(value){classes.add(value);errors.push(id);shown.add(id);},remove(value){classes.remove(value);shown.delete(id);}};
          elements.set(id,el);
        }
        return elements.get(id);
      }
    }
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync('assets/portfolio.js', 'utf8'), context);
  const roadmap = JSON.parse(fs.readFileSync('data/roadmap-relationships.json', 'utf8'));
  context.roadmapFixture = roadmap;
  const bundle = vm.runInContext(`({
    schemaVersion:'portfolio-bundle/v2',
    roadmap:roadmapFixture,
    presentation:{schemaVersion:'portfolio-presentation/v1',deliveryFocus:DELIVERY_FOCUS,milestones:DELIVERY_OUTLOOK_MILESTONES},
    dashboard:{...FALLBACK,generatedAt:new Date().toISOString().replace('.000Z','Z'),authorityNotice:AUTHORITY_NOTICE,
      baseline:{objectives:roadmapFixture.objectives.length,keyResults:roadmapFixture.keyResults.length,
        epics:Object.keys(roadmapFixture.epics).length,features:Object.values(roadmapFixture.epics).reduce((sum,epic)=>sum+epic.features.length,0)},
      portfolioFocus:{...FALLBACK.portfolioFocus,next:['Synthetic bounded test fixture']},
      source:{roadmap:'public-portfolio-roadmap',roadmapBaseline:normalizeRoadmapDate(roadmapFixture.planning.baseline),
        scope:LIVE_SCOPE,aggregation:LIVE_AGGREGATION,repository:PUBLIC_EVIDENCE_REPOSITORY,
        commitment:roadmapFixture.sourceCommitment,roadmapCommitment:roadmapFixture.roadmapCommitment},
      objectives:roadmapFixture.objectives.map(o=>({id:o.id,definition:o.definition,keyResultCount:o.keyResults.length,
        epics:[...new Set(roadmapFixture.keyResults.filter(k=>k.objective===o.id).flatMap(k=>k.epics))]})),
      products:PRODUCT_CONTRACT.map(p=>({id:p.id,name:p.name,role:p.role,stageIndex:1,state:'Defined',status:'DEFINING',
        evidence:'Synthetic fixture',nextMilestone:'Bounded test',href:'/'+p.id+'/',versions:{},
        source:{product:p.id,commitment:'a'.repeat(64),mode:'product-owned-main'}}))}
  })`, context);
  context.bundle = JSON.parse(JSON.stringify(bundle));
  context.renderLog = renders;
  vm.runInContext(`
    originalRenderBaseline=renderBaseline;originalRenderRoadmapFallback=renderRoadmapFallback;originalRenderNext=renderNext;originalRenderDeliveryOutlook=renderDeliveryOutlook;originalRenderRoadmapRelationships=renderRoadmapRelationships;
  `, context);
  if(!realRendering)vm.runInContext(`
    renderBaseline=data=>renderLog.push(['baseline',data]);
    renderProducts=data=>renderLog.push(['products',data]);
    renderNext=()=>{};
    renderRoadmapRelationships=data=>renderLog.push(['roadmap',data]);
    renderRoadmapFallback=()=>renderLog.push(['fallback']);
    renderDeliveryOutlook=()=>{};
  `, context);
  context.fetch = async (url,options) => { requests.push({url,options}); return {ok:true,json:async()=>structuredClone(context.bundle)}; };
  // Flush promise continuations without wall-clock waits or real browser timers.
  const settle=async()=>{for(let i=0;i<20;i++)await Promise.resolve();};
  const emit=async(type,target='document')=>{
    for(const callback of (target==='window'?windowEvents:documentEvents).get(type)||[])callback();
    await settle();
  };
  const advance=async(ms)=>{
    const end=now+ms;
    while(true){
      const due=[...timers.entries()].filter(([,timer])=>timer.due<=end).sort((a,b)=>a[1].due-b[1].due)[0];
      if(!due)break;
      now=due[1].due;timers.delete(due[0]);due[1].callback();await settle();
    }
    now=end;await settle();
  };
  return {context, errors, renders, requests, elements, shown,filters,timers,makeElement,emit,advance,settle,
    now:()=>now,setNow(value){now=value;},run:code=>vm.runInContext(code,context)};
}

(async()=>{
  const originalTimezone=process.env.TZ;
  try{
    for(const timezone of ['UTC','America/New_York','Europe/Budapest','Pacific/Kiritimati']){
      process.env.TZ=timezone;
      const dates=harness();
      assert.equal(dates.run("normalizeRoadmapDate('October 11, 2026')"),'2026-10-11',timezone);
      assert.equal(dates.run("normalizeRoadmapDate('2026-10-11')"),'2026-10-11',timezone);
      assert.equal(dates.run("normalizeRoadmapDate('February 29, 2028')"),'2028-02-29',timezone);
      for(const invalid of ['February 29, 2026','October 99, 2026','2026-02-30','2026-10-11T00:00:00Z','10/11/2026']){
        dates.context.dateInput=invalid;
        assert.equal(dates.run('normalizeRoadmapDate(dateInput)'),null,`${timezone}: ${invalid}`);
      }
      assert.equal(dates.run('validPortfolioBundle(bundle)'),true,timezone);
    }
  }finally{
    if(originalTimezone===undefined)delete process.env.TZ;
    else process.env.TZ=originalTimezone;
  }
  const snapshot=harness();
  const roadmap=snapshot.context.roadmapFixture;
  const fallback=JSON.parse(snapshot.run('JSON.stringify(FALLBACK)'));
  const metadata=JSON.parse(snapshot.run('JSON.stringify(FALLBACK_SNAPSHOT)'));
  const expectedObjectives=roadmap.objectives.map(o=>({id:o.id,definition:o.definition,keyResultCount:o.keyResults.length,
    epics:[...new Set(roadmap.keyResults.filter(k=>k.objective===o.id).flatMap(k=>k.epics))]}));
  assert.deepEqual(fallback.objectives,expectedObjectives,'Every fallback objective ID, label, count and epic set must match the snapshot');
  assert.deepEqual(fallback.baseline,{objectives:roadmap.objectives.length,keyResults:roadmap.keyResults.length,
    epics:Object.keys(roadmap.epics).length,features:Object.values(roadmap.epics).reduce((n,e)=>n+e.features.length,0)});
  assert.equal(fallback.objectives.reduce((n,o)=>n+o.keyResultCount,0),fallback.baseline.keyResults);
  assert.equal(metadata.date,roadmap.progressHistory.at(-1).date,'Date identifies retained evidence, not projection run time');
  assert.equal(metadata.date,roadmap.generatedAt,'Snapshot description and retained observations must agree');
  assert.deepEqual(metadata.planning,roadmap.planning);
  assert.equal(metadata.headlineKeyResultCount,roadmap.headlineKeyResults.length);
  snapshot.run('originalRenderBaseline(FALLBACK);originalRenderRoadmapFallback(FALLBACK);originalRenderNext(FALLBACK)');
  for(const [id,value] of Object.entries({'metric-objectives':fallback.baseline.objectives,'metric-krs':fallback.baseline.keyResults,
    'metric-epics':fallback.baseline.epics,'metric-features':fallback.baseline.features,'metric-headline-krs':metadata.headlineKeyResultCount,
    'roadmap-retained-measures':fallback.baseline.keyResults,'roadmap-baseline':metadata.planning.baseline,
    'roadmap-quarter':metadata.planning.evidenceQuarter,'roadmap-horizon':metadata.planning.horizon})){
    assert.equal(snapshot.elements.get(id).textContent,String(value),id);
    const html=fs.readFileSync('portfolio/index.html','utf8');
    assert.ok(html.includes('id="'+id+'">'+value+'<'),'Static '+id+' must match committed snapshot');
  }
  assert.equal(snapshot.elements.get('roadmap-relationship-list').children.length,roadmap.objectives.length);
  snapshot.run('originalRenderDeliveryOutlook(null)');
  assert.equal(snapshot.elements.get('delivery-outlook-grid').children.length,0,'Fallback cannot show seeded milestone narratives');
  assert.equal(snapshot.elements.get('delivery-outlook-focus').textContent,'Unavailable');
  assert.ok(snapshot.elements.get('roadmap-time-note').textContent.includes(metadata.date));
  assert.match(fallback.portfolioFocus.next.join(' '),/Current next actions are unavailable/);
  assert.doesNotMatch(JSON.stringify(fallback),/EDA-06/);
  const good = harness();
  assert.equal(good.run('validPortfolioBundle(bundle)'),true);
  await good.run('loadPortfolio()');
  assert.equal(good.requests.length,1);
  assert.match(good.requests[0].url,/portfolio-bundle\.json/);
  assert.equal(good.requests[0].options.cache,'no-store');
  assert.equal(good.errors.length,0);
  assert.ok(good.renders.some(([kind])=>kind==='roadmap'));
  for(const mutate of [
    b=>b.roadmap.sourceCommitment='b'.repeat(64),
    b=>b.roadmap.roadmapCommitment='b'.repeat(64),
    b=>b.dashboard.baseline.features++,
    b=>b.roadmap.generatedAt='2099-01-01',
    b=>b.roadmap.headlineKeyResults[0].epicContributions=[],
    b=>b.presentation.milestones[0].critical=['EP-99'],
    b=>b.presentation.deliveryFocus.epic='EP-99',
    b=>b.roadmap.epics['EP-01'].completionPercent=101,
    b=>b.dashboard.products[0].evidence=['PrivatePartner','secret-repo'].join('/'),
    b=>b.dashboard.products[0].versions={[['PrivatePartner','secret-repo'].join('/') ]:'v1'},
    b=>b.roadmap.epics['EP-01'].progressBasis='//s.internal',
    b=>b.presentation.deliveryFocus.copy='a'.repeat(40),
  ]) {
    const h=harness();mutate(h.context.bundle);
    await h.run('loadPortfolio()');
    assert.ok(h.errors.includes('sync-error'));
    assert.ok(h.renders.some(([kind])=>kind==='fallback'));
    assert.ok(!h.renders.some(([kind])=>kind==='roadmap'));
    assert.equal(h.renders.find(([kind])=>kind==='products')[1].products.length,0);
    assert.equal(h.requests.length,1,'must not fetch a separate stale roadmap');
  }
  const offline=harness();offline.context.fetch=async()=>{throw new Error('offline');};
  await offline.run('loadPortfolio()');
  assert.ok(offline.renders.some(([kind])=>kind==='fallback'));
  assert.equal(offline.elements.get('live-posture').textContent,'SNAPSHOT · LIVE TELEMETRY UNAVAILABLE');
  assert.equal(offline.elements.get('portability-state').textContent,'UNAVAILABLE');
  assert.equal(offline.elements.get('focus-state').textContent,'UNAVAILABLE');
  assert.equal(offline.elements.get('focus-state-detail').textContent,'Valid live bundle required');
  assert.match(offline.elements.get('focus-caption-text').textContent,/require a valid live bundle/);
  const staticHtml=fs.readFileSync('portfolio/index.html','utf8');
  assert.ok(staticHtml.includes('id="focus-state">UNAVAILABLE<'));
  assert.doesNotMatch(staticHtml,/EP-16 is the (?:active|current) delivery focus|EDA-06|GHE-07 is externally blocked/);
  assert.match(offline.run('DELIVERY_FOCUS.increment'),/unavailable/);
  assert.doesNotMatch(offline.run('JSON.stringify(DELIVERY_FOCUS)'),/EDA-06/);
  // A later failed refresh cannot retain the preceding live focus as fallback.
  good.context.fetch=async()=>{throw new Error('offline refresh');};
  good.run("DELIVERY_FOCUS.increment='STALE LIVE FOCUS'");
  await good.run('loadPortfolio()');
  assert.equal(good.run('DELIVERY_FOCUS.increment'),'Live telemetry unavailable');
  offline.context.fetch=async()=>({ok:true,json:async()=>offline.context.bundle});
  await offline.run('loadPortfolio()');
  assert.ok(!offline.shown.has('sync-error')&&!offline.shown.has('roadmap-map-error'),'Valid recovery must clear unavailable banners');
  assert.ok(offline.renders.some(([kind])=>kind==='roadmap'));
  const changed=harness();
  changed.context.bundle.presentation.deliveryFocus.increment='Next accepted increment';
  changed.context.bundle.roadmap.epics['EP-02'].completionPercent=50;
  await changed.run('loadPortfolio()');
  assert.equal(changed.run('DELIVERY_FOCUS.increment'),'Next accepted increment');
  assert.equal(changed.renders.find(([kind])=>kind==='roadmap')[1].epics['EP-02'].completionPercent,50);
  // Publication freshness is independent of the older accepted score assessment.
  for(const [offset,expected] of [[-3_600_000,true],[-3_601_000,false],[300_000,true],[301_000,false]]){
    const h=harness();h.context.bundle.dashboard.generatedAt=new Date(h.now()+offset).toISOString().replace('.000Z','Z');
    assert.equal(h.run('portfolioFeedIsFresh(bundle.dashboard)'),expected,`publication offset ${offset}`);
    await h.run('loadPortfolio()');
    assert.equal(h.shown.has('sync-error'),!expected,`stale/future rejection ${offset}`);
    assert.equal(h.run('dashboardState===FALLBACK'),!expected);
    if(!expected)assert.equal(h.elements.get('live-updated').textContent,'Unavailable');
  }
  assert.ok(staticHtml.includes('id="live-updated"'));
  assert.ok(staticHtml.includes('id="live-checked"'));
  assert.ok(staticHtml.includes('LAST SCORE ASSESSMENT'));
  assert.ok(!staticHtml.includes('LAST RECALCULATED'));

  const scheduled=harness();
  await scheduled.emit('DOMContentLoaded');
  assert.equal(scheduled.requests.length,1,'Page load requests current evidence');
  assert.equal(scheduled.timers.size,1,'Only one refresh timer remains after a completed request');
  const renderedCount=scheduled.renders.length;
  await scheduled.advance(59_999);assert.equal(scheduled.requests.length,1);
  await scheduled.advance(1);assert.equal(scheduled.requests.length,2,'Visible page refreshes after one minute');
  assert.equal(scheduled.renders.length,renderedCount,'Unchanged data does not replace live DOM');
  scheduled.context.bundle.dashboard.generatedAt=new Date(scheduled.now()).toISOString().replace('.000Z','Z');
  await scheduled.advance(60_000);
  assert.equal(scheduled.renders.length,renderedCount,'A newer publication time alone does not rebuild the roadmap');
  assert.equal(scheduled.elements.get('live-updated').textContent,scheduled.run('fmtDate(bundle.dashboard.generatedAt)'));
  scheduled.context.bundle.roadmap.epics['EP-02'].completionPercent=50;
  await scheduled.advance(60_000);
  assert.equal(scheduled.renders.filter(([kind])=>kind==='roadmap').at(-1)[1].epics['EP-02'].completionPercent,50,'Scheduled refresh renders accepted changed scores');
  const beforeHidden=scheduled.requests.length;
  scheduled.context.document.visibilityState='hidden';await scheduled.emit('visibilitychange');
  assert.equal(scheduled.timers.size,0,'Hidden page pauses the refresh timer');
  await scheduled.advance(300_000);await scheduled.emit('online','window');
  assert.equal(scheduled.requests.length,beforeHidden,'Hidden page makes no timer or online-event requests');
  scheduled.context.document.visibilityState='visible';await scheduled.emit('visibilitychange');
  assert.equal(scheduled.requests.length,beforeHidden+1,'Returning to the page checks immediately');
  await scheduled.emit('online','window');
  assert.equal(scheduled.requests.length,beforeHidden+2,'Connectivity recovery checks immediately');
  await scheduled.emit('DOMContentLoaded');
  assert.equal(scheduled.requests.length,beforeHidden+2,'Duplicate startup cannot create another loop');
  assert.equal(scheduled.timers.size,1);

  const initiallyHidden=harness();initiallyHidden.context.document.visibilityState='hidden';
  await initiallyHidden.emit('DOMContentLoaded');await initiallyHidden.advance(120_000);
  assert.equal(initiallyHidden.requests.length,0);
  initiallyHidden.context.document.visibilityState='visible';await initiallyHidden.emit('visibilitychange');
  assert.equal(initiallyHidden.requests.length,1,'A page loaded in the background starts on first visibility');

  const retry=harness(),availableFetch=retry.context.fetch;
  retry.context.fetch=async(...args)=>{retry.requests.push({url:args[0]});throw new Error('offline');};
  await retry.emit('DOMContentLoaded');
  assert.equal(retry.run('dashboardState===FALLBACK'),true);
  assert.match(retry.elements.get('live-refresh-status').textContent,/retrying every minute/);
  retry.context.fetch=availableFetch;await retry.advance(60_000);
  assert.equal(retry.requests.length,2,'Failed initial fetch is retried without a manual reload');
  assert.equal(retry.run('dashboardState===FALLBACK'),false);
  assert.equal(retry.shown.has('sync-error'),false);
  assert.equal(retry.elements.get('live-checked').textContent,retry.run('fmtDate(new Date().toISOString())'));
  retry.context.document.visibilityState='hidden';await retry.emit('visibilitychange');await retry.advance(7_200_000);
  retry.context.document.visibilityState='visible';await retry.emit('visibilitychange');
  assert.equal(retry.run('dashboardState===FALLBACK'),true,'An old publication cannot reappear as live on resume');
  retry.context.bundle.dashboard.generatedAt=new Date(retry.now()).toISOString().replace('.000Z','Z');
  await retry.advance(60_000);
  assert.equal(retry.run('dashboardState===FALLBACK'),false,'A resumed publisher restores live status automatically');

  // Both headers and the complete JSON body stay inside the timeout. Concurrent
  // online/visibility/manual triggers share the one pending request and recover.
  for(const stage of ['headers','body']){
    const h=harness(),workingFetch=h.context.fetch;
    h.context.fetch=(url,options)=>{
      h.requests.push({url,options});
      const pending=()=>new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('aborted')),{once:true}));
      return stage==='headers'?pending():Promise.resolve({ok:true,json:pending});
    };
    await h.emit('DOMContentLoaded');
    const one=h.run('loadPortfolio()'),two=h.run('loadPortfolio()');
    assert.equal(one,two,'Concurrent triggers share the exact pending promise');
    await h.emit('online','window');await h.emit('visibilitychange');
    assert.equal(h.requests.length,1,`No overlapping ${stage} request`);
    await h.advance(4_999);assert.equal(h.run('dashboardState===FALLBACK'),false);
    await h.advance(1);await one;
    assert.equal(h.requests[0].options.signal.aborted,true,`${stage} deadline aborts the response`);
    assert.equal(h.run('dashboardState===FALLBACK'),true,`${stage} timeout clears the live claim`);
    assert.equal(h.run('portfolioLoadPromise'),null,'Timeout releases the single-flight guard');
    h.context.fetch=workingFetch;await h.advance(60_000);
    assert.equal(h.requests.length,2,`Retry follows the ${stage} timeout`);
    assert.equal(h.run('dashboardState===FALLBACK'),false);
  }

  // Initial unavailable/stale loads have no preceding live view to retain. User
  // interaction with the fallback still belongs to the current view on recovery.
  for(const failure of ['offline','stale']){
    const h=harness({realRendering:true}),workingFetch=h.context.fetch;
    if(failure==='offline')h.context.fetch=async()=>{throw new Error('offline startup');};
    else h.context.bundle.dashboard.generatedAt=new Date(h.now()-3_601_000).toISOString().replace('.000Z','Z');
    await h.emit('DOMContentLoaded');
    assert.equal(h.run('dashboardState===FALLBACK'),true);
    const list=h.elements.get('roadmap-relationship-list');
    const objective=()=>list.querySelectorAll('[data-roadmap-key]').find(item=>item.dataset.roadmapKey==='O6');
    const fallbackObjective=objective();fallbackObjective.open=true;
    fallbackObjective.querySelector('summary').focus();
    await h.advance(60_000);
    assert.equal(objective(),fallbackObjective,'Another unavailable check retains fallback interaction');
    assert.equal(h.context.document.activeElement,fallbackObjective.querySelector('summary'));
    h.context.fetch=workingFetch;
    h.context.bundle.dashboard.generatedAt=new Date(h.now()).toISOString().replace('.000Z','Z');
    await h.advance(60_000);
    assert.equal(h.run('dashboardState===FALLBACK'),false);
    assert.equal(objective().open,true,`${failure} startup recovery preserves fallback expansion`);
    assert.equal(h.context.document.activeElement,objective().querySelector('summary'),`${failure} startup recovery preserves current summary focus`);
    assert.equal(h.context.document.activeElement.focusOptions.preventScroll,true);
  }

  // Use the real renderer to verify stable controls, expansion, active filtering
  // and keyboard focus across an automatic content update and outage recovery.
  const view=harness({realRendering:true});await view.emit('DOMContentLoaded');
  const host=view.elements.get('roadmap-relationship-list');
  const detail=key=>host.querySelectorAll('[data-roadmap-key]').find(item=>item.dataset.roadmapKey===key);
  const firstObjective=detail('O6'),firstHeadline=detail('O6-HKR1');
  const copilotNotes=()=>host.querySelectorAll('p').filter(p=>p.textContent?.includes('Microsoft 365 Copilot'));
  const assertCopilotPlacement=()=>{
    const [note,...duplicates]=copilotNotes();
    assert.ok(note&&duplicates.length===0,'Exactly one Copilot milestone belongs in the roadmap tree');
    assert.equal(note.textContent,'In progress: IPW agent integration with Microsoft 365 Copilot.');
    assert.equal(note.closest('.roadmap-epic-card').querySelector('.roadmap-epic-id').textContent,'EP-16');
    assert.equal(note.closest('[data-roadmap-key]').dataset.roadmapKey,'O6-HKR1');
  };
  assertCopilotPlacement();
  firstObjective.open=true;firstHeadline.open=true;
  view.filters.find(button=>button.dataset.roadmapFilter==='active').onclick();
  firstHeadline.querySelector('summary').focus();
  await view.advance(60_000);
  assert.equal(detail('O6'),firstObjective,'Identical data retains DOM identity and focus');
  view.context.bundle.roadmap.epics['EP-16'].progressBasis+=' Updated bounded evidence.';
  await view.advance(60_000);
  assert.notEqual(detail('O6'),firstObjective,'Changed accepted evidence is rendered');
  assertCopilotPlacement();
  assert.equal(detail('O6').open,true);assert.equal(detail('O6-HKR1').open,true);
  assert.equal(view.filters.find(button=>button.getAttribute('aria-pressed')==='true').dataset.roadmapFilter,'active');
  assert.equal(view.context.document.activeElement,detail('O6-HKR1').querySelector('summary'));
  assert.equal(view.context.document.activeElement.focusOptions.preventScroll,true);
  assert.equal(view.elements.get('live-updated').textContent,view.run('fmtDate(bundle.dashboard.generatedAt)'));
  assert.equal(view.elements.get('delivery-outlook-updated').textContent,view.run('fmtDate(bundle.roadmap.generatedAt)'),'Assessment date stays separate from publication time');
  const productGrid=view.elements.get('product-grid');
  const storefront=()=>productGrid.querySelectorAll('.product-card').find(item=>item.href==='/storefront/');
  const firstStorefront=storefront();firstStorefront.focus();
  view.context.bundle.roadmap.epics['EP-16'].progressBasis+=' Further accepted evidence.';
  await view.advance(60_000);
  assert.equal(storefront(),firstStorefront,'Roadmap-only updates leave product links intact');
  assert.equal(view.context.document.activeElement,firstStorefront);
  view.context.bundle.dashboard.products[0].state='Defined with reviewed scope';
  await view.advance(60_000);
  assert.notEqual(storefront(),firstStorefront,'Changed product evidence updates its cards');
  assert.equal(view.context.document.activeElement,storefront(),'Product updates preserve focus on the same link');
  assert.equal(storefront().focusOptions.preventScroll,true);
  detail('O6-HKR1').querySelector('summary').focus();
  const viewFetch=view.context.fetch;view.context.fetch=async()=>{throw new Error('offline');};
  await view.advance(60_000);
  detail('O6').open=false;
  detail('O3').open=true;
  const outsideFocus=view.makeElement('a');outsideFocus.focus();
  await view.advance(60_000);
  assert.equal(detail('O6').open,false,'Unavailable polling preserves a user-collapsed fallback objective');
  assert.equal(detail('O3').open,true,'Unavailable polling preserves a user-expanded fallback objective');
  view.context.fetch=viewFetch;await view.advance(60_000);
  assert.equal(detail('O6').open,false,'Recovery honors objective collapse during the outage');
  assert.equal(detail('O3').open,true,'Recovery honors objective expansion during the outage');
  assert.equal(detail('O6-HKR1').open,true,'Recovery retains nested live detail state absent from fallback');
  assert.equal(view.context.document.activeElement,outsideFocus,'Recovery must not steal focus from outside the roadmap');
  assert.equal(view.filters.find(button=>button.getAttribute('aria-pressed')==='true').dataset.roadmapFilter,'active');
  console.log('Portfolio bundle: atomic validation, freshness boundaries, automatic refresh, hidden/online recovery, timed retries, single-flight and view preservation PASS');
})().catch(error=>{console.error(error);process.exitCode=1;});
