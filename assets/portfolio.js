const PORTFOLIO_BUNDLE_URL='https://raw.githubusercontent.com/InfrastructureProductWorks/infrastructureproductworks.github.io/telemetry/portfolio-live/data/portfolio-bundle.json';
const PORTFOLIO_REFRESH_MS=60_000;
// The publisher runs every 15 minutes; allow delayed runs without presenting a stopped feed as live.
const PORTFOLIO_MAX_AGE_MS=60*60_000;
const PORTFOLIO_FUTURE_SKEW_MS=5*60_000;
let portfolioLoadPromise=null,portfolioRefreshTimer=null,portfolioRefreshStarted=false;
let renderedPortfolioFingerprint=null,renderedProductFingerprint=null,retainedRoadmapView=null;
let dashboardState=null;
const STAGE_NAMES=['Define','Build','Validate','Integrate','Operationalize'];
const PRODUCT_CONTRACT=[
  {id:'storefront',name:'Storefront',role:'Experience'},
  {id:'guard',name:'IaaP Guard',role:'Validate'},
  {id:'forge',name:'IaaP Forge',role:'Construct'},
  {id:'console',name:'IaaP Console',role:'Review'},
  {id:'assurance',name:'IaaP Assurance',role:'Assure'},
  {id:'crossplane',name:'Crossplane Control Plane',role:'Reconcile'}
];
const NORTHSTAR_PRODUCT={
  id:'northstar-signal',
  name:'Northstar Signal',
  role:'Lead',
  stageIndex:3,
  state:'Synthetic decision workspace and bounded R1 and C1 implementation',
  status:'VALIDATING',
  evidence:'Deterministic OKR checks, synthetic traceability, bounded resource accounting and current-source admission contract validation. Installed consumer activation and live authority remain gated.',
  nextMilestone:'Complete product extraction, independent consumer cutover and evidence-bound admission; qualify operational identity and outcome evidence without widening authority.',
  href:'/northstar-signal/',
  versions:{demo:'synthetic'},
  source:{repository:'InfrastructureProductWorks/infrastructureproductworks.github.io',revision:null,mode:'website-owned-main'}
};
const FOCUS_CONTRACT={closedEpic:'EP-07',activeEpic:'EP-08',activeLabel:'GitHub Enterprise Server and restricted-network portability'};
const OFFLINE_DELIVERY_FOCUS={epic:'EP-16',title:'Live delivery focus unavailable',increment:'Live telemetry unavailable',copy:'The dated roadmap summary is retained below. Current delivery focus and next actions require a valid live bundle.'};
let DELIVERY_FOCUS={...OFFLINE_DELIVERY_FOCUS};
const FALLBACK_SNAPSHOT={"date":"2026-10-14","headlineKeyResultCount":21,"planning":{"baseline":"October 11, 2026","evidenceQuarter":"Q4 2026","horizon":"September 2026 through August 2027","timingNote":"Quarter labels show when planning or evidence was recorded. They are not delivery commitments unless the roadmap explicitly says so."}};
const BASELINE={objectives:9,keyResults:72,epics:23,features:221};
let DELIVERY_OUTLOOK_MILESTONES=[
  {
    id:'core-v1',
    label:'IPW Core v1',
    planningWindow:'November 2026',
    summary:'Feature-complete bounded product system with connected experience, evidence integrity, isolation contracts and change-readiness handoffs.',
    epics:['EP-01','EP-03','EP-07','EP-16','EP-18','EP-19'],
    critical:['EP-16','EP-18','EP-19']
  },
  {
    id:'pilot-ready',
    label:'Organization-hosted / Validation Ready',
    planningWindow:'Q1–Q2 2027',
    summary:'Organization-controlled identity, execution, foundation, security and operational evidence validated in an authorized environment.',
    epics:['EP-04','EP-05','EP-08','EP-09','EP-10','EP-11','EP-12','EP-13','EP-14','EP-15','EP-18','EP-22'],
    critical:['EP-04','EP-08','EP-10','EP-11']
  },
  {
    id:'operational-readiness',
    label:'Operational Readiness Candidate',
    planningWindow:'Q3 2027',
    summary:'Support, recovery, security, cost, portability and customer evidence assembled for an explicit release, hold or stop decision.',
    epics:['EP-06'],
    critical:['EP-06']
  }
];
const STATUS_BY_STAGE={1:'DEFINING',2:'BUILDING',3:'VALIDATING',4:'INTEGRATING',5:'OPERATIONALIZING'};
const AUTHORITY_NOTICE='Engineering and roadmap telemetry only. No production, pilot, deployment, approval, commercialization, cloud, or risk-acceptance authority is implied.';
const LIVE_SCOPE='sanitized-product-owned-live-portfolio-telemetry';
const LIVE_AGGREGATION='scheduled-protected-main-product-status-contracts';
const PUBLIC_EVIDENCE_REPOSITORY='InfrastructureProductWorks/infrastructureproductworks.github.io';
const FALLBACK={
  schemaVersion:'portfolio-dashboard/v2',
  generatedAt:null,
  posture:'CONTINUE_VALIDATION',
  baseline:BASELINE,
  portfolioFocus:{
    closedEpic:'EP-07',
    activeEpic:'EP-08',
    activeLabel:'GitHub Enterprise Server and restricted-network portability',
    next:['Current next actions are unavailable while live telemetry is unavailable or invalid.']
  },
  stageModel:STAGE_NAMES,
  objectives:[{"id":"O1","definition":"Preserve trustworthy evidence and release integrity","keyResultCount":3,"epics":["EP-01"]},{"id":"O2","definition":"Validate evaluator value without widening authority","keyResultCount":3,"epics":["EP-02","EP-03"]},{"id":"O3","definition":"Prove one minimum multi-cloud foundation safely and reversibly","keyResultCount":31,"epics":["EP-04","EP-09","EP-10","EP-11","EP-12","EP-13","EP-21","EP-14","EP-15","EP-22"]},{"id":"O4","definition":"Prepare customer-hosted planning and operational decisions","keyResultCount":12,"epics":["EP-05","EP-03","EP-06","EP-10","EP-11","EP-13","EP-21","EP-14","EP-15","EP-19","EP-20"]},{"id":"O5","definition":"Make the portfolio installable and portable in customer-controlled enterprise environments","keyResultCount":6,"epics":["EP-07","EP-08"]},{"id":"O6","definition":"Connect the product experience without widening execution authority","keyResultCount":4,"epics":["EP-16","EP-20"]},{"id":"O7","definition":"Prepare evidence-gated AI-assisted and agent-operated evolution","keyResultCount":3,"epics":["EP-17"]},{"id":"O8","definition":"Establish verifiable multi-customer isolation","keyResultCount":4,"epics":["EP-18"]},{"id":"O9","definition":"Align cloud-product investment and execution to evidence-backed division outcomes","keyResultCount":6,"epics":["EP-23"]}],
  products:[]
};
function text(id,value){const target=document.getElementById(id);if(target)target.textContent=String(value??'')}
function node(tag,className,value){const n=document.createElement(tag);if(className)n.className=className;if(value!==undefined)n.textContent=String(value);return n}
function safePath(value){return typeof value==='string'&&value.startsWith('/')&&!value.startsWith('//')&&!value.includes('\\')&&!/[\r\n\t]/.test(value)?value:'#'}
function object(value){return value!==null&&typeof value==='object'&&!Array.isArray(value)}
function boundedText(value){return typeof value==='string'&&value.trim()!==''&&!/[\r\n\t]/.test(value)}
function exactKeys(value,keys){return object(value)&&Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key))}
function validDate(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(`${value}T00:00:00Z`))&&new Date(`${value}T00:00:00Z`).toISOString().slice(0,10)===value}
function validTimestamp(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString()===value.replace('Z','.000Z')}
function validVersions(value){return object(value)&&Object.entries(value).every(([key,version])=>boundedText(key)&&boundedText(version))}
function validPositiveInteger(value){return Number.isInteger(value)&&value>0}
function validObjective(item){
  return exactKeys(item,['id','definition','keyResultCount','epics'])
    &&/^O[1-9][0-9]*$/.test(item.id)
    &&boundedText(item.definition)
    &&validPositiveInteger(item.keyResultCount)
    &&Array.isArray(item.epics)&&item.epics.length>0
    &&item.epics.every(epic=>/^EP-[0-9]{2}$/.test(epic))
    &&new Set(item.epics).size===item.epics.length;
}
function validDashboard(data){
  const baseline=data?.baseline,focus=data?.portfolioFocus,source=data?.source;
  const topKeys=['schemaVersion','generatedAt','posture','authorityNotice','source','baseline','portfolioFocus','stageModel','objectives','products'];
  const metrics=['objectives','keyResults','epics','features'];
  const objectives=Array.isArray(data?.objectives)?data.objectives:[];
  const objectiveIds=objectives.map(item=>item?.id);
  const epicIds=objectives.flatMap(item=>Array.isArray(item?.epics)?item.epics:[]);
  return exactKeys(data,topKeys)
    &&data.schemaVersion==='portfolio-dashboard/v2'
    &&validTimestamp(data.generatedAt)
    &&data.posture==='CONTINUE_VALIDATION'&&data.authorityNotice===AUTHORITY_NOTICE
    &&(
      exactKeys(source,['roadmap','roadmapBaseline','scope','aggregation','repository','commitment'])
      ||exactKeys(source,['roadmap','roadmapBaseline','scope','aggregation','repository','commitment','roadmapCommitment'])
    )
    &&source.roadmap==='public-portfolio-roadmap'
    &&validDate(source.roadmapBaseline)
    &&source.scope===LIVE_SCOPE
    &&source.aggregation===LIVE_AGGREGATION
    &&source.repository===PUBLIC_EVIDENCE_REPOSITORY
    &&/^[0-9a-f]{64}$/.test(source.commitment)
    &&(!Object.hasOwn(source,'roadmapCommitment')||/^[0-9a-f]{64}$/.test(source.roadmapCommitment))
    &&exactKeys(baseline,metrics)
    &&metrics.every(key=>validPositiveInteger(baseline[key]))
    &&baseline.features>=baseline.epics
    &&exactKeys(focus,['closedEpic','activeEpic','activeLabel','next'])
    &&focus.closedEpic===FOCUS_CONTRACT.closedEpic
    &&focus.activeEpic===FOCUS_CONTRACT.activeEpic
    &&focus.activeLabel===FOCUS_CONTRACT.activeLabel
    &&Array.isArray(focus.next)&&focus.next.length>0&&focus.next.every(boundedText)
    &&Array.isArray(data.stageModel)&&data.stageModel.length===STAGE_NAMES.length
    &&data.stageModel.every((stage,index)=>stage===STAGE_NAMES[index])
    &&objectives.length===baseline.objectives
    &&objectives.length>0&&objectives.every(validObjective)
    &&new Set(objectiveIds).size===objectiveIds.length
    &&objectives.reduce((total,item)=>total+item.keyResultCount,0)===baseline.keyResults
    &&new Set(epicIds).size===baseline.epics
    &&new Set(epicIds).has(focus.closedEpic)
    &&new Set(epicIds).has(focus.activeEpic)
    &&Array.isArray(data.products)&&data.products.length===PRODUCT_CONTRACT.length
    &&data.products.every((item,index)=>{
      const expected=PRODUCT_CONTRACT[index];
      const productSource=item?.source;
      const isAssurance=item?.id==='assurance';
      return exactKeys(item,['id','name','role','stageIndex','state','status','evidence','nextMilestone','href','versions','source'])
      &&item.id===expected.id&&item.name===expected.name&&item.role===expected.role
      &&boundedText(item.state)&&boundedText(item.status)&&boundedText(item.evidence)
      &&boundedText(item.nextMilestone)&&Number.isInteger(item.stageIndex)
      &&item.stageIndex>=1&&item.stageIndex<=STAGE_NAMES.length
      &&item.status===STATUS_BY_STAGE[item.stageIndex]&&item.href===`/${item.id}/`
      &&validVersions(item.versions)
      &&exactKeys(productSource,['product','commitment','mode'])
      &&productSource.product===expected.id
      &&(
        productSource.mode==='product-owned-main'&&typeof productSource.commitment==='string'&&/^[0-9a-f]{64}$/.test(productSource.commitment)
        ||(isAssurance&&productSource.mode==='bounded-snapshot'&&productSource.commitment===null)
      );
    });
}
function fmtDate(value){
  if(!value)return 'Repository-backed';
  if(/^\d{4}-\d{2}-\d{2}$/.test(value)){
    const [year,month,day]=value.split('-').map(Number);
    return new Date(year,month-1,day).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
  }
  const d=new Date(value);if(Number.isNaN(d.valueOf()))return String(value);
  return d.toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
}
function shortSha(value){return typeof value==='string'&&value.length>=7?value.slice(0,7):'snapshot'}
function renderBaseline(data){text('metric-objectives',data.baseline.objectives);text('metric-krs',data.baseline.keyResults);text('roadmap-retained-measures',data.baseline.keyResults);text('metric-epics',data.baseline.epics);text('metric-features',data.baseline.features);text('live-posture',String(data.posture||'').replaceAll('_',' '));text('live-updated',fmtDate(data.generatedAt));text('focus-id',DELIVERY_FOCUS.epic);text('focus-title',DELIVERY_FOCUS.title);text('focus-increment',DELIVERY_FOCUS.increment);text('focus-copy',DELIVERY_FOCUS.copy);text('focus-state','ACTIVE');text('focus-state-detail','Current engineering increment');text('focus-caption-text',`${DELIVERY_FOCUS.epic} is the live delivery focus. ${data.portfolioFocus.activeEpic} is the live portability track; acceptance remains evidence-gated.`);text('portability-id',data.portfolioFocus.activeEpic);text('portability-title',data.portfolioFocus.activeLabel);text('portability-accepted','GHE-06 bounded accepted');const blocked=(data.portfolioFocus.next||[]).some(item=>item.toLowerCase().includes('ghe-07')&&item.toLowerCase().includes('externally blocked'));text('portability-state',blocked?'EXTERNALLY BLOCKED':'ACTIVE TRACK');text('portability-copy',blocked?'Waiting on an authorized live GHES/organization-controlled GitHub target.':'Live customer-runner and GHES acceptance remains gated on authorized target evidence.');text('portability-note',blocked?'Not an unfinished synthetic engineering issue.':'Live target evidence remains required before support can be claimed.');}
function roadmapStatusClass(group){return ['active','accepted','gated','documentation','future','planned'].includes(group)?` status-${group}`:' status-planned'}
function metaPill(value,group){const span=node('span',`roadmap-meta-pill${roadmapStatusClass(group)}`,value);return span}
function bindRoadmapControls(host,{filtersEnabled=true}={}){
  const filters=[...document.querySelectorAll('[data-roadmap-filter]')];
  filters.forEach(button=>{
    const selected=button.dataset.roadmapFilter==='all';
    button.disabled=!filtersEnabled;
    button.setAttribute('aria-disabled',String(!filtersEnabled));
    button.setAttribute('aria-pressed',String(selected));
    button.classList.toggle('active',selected);
    if(!filtersEnabled){button.onclick=null;return;}
    button.onclick=()=>{
      filters.forEach(b=>{
        const active=b===button;
        b.classList.toggle('active',active);
        b.setAttribute('aria-pressed',String(active));
      });
      const value=button.dataset.roadmapFilter;
      host.querySelectorAll('.roadmap-objective').forEach(objective=>{
        const headlines=[...objective.querySelectorAll('.roadmap-headline-kr')];
        if(value==='all'){
          objective.hidden=false;
          headlines.forEach(headline=>{
            headline.hidden=false;
            headline.querySelectorAll('.roadmap-epic-card').forEach(epic=>{epic.hidden=false;});
          });
          return;
        }
        let descendantMatch=false;
        headlines.forEach(headline=>{
          let epicMatch=false;
          headline.querySelectorAll('.roadmap-epic-card').forEach(epic=>{
            const match=epic.dataset.group===value;
            epic.hidden=!match;
            epicMatch=epicMatch||match;
          });
          const match=headline.dataset.group===value||epicMatch;
          headline.hidden=!match;
          descendantMatch=descendantMatch||match;
        });
        objective.hidden=objective.dataset.group!==value&&!descendantMatch;
      });
    };
  });
  const expand=document.getElementById('roadmap-expand-all');
  if(expand)expand.onclick=()=>{
    host.querySelectorAll('.roadmap-objective:not([hidden])').forEach(objective=>{
      objective.open=true;
      objective.querySelectorAll('details').forEach(child=>child.open=true);
    });
  };
  const collapse=document.getElementById('roadmap-collapse-all');if(collapse)collapse.onclick=()=>host.querySelectorAll('details').forEach(d=>d.open=false);
}
function renderRoadmapFallback(data){
  const host=document.getElementById('roadmap-relationship-list');if(!host)return;host.replaceChildren();
  text('roadmap-baseline',FALLBACK_SNAPSHOT.planning.baseline);
  text('roadmap-quarter',FALLBACK_SNAPSHOT.planning.evidenceQuarter);
  text('roadmap-horizon',FALLBACK_SNAPSHOT.planning.horizon);
  text('roadmap-time-note',`Committed roadmap snapshot dated ${FALLBACK_SNAPSHOT.date}. Live relationship details are unavailable; no current relationship is inferred.`);
  text('metric-headline-krs',FALLBACK_SNAPSHOT.headlineKeyResultCount);
  (data.objectives||[]).forEach(o=>{
    const details=node('details','roadmap-objective fallback-objective');details.dataset.roadmapKey=o.id;
    const summary=node('summary','roadmap-objective-summary');
    const copy=node('div','roadmap-objective-copy');copy.append(node('span','roadmap-id',o.id),node('strong','',o.definition));
    const meta=node('div','roadmap-objective-meta');meta.append(node('span','roadmap-meta-pill','Relationship data unavailable'),node('span','roadmap-meta-pill',`${o.keyResultCount} KRs`));
    summary.append(copy,meta);details.append(summary,node('p','roadmap-fallback-copy','Detailed KR-to-Epic mapping is temporarily unavailable. No relationship is being inferred.'));
    host.append(details);
  });
  bindRoadmapControls(host,{filtersEnabled:false});
}
function headlineRollup(headline,krById){
  const measures=headline.measures.map(id=>krById.get(id)).filter(Boolean);
  const epicIds=[...new Set(measures.flatMap(k=>k.epics||[]))];
  const groups=[...new Set(measures.map(k=>k.group))];
  const group=groups.length===1?groups[0]:(groups.includes('gated')?'gated':groups.includes('active')?'active':groups.includes('documentation')?'documentation':groups.includes('future')?'future':groups.includes('planned')?'planned':'accepted');
  const statuses=[...new Set(measures.map(k=>k.status))];
  const times=[...new Set(measures.map(k=>k.time))];
  return {measures,epicIds,group,status:statuses.length===1?statuses[0]:'Mixed evidence state',time:times.length===1?times[0]:'Multiple evidence periods'};
}
function headlineGroup(measures){
  const groups=new Set(measures.map(m=>m.group));
  if(groups.has('gated'))return 'gated';
  if(groups.has('active'))return 'active';
  if(groups.has('documentation'))return 'documentation';
  if(groups.size===1&&groups.has('accepted'))return 'accepted';
  if(groups.has('planned'))return 'planned';
  return 'future';
}
function headlineStatus(group){
  return ({active:'In progress',accepted:'Accepted / bounded',gated:'Conditional / gated',documentation:'Documentation-first',planned:'Planned',future:'Future / evidence-gated'})[group]||'Planned';
}
function headlineTime(measures){
  const values=[...new Set(measures.map(m=>m.time).filter(Boolean))];
  return values.length===1?values[0]:'Mixed timing · see measures';
}
function pctMean(values){return values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):0}
function progressBar(percent,label){
  const wrap=node('div','okr-progress');
  const head=node('div','okr-progress-head');head.append(node('strong','',`${percent}% complete`),node('span','',label));
  const track=node('div','okr-progress-track');const fill=node('span','okr-progress-fill');fill.style.width=`${percent}%`;track.append(fill);wrap.append(head,track);return wrap;
}
function strategicEpicIds(h,measureById){return [...new Set(h.measures.flatMap(id=>(measureById.get(id)||{epics:[]}).epics))]}
function strategicContributionMap(h){return new Map((h.epicContributions||[]).map(edge=>[edge.epic,edge.description]))}
function renderRoadmapRelationships(data){
  const host=document.getElementById('roadmap-relationship-list');if(!host)return;host.replaceChildren();
  text('roadmap-baseline',data.planning.baseline);text('roadmap-quarter',data.planning.evidenceQuarter);text('roadmap-horizon',data.planning.horizon);text('roadmap-time-note',data.planning.timingNote);text('metric-headline-krs',data.headlineKeyResults.length);
  const measureById=new Map(data.keyResults.map(k=>[k.id,k])),headlineById=new Map(data.headlineKeyResults.map(h=>[h.id,h])),epicById=data.epics;
  data.objectives.forEach(o=>{
    const strategic=o.headlineKeyResults.map(id=>headlineById.get(id)).filter(Boolean);
    const objectiveEpicIds=[...new Set(strategic.flatMap(h=>strategicEpicIds(h,measureById)))];
    const objectivePct=pctMean(objectiveEpicIds.map(id=>epicById[id].completionPercent));
    const details=node('details','roadmap-objective');details.dataset.group=o.group;details.dataset.roadmapKey=o.id;
    const summary=node('summary','roadmap-objective-summary');
    const left=node('div','roadmap-objective-copy');left.append(node('span','roadmap-id',o.id),node('strong','',o.definition),progressBar(objectivePct,`${objectiveEpicIds.length} unique contributing Epics`));
    const meta=node('div','roadmap-objective-meta');meta.append(metaPill(o.status,o.group),node('span','roadmap-time-pill',o.time),node('span','roadmap-count-pill',`${strategic.length} strategic KRs`));
    summary.append(left,meta);details.append(summary);
    const body=node('div','roadmap-objective-body');
    const headlineList=node('div','roadmap-headline-list');
    strategic.forEach(h=>{
      const measures=h.measures.map(id=>measureById.get(id)).filter(Boolean),group=headlineGroup(measures),epicIds=strategicEpicIds(h,measureById),contributionByEpic=strategicContributionMap(h),pct=pctMean(epicIds.map(id=>epicById[id].completionPercent));
      const hDetails=node('details','roadmap-headline-kr');hDetails.dataset.group=group;hDetails.dataset.roadmapKey=h.id;
      const hSummary=node('summary','roadmap-headline-summary');
      const hCopy=node('div','roadmap-headline-copy');hCopy.append(node('span','roadmap-headline-id',h.id.replace(/^O\d+-/,'').replace('HKR','KR ')),node('strong','',h.title),progressBar(pct,`${epicIds.length} contributing Epic${epicIds.length===1?'':'s'}`));
      const hMeta=node('div','roadmap-headline-meta');hMeta.append(metaPill(headlineStatus(group),group),node('span','roadmap-time-pill',headlineTime(measures)));
      hSummary.append(hCopy,hMeta);hDetails.append(hSummary);
      const hBody=node('div','roadmap-headline-body');hBody.append(node('small','roadmap-contrib-label','CONTRIBUTING EPICS'));
      const epicGrid=node('div','roadmap-epic-grid');
      epicIds.forEach(epicId=>{
        const ep=epicById[epicId];const card=node('article','roadmap-epic-card');card.dataset.group=ep.group;
        const top=node('div','roadmap-epic-top');const title=node('div');title.append(node('span','roadmap-epic-id',ep.id),node('h4','',ep.title));
        const badges=node('div','roadmap-epic-badges');badges.append(node('span','roadmap-percent-pill',`${ep.completionPercent}%`),metaPill(ep.status,ep.group),node('span','roadmap-time-pill',ep.time));
        const contribution=node('div','roadmap-epic-contribution');contribution.append(node('small','','CONTRIBUTION TO THIS KR'),node('p','',contributionByEpic.get(epicId)));
        // This editorial milestone describes planned scope, separate from the evidence feed.
        if(o.id==='O6'&&h.id==='O6-HKR1'&&epicId==='EP-16'){
          contribution.append(node('p','','Planned milestone: IPW agent in Microsoft 365 Copilot.'));
        }
        top.append(title,badges);card.append(top,contribution,progressBar(ep.completionPercent,'Epic completion'),node('p','roadmap-epic-progress',ep.progress),node('p','roadmap-progress-basis',ep.progressBasis));
        // Planning-only cross-product visibility. These labels do not alter source evidence or progress.
        const governanceScope={
          'EP-04':['Crossplane','Versioned foundation package and authorized execution boundary'],
          'EP-05':['Policy as Code','Policy lifecycle, exceptions and approval controls'],
          'EP-06':['Flux','Optional GitOps reconciliation adapter'],
          'EP-10':['Policy as Code','Native policy enforcement and fail-closed admission'],
          'EP-13':['Policy as Code','Runtime policy evidence and drift observation'],
          'EP-22':['Crossplane','Domain capability and identity binding']
        };
        if((o.id==='O3'||o.id==='O4')&&Object.hasOwn(governanceScope,epicId)){
          const [technology,gate]=governanceScope[epicId];
          const note=node('div','roadmap-epic-contribution');
          note.append(node('small','','UNIFIED GOVERNANCE INTEGRATION · DOCUMENTATION-FIRST'),node('p','',technology+' — '+gate+'. Next gate: verified implementation and sandbox negative tests. No production authority.'));
          card.append(note);
        }
        epicGrid.append(card);
      });
      hBody.append(epicGrid);hDetails.append(hBody);headlineList.append(hDetails);
    });
    body.append(headlineList);details.append(body);host.append(details);
  });
  bindRoadmapControls(host,{filtersEnabled:true});
  renderDeliveryOutlook(data);
}
function epicExternallyBlocked(ep){
  if(!object(ep))return false;
  return /externally blocked|external prerequisite|customer-dependent/i.test(`${ep.status||''} ${ep.progress||''} ${ep.progressBasis||''} ${ep.time||''}`);
}
function milestoneEvidence(milestone,epicById){
  const rows=milestone.epics.map(id=>epicById[id]).filter(Boolean);
  const criticalRows=milestone.critical.map(id=>epicById[id]).filter(Boolean);
  const complete=rows.length===milestone.epics.length;
  const progress=complete?pctMean(rows.map(ep=>ep.completionPercent)):null;
  const openCritical=criticalRows.filter(ep=>ep.completionPercent<100);
  const externalBlocked=openCritical.filter(epicExternallyBlocked);
  const hasExternalOrGated=openCritical.some(ep=>ep.group==='gated'||ep.group==='future'||epicExternallyBlocked(ep));
  const hasDocumentationCritical=openCritical.some(ep=>ep.group==='documentation');
  const allAccepted=complete&&rows.every(ep=>ep.completionPercent===100);
  let posture='DEVELOPING',group='documentation';
  if(!complete){posture='DATA INCOMPLETE';group='gated';}
  else if(allAccepted){posture='ACCEPTED';group='accepted';}
  else if(hasExternalOrGated){posture='CONDITIONAL';group='gated';}
  else if(hasDocumentationCritical){posture='DEVELOPING';group='documentation';}
  else if(openCritical.some(ep=>ep.group==='active')){posture='ACTIVE';group='active';}
  const confidence=!complete?'LOW':allAccepted?'HIGH':hasExternalOrGated?'LOW':hasDocumentationCritical?'MEDIUM':progress>=75?'HIGH':'MEDIUM';
  return {rows,criticalRows,openCritical,externalBlocked,allAccepted,progress,posture,group,confidence};
}
function quarterLabel(date){
  const d=new Date(date);if(Number.isNaN(d.valueOf()))return null;
  return `Q${Math.floor(d.getUTCMonth()/3)+1} ${d.getUTCFullYear()}`;
}
function forecastWindow(lowerDate,upperDate){
  const lower=quarterLabel(lowerDate),upper=quarterLabel(upperDate);
  if(!lower||!upper)return null;
  return lower===upper?lower:`${lower}–${upper}`;
}
function milestoneHistory(milestone,data){
  const snapshots=Array.isArray(data.progressHistory)?data.progressHistory:[];
  const points=snapshots.map(snapshot=>{
    const values=milestone.epics.map(id=>snapshot.epics?.[id]);
    if(values.length!==milestone.epics.length||values.some(value=>!Number.isInteger(value)))return null;
    return {date:snapshot.date,time:Date.parse(`${snapshot.date}T00:00:00Z`),progress:pctMean(values)};
  }).filter(Boolean);
  const currentValues=milestone.epics.map(id=>data.epics?.[id]?.completionPercent);
  if(currentValues.length===milestone.epics.length&&currentValues.every(Number.isInteger)&&validDate(data.generatedAt)){
    const current={date:data.generatedAt,time:Date.parse(`${data.generatedAt}T00:00:00Z`),progress:pctMean(currentValues)};
    const existing=points.findIndex(point=>point.date===current.date);
    if(existing>=0)points[existing]=current;else points.push(current);
  }
  return points.sort((a,b)=>a.time-b.time).filter((point,index,list)=>index===0||point.date!==list[index-1].date);
}
function forecastSignal(milestone,evidence,data){
  if(evidence.allAccepted)return {label:'Accepted',detail:'All Epics in this milestone are accepted on the bounded roadmap scale.'};
  if(evidence.externalBlocked.length)return {label:'Customer-dependent',detail:`No completion date is inferred while critical path ${evidence.externalBlocked.map(ep=>ep.id).join(', ')} remains externally blocked.`};
  const points=milestoneHistory(milestone,data);
  const minimumSnapshots=data.forecastModel.minimumSnapshots;
  const minimumSpanDays=data.forecastModel.minimumSpanDays;
  if(points.length<minimumSnapshots)return {label:'Trend establishing',detail:`Need at least ${minimumSnapshots} dated evidence snapshots before a trend forecast is calculated.`};
  const first=points[0],last=points[points.length-1];
  const spanDays=Math.round((last.time-first.time)/86400000);
  if(spanDays<minimumSpanDays)return {label:'Trend establishing',detail:`Evidence history spans ${spanDays} day${spanDays===1?'':'s'}; at least ${minimumSpanDays} are required.`};
  const delta=last.progress-first.progress;
  if(delta<=0)return {label:'No measurable trend',detail:`No positive milestone movement is recorded across ${points.length} snapshots spanning ${spanDays} days.`};
  const velocity=delta/spanDays;
  const etaDays=(100-last.progress)/velocity;
  if(!Number.isFinite(etaDays)||etaDays<0||etaDays>730)return {label:'Long-range / unstable',detail:'The observed evidence trend does not support a bounded completion window within 24 months.'};
  const lowerDays=Math.max(1,etaDays*.75),upperDays=Math.max(lowerDays,etaDays*1.25);
  const lower=new Date(last.time+lowerDays*86400000),upper=new Date(last.time+upperDays*86400000);
  const window=forecastWindow(lower,upper);
  const monthly=(velocity*30).toFixed(1).replace(/\.0$/,'');
  return {label:window||'Trend unavailable',detail:`Linear evidence trend from ${points.length} snapshots over ${spanDays} days (~${monthly} percentage points per 30 days). This is a planning signal, not a delivery commitment.`};
}
function renderDeliveryOutlook(data){
  const host=document.getElementById('delivery-outlook-grid');if(!host)return;host.replaceChildren();
  const error=document.getElementById('delivery-outlook-error');error?.classList.remove('show');
  if(!object(data)||!object(data.epics)||!object(data.forecastModel)){
    error?.classList.add('show');
    text('delivery-outlook-focus','Unavailable');
    text('delivery-outlook-updated',fmtDate(data?.generatedAt||dashboardState?.generatedAt));
    return;
  }
  DELIVERY_OUTLOOK_MILESTONES.forEach(milestone=>{
    const evidence=milestoneEvidence(milestone,data.epics);
    const forecast=forecastSignal(milestone,evidence,data);
    const card=node('article','delivery-outlook-card');card.dataset.group=evidence.group;
    const top=node('div','delivery-outlook-card-top');
    const title=node('div');title.append(node('small','delivery-outlook-label','PLANNING WINDOW'),node('h3','',milestone.label));
    const status=metaPill(evidence.posture,evidence.group);top.append(title,status);card.append(top);
    card.append(node('div','delivery-outlook-window',milestone.planningWindow),node('p','delivery-outlook-summary',milestone.summary));
    if(evidence.progress!==null)card.append(progressBar(evidence.progress,'Evidence-backed milestone rollup'));
    const facts=node('div','delivery-outlook-facts');
    const automatic=node('div');automatic.append(node('small','','AUTO FORECAST'),node('strong','',forecast.label));
    const confidence=node('div');confidence.append(node('small','','EVIDENCE CONFIDENCE'),node('strong','',evidence.confidence));
    const critical=node('div');critical.append(node('small','','OPEN CRITICAL PATH'),node('strong','',evidence.openCritical.length?evidence.openCritical.map(ep=>ep.id).join(' → '):'No open critical Epics'));
    facts.append(automatic,confidence,critical);card.append(facts,node('p','delivery-outlook-forecast-note',forecast.detail));
    const path=node('p','delivery-outlook-path',evidence.openCritical.length?evidence.openCritical.map(ep=>`${ep.id} · ${ep.title}`).join('  →  '):'All milestone critical-path Epics are accepted.');
    card.append(path);host.append(card);
  });
  text('delivery-outlook-focus',DELIVERY_FOCUS.increment);
  text('delivery-outlook-updated',fmtDate(data.generatedAt||dashboardState?.generatedAt));
}
function validRoadmapRelationships(data){
  if(!object(data)||data.schemaVersion!=='roadmap-relationship-view/v6')return false;
  if(!object(data.relationshipModel)||data.relationshipModel.objectiveToHeadlineKeyResults!=='one-to-many'||data.relationshipModel.headlineKeyResultToEpics!=='derived-through-registered-measures-with-explicit-contributions'||data.relationshipModel.epicContributionSemantics!=='relationship-specific-description-required'||data.relationshipModel.registeredMeasures!=='traceability-only-hidden-from-executive-view'||data.relationshipModel.objectiveToEpics!=='derived-through-registered-measures')return false;
  if(!object(data.progressModel)||data.progressModel.method!=='evidence-backed-epic-rollup/v1'||!boundedText(data.progressModel.scale)||!boundedText(data.progressModel.strategicKeyResult)||!boundedText(data.progressModel.objective)||!boundedText(data.progressModel.note))return false;
  if(!object(data.forecastModel)||data.forecastModel.method!=='linear-evidence-trend/v1'||data.forecastModel.minimumSnapshots!==2||data.forecastModel.minimumSpanDays!==7||data.forecastModel.blockedBehavior!=='no-date-inferred'||data.forecastModel.planningWindows!=='explicit-roadmap-assumptions')return false;
  if(!boundedText(data.generatedAt)||!/^\d{4}-\d{2}-\d{2}$/.test(data.generatedAt))return false;
  if(!boundedText(data.sourceCommitment)||!/^[0-9a-f]{64}$/.test(data.sourceCommitment))return false;
  if(!boundedText(data.roadmapCommitment)||!/^[0-9a-f]{64}$/.test(data.roadmapCommitment))return false;
  if(data.contributionSource!=='public-strategic-contributions')return false;
  if(!boundedText(data.contributionCommitment)||!/^[0-9a-f]{64}$/.test(data.contributionCommitment))return false;
  if(!object(data.planning)||!boundedText(data.planning.baseline)||!normalizeRoadmapDate(data.planning.baseline)||!boundedText(data.planning.evidenceQuarter)||!/^Q[1-4]\s+\d{4}$/.test(data.planning.evidenceQuarter)||!boundedText(data.planning.horizon)||!boundedText(data.planning.timingNote))return false;
  if(!Array.isArray(data.objectives)||data.objectives.length<1||!Array.isArray(data.headlineKeyResults)||data.headlineKeyResults.length<1||!Array.isArray(data.keyResults)||data.keyResults.length<1||!object(data.epics)||Object.keys(data.epics).length<1)return false;
  const objectiveIds=data.objectives.map(o=>o?.id),headlineIds=data.headlineKeyResults.map(h=>h?.id),krIds=data.keyResults.map(k=>k?.id),epicIds=Object.keys(data.epics);
  if(new Set(objectiveIds).size!==objectiveIds.length||new Set(headlineIds).size!==headlineIds.length||new Set(krIds).size!==krIds.length)return false;
  const objectiveSet=new Set(objectiveIds),headlineSet=new Set(headlineIds),krSet=new Set(krIds),epicSet=new Set(epicIds);
  const objectiveGroups=new Set(['active','accepted','gated','documentation','future']);
  const nestedGroups=new Set(['active','accepted','gated','documentation','future','planned']);
  if(!data.objectives.every(o=>object(o)&&/^O\d+$/.test(o.id)&&boundedText(o.definition)&&boundedText(o.status)&&objectiveGroups.has(o.group)&&boundedText(o.progress)&&boundedText(o.time)&&Array.isArray(o.headlineKeyResults)&&o.headlineKeyResults.length>=2&&o.headlineKeyResults.length<=4&&new Set(o.headlineKeyResults).size===o.headlineKeyResults.length&&o.headlineKeyResults.every(id=>headlineSet.has(id))&&Array.isArray(o.keyResults)&&o.keyResults.length>0&&new Set(o.keyResults).size===o.keyResults.length&&o.keyResults.every(id=>krSet.has(id))&&o.epics===undefined))return false;
  if(!data.headlineKeyResults.every(h=>{
    if(!object(h)||!/^O\d+-HKR\d+$/.test(h.id)||!objectiveSet.has(h.objective)||h.objective!==h.id.split('-HKR',1)[0]||!boundedText(h.title)||!Array.isArray(h.measures)||h.measures.length<1||new Set(h.measures).size!==h.measures.length||!h.measures.every(id=>krSet.has(id)))return false;
    if(!Array.isArray(h.epicContributions)||h.epicContributions.length<1)return false;
    const derived=[...new Set(h.measures.flatMap(id=>(data.keyResults.find(k=>k.id===id)||{epics:[]}).epics))];
    const contributionEpics=h.epicContributions.map(edge=>edge?.epic);
    if(new Set(contributionEpics).size!==contributionEpics.length||derived.length!==contributionEpics.length||!derived.every(id=>contributionEpics.includes(id)))return false;
    return h.epicContributions.every(edge=>object(edge)&&exactKeys(edge,['epic','description'])&&epicSet.has(edge.epic)&&boundedText(edge.description)&&edge.description.length<=500);
  }))return false;
  if(!data.keyResults.every(k=>{
    const sharedRangeOk=k.sharedRange===null||(boundedText(k.sharedRange)&&/^KR\d+\.\d+(?:-KR\d+\.\d+)?$/.test(k.sharedRange));
    const sourceOk=boundedText(k.source)&&k.source.length<=240&&!k.source.includes('..')&&!k.source.startsWith('/')&&/^[A-Za-z0-9._\/-]+$/.test(k.source);
    return object(k)&&/^KR\d+\.\d+$/.test(k.id)&&objectiveSet.has(k.objective)&&boundedText(k.definition)&&boundedText(k.status)&&nestedGroups.has(k.group)&&boundedText(k.time)&&sourceOk&&sharedRangeOk&&Array.isArray(k.epics)&&k.epics.length>0&&new Set(k.epics).size===k.epics.length&&k.epics.every(id=>epicSet.has(id));
  }))return false;
  if(!epicIds.every(id=>{const ep=data.epics[id];return object(ep)&&ep.id===id&&/^EP-\d+$/.test(id)&&boundedText(ep.title)&&boundedText(ep.status)&&nestedGroups.has(ep.group)&&boundedText(ep.progress)&&boundedText(ep.time)&&Number.isInteger(ep.featureCount)&&ep.featureCount>=0&&Number.isInteger(ep.completionPercent)&&[0,25,50,75,100].includes(ep.completionPercent)&&boundedText(ep.progressBasis)&&Array.isArray(ep.features)&&ep.features.length===ep.featureCount&&ep.features.every(featureId=>boundedText(featureId)&&/^[A-Z][A-Z0-9]*-\d{2,}$/.test(featureId));}))return false;
  if(!Array.isArray(data.progressHistory)||data.progressHistory.length<1)return false;
  let previousHistoryDate='';
  for(const snapshot of data.progressHistory){
    if(!object(snapshot)||!validDate(snapshot.date)||snapshot.date>data.generatedAt||snapshot.date<=previousHistoryDate||!object(snapshot.epics))return false;
    const snapshotIds=Object.keys(snapshot.epics);
    if(snapshotIds.length<1||snapshotIds.some(id=>!/^EP-\d+$/.test(id)))return false;
    if(snapshotIds.some(id=>!Number.isInteger(snapshot.epics[id])||![0,25,50,75,100].includes(snapshot.epics[id])))return false;
    previousHistoryDate=snapshot.date;
  }
  const allFeatureIds=epicIds.flatMap(id=>data.epics[id].features);if(new Set(allFeatureIds).size!==allFeatureIds.length)return false;
  const headlineById=new Map(data.headlineKeyResults.map(h=>[h.id,h])),krById=new Map(data.keyResults.map(k=>[k.id,k]));
  const headlineReach=new Map(headlineIds.map(id=>[id,0])),krReach=new Map(krIds.map(id=>[id,0])),reachableEpics=new Set();
  for(const o of data.objectives){
    for(const hid of o.headlineKeyResults){
      const h=headlineById.get(hid);if(!h||h.objective!==o.id)return false;headlineReach.set(hid,(headlineReach.get(hid)||0)+1);
      for(const krId of h.measures){const kr=krById.get(krId);if(!kr||kr.objective!==o.id)return false;krReach.set(krId,(krReach.get(krId)||0)+1);kr.epics.forEach(id=>reachableEpics.add(id));}
    }
    const derivedMeasures=new Set(o.headlineKeyResults.flatMap(hid=>(headlineById.get(hid)||{measures:[]}).measures));
    if(derivedMeasures.size!==o.keyResults.length||o.keyResults.some(id=>!derivedMeasures.has(id)))return false;
  }
  if([...headlineReach.values()].some(count=>count!==1)||[...krReach.values()].some(count=>count!==1)||epicIds.some(id=>!reachableEpics.has(id)))return false;
  const descriptionsByEpic=new Map();
  data.headlineKeyResults.forEach(h=>h.epicContributions.forEach(edge=>{
    const entries=descriptionsByEpic.get(edge.epic)||[];
    entries.push(edge.description.trim().toLowerCase());
    descriptionsByEpic.set(edge.epic,entries);
  }));
  if([...descriptionsByEpic.values()].some(entries=>entries.length>1&&new Set(entries).size!==entries.length))return false;
  return true;
}
function normalizeRoadmapDate(value){
  if(!boundedText(value))return null;
  if(validDate(value))return value;
  const match=/^(January|February|March|April|May|June|July|August|September|October|November|December) ([0-9]{1,2}), ([0-9]{4})$/.exec(value);
  if(!match)return null;
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const date=`${match[3]}-${String(months.indexOf(match[1])+1).padStart(2,'0')}-${match[2].padStart(2,'0')}`;
  return validDate(date)?date:null;
}
function roadmapMatchesDashboard(data,dashboard){
  if(!object(dashboard)||!object(dashboard.baseline)||!Array.isArray(dashboard.objectives))return false;
  const relationshipFeatureCount=Object.values(data.epics||{}).reduce((total,ep)=>total+(Number.isInteger(ep.featureCount)?ep.featureCount:0),0);
  if(data.objectives.length!==dashboard.baseline.objectives||data.keyResults.length!==dashboard.baseline.keyResults||Object.keys(data.epics).length!==dashboard.baseline.epics||relationshipFeatureCount!==dashboard.baseline.features)return false;
  if(object(dashboard.source)&&boundedText(dashboard.source.roadmapCommitment)&&data.roadmapCommitment!==dashboard.source.roadmapCommitment)return false;
  if(object(dashboard.source)&&boundedText(dashboard.source.roadmapBaseline)){
    const relationshipBaseline=normalizeRoadmapDate(data.planning.baseline);
    const dashboardBaseline=normalizeRoadmapDate(dashboard.source.roadmapBaseline);
    if(!relationshipBaseline||!dashboardBaseline||relationshipBaseline!==dashboardBaseline)return false;
  }
  const objectiveById=new Map(data.objectives.map(o=>[o.id,o]));
  const krById=new Map(data.keyResults.map(k=>[k.id,k]));
  return dashboard.objectives.every(o=>{
    const mapped=objectiveById.get(o.id);
    if(!mapped||mapped.definition!==o.definition)return false;
    if(mapped.keyResults.length!==o.keyResultCount)return false;
    const derivedEpics=new Set(mapped.keyResults.flatMap(krId=>(krById.get(krId)||{epics:[]}).epics));
    const dashboardEpics=new Set(o.epics||[]);
    return derivedEpics.size===dashboardEpics.size&&[...derivedEpics].every(id=>dashboardEpics.has(id));
  });
}
function renderProductCard(host,p){const link=node('a','product-card');link.href=safePath(p.href);const top=node('div','product-top');const titleWrap=node('div');titleWrap.append(node('div','product-role',String(p.role||'').toUpperCase()),node('h3','',p.name));const status=String(p.status||'');top.append(titleWrap,node('span',`status-pill ${status.toLowerCase()}`,status));link.append(top,node('div','product-state',p.state),node('p','product-evidence',p.evidence));const proof=node('div','proof-pattern');[['BUILD',p.state],['VALIDATE',p.status],['EVIDENCE',p.evidence]].forEach(([label,value])=>{const step=node('div','proof-step');step.append(node('small','',label),node('strong','',value));proof.append(step);});link.append(proof);const labels=node('div','stage-labels');STAGE_NAMES.forEach(s=>labels.append(node('span','',s)));link.append(labels);const track=node('div','stage-track');const stageIndex=Number.isInteger(p.stageIndex)?Math.max(0,Math.min(STAGE_NAMES.length,p.stageIndex)):0;STAGE_NAMES.forEach((_,i)=>track.append(node('span',`stage-segment${i<stageIndex?' done':''}`)));link.append(track);const current=node('div','stage-current');current.append(node('span','','Current engineering maturity'),node('strong','',STAGE_NAMES[Math.max(0,stageIndex-1)]||'Define'));link.append(current);const source=p.source||{};const sourceLine=node('div','product-source');if(source.mode==='website-owned-main'){sourceLine.append(node('span','','website-owned main'),node('span','','current site'));}else{const mode=source.mode==='bounded-snapshot'?'bounded snapshot':'product-owned main';sourceLine.append(node('span','',mode),node('span','',shortSha(source.commitment)));}link.append(sourceLine);const next=node('div','next-block');next.append(node('small','','NEXT MILESTONE'),node('p','',p.nextMilestone));link.append(next,node('span','product-link','Open product →'));host.append(link);}
function renderProducts(data){
  const host=document.getElementById('product-grid');if(!host)return;
  const focused=document.activeElement?.closest?.('.product-card');
  const focusedHref=focused&&host.contains(focused)?focused.href:null;
  host.replaceChildren();renderProductCard(host,NORTHSTAR_PRODUCT);(data.products||[]).forEach(p=>renderProductCard(host,p));
  if(focusedHref)[...host.querySelectorAll('.product-card')].find(item=>item.href===focusedHref)?.focus({preventScroll:true});
}
function renderNext(data){const host=document.getElementById('next-list');if(!host)return;host.replaceChildren();(data.portfolioFocus.next||[]).forEach((item,i)=>{if(i)host.append(node('i','','→'));host.append(node('span','',item));});}
async function fetchJson(url,{timeoutMs=0}={}){
  const controller=new AbortController();
  const timer=timeoutMs>0?setTimeout(()=>controller.abort(),timeoutMs):null;
  try{
    const res=await fetch(`${url}?v=${Date.now()}`,{cache:'no-store',signal:controller.signal});
    if(!res.ok)throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }finally{
    if(timer!==null)clearTimeout(timer);
  }
}
function validPresentation(p,roadmap){
  if(!exactKeys(p,['schemaVersion','deliveryFocus','milestones'])||p.schemaVersion!=='portfolio-presentation/v1')return false;
  const focus=p.deliveryFocus;
  if(!exactKeys(focus,['epic','title','increment','copy'])||!roadmap.epics[focus.epic]||!Object.values(focus).every(boundedText))return false;
  if(!Array.isArray(p.milestones)||!p.milestones.length||new Set(p.milestones.map(m=>m?.id)).size!==p.milestones.length)return false;
  return p.milestones.every(m=>exactKeys(m,['id','label','planningWindow','summary','epics','critical'])
    &&['id','label','planningWindow','summary'].every(k=>boundedText(m[k]))
    &&['epics','critical'].every(k=>Array.isArray(m[k])&&m[k].length>0&&new Set(m[k]).size===m[k].length&&m[k].every(id=>Object.hasOwn(roadmap.epics,id)))
    &&m.critical.every(id=>m.epics.includes(id)));
}
// Match the producer's bounded public text projection before rendering any feed.
const PUBLIC_PORTFOLIO_REPOSITORIES=new Set([
  'infrastructureproductworks/ai-powered-infrastructure-as-a-product',
  'infrastructureproductworks/iaap-guard',
  'infrastructureproductworks/infrastructureproductworks.github.io'
]);
const PUBLIC_PORTFOLIO_SCHEMAS=new Map([
  [[ 'schemaVersion' ],'portfolio-bundle/v2'],
  [[ 'dashboard','schemaVersion' ],'portfolio-dashboard/v2'],
  [[ 'roadmap','schemaVersion' ],'roadmap-relationship-view/v6'],
  [[ 'presentation','schemaVersion' ],'portfolio-presentation/v1'],
  [[ 'roadmap','progressModel','method' ],'evidence-backed-epic-rollup/v1'],
  [[ 'roadmap','forecastModel','method' ],'linear-evidence-trend/v1']
].map(([path,value])=>[JSON.stringify(path),value]));
const PORTFOLIO_GITHUB_COORDINATE=/(?<![A-Za-z0-9_./-])(?:(?:www\.)?github\.dev\.?(?::[0-9]*)?\/|vscode\.dev\.?(?::[0-9]*)?\/github\/|api\.github\.com\.?(?::[0-9]*)?\/repos\/|(?!docs\.github\.com)(?:[A-Za-z0-9-]+\.)*github\.com\.?(?::[0-9]*)?\/|raw\.githubusercontent\.com\.?(?::[0-9]*)?\/|(?:[A-Za-z0-9_.-]+@)?(?:ssh\.)?github\.com\.?(?::[0-9]*)?[:/])([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*)/gi;
const PORTFOLIO_BARE_COORDINATE=/(?<![A-Za-z0-9_.-])([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*)/gi;
function publicPortfolioCoordinate(match){
  const parts=(match[1]+'/'+match[2]).toLowerCase().split('/');
  if(parts.some(part=>part==='.'||part==='..'))return false;
  const key=(parts[0]+'/'+parts[1]).replace(/\.git$/,'');
  if(PUBLIC_PORTFOLIO_REPOSITORIES.has(key)){
    if(!/^(?:\s|$)/.test(match.input.slice(match.index+match[0].length)))return false;
    const suffix=parts.slice(2);
    if(!suffix.length)return true;
    // Bounded public routes, not an exemption for arbitrary nested coordinates.
    if(/^raw\.githubusercontent\.com[.:/]/i.test(match[0]))
      return suffix.length===2&&suffix[0]==='main'&&/^[a-z0-9_-][a-z0-9_.-]*$/.test(suffix[1]);
    return suffix.length===2&&['issues','pull'].includes(suffix[0])&&/^[0-9]+$/.test(suffix[1])
      ||suffix.length===3&&suffix[0]==='blob'&&suffix[1]==='main'&&/^[a-z0-9_-][a-z0-9_.-]*$/.test(suffix[2]);
  }
  return /^(?:www\.)?github\.com\//i.test(match[0])&&parts.join('/')==='apps/iaap-guard'
    &&/^(?:\s|$)/.test(match.input.slice(match.index+match[0].length));
}
function decodePortfolioEntities(value){
  const named={amp:'&',AMP:'&',lt:'<',LT:'<',gt:'>',GT:'>',quot:'"',QUOT:'"',apos:"'",sol:'/',bsol:'\\',colon:':',period:'.',commat:'@',percnt:'%',Tab:'\t',NewLine:'\n'};
  // Unknown named entities fail closed instead of depending on a DOM parser.
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[A-Za-z][A-Za-z0-9]+);?/gi,(all,entity)=>{
    if(entity[0]==='#'){
      const hex=entity[1].toLowerCase()==='x';
      const code=parseInt(entity.slice(hex?2:1),hex?16:10);
      if(code<32||code>=127&&code<=159||code>=0xfdd0&&code<=0xfdef||(code&0xffff)>=0xfffe)throw new Error('Control entity is not public text');
      return String.fromCodePoint(code);
    }
    if(!Object.hasOwn(named,entity)||!all.endsWith(';')&&!['amp','AMP','lt','LT','gt','GT','quot','QUOT'].includes(entity))throw new Error('Unsupported public text entity');
    return named[entity];
  });
}
const PRIVATE_PORTFOLIO_NAMES=[["backstage-infrastructure-product-", "storefront-poc"], ["iaap-", "forge"], ["iaap-", "console"], ["iaap-", "assurance"], ["iaap-", "guard-core"], ["composite-ai-infrastructure-", "product-poc"], ["multicloud-", "foundation-product-poc"], ["crossplane-multicloud-seed-", "poc"], ["multicloud-foundation-poc-", "integration"]].map(parts=>parts.join(''));
function normalizedPublicPortfolioText(value,tokenScope=false){
  for(let step=0;step<9;step++){
    const previous=value;
    value=decodePortfolioEntities(value.replace(/(?:%[0-9a-f]{2})+/gi,part=>decodeURIComponent(part)))
      .replace(/\\\//g,'/')
      .replace(/\\u([0-9a-f]{4})/gi,(_,hex)=>String.fromCharCode(parseInt(hex,16)));
    if(/\\(?!u[0-9a-f]{4})/i.test(value))return null;
    if(PRIVATE_PORTFOLIO_NAMES.some(name=>value.toLowerCase().includes(name)))return null;
    if(/[<>*~\[\]`]/.test(value))return null;
    if(/[\p{Default_Ignorable_Code_Point}\p{Cf}\p{Cs}]/u.test(value))return null;
    if(/[\x00-\x1f\x7f-\x9f]/.test(value))return null;
    if(value.includes('//'))return null;
    if(tokenScope)for(const pattern of [PORTFOLIO_GITHUB_COORDINATE,PORTFOLIO_BARE_COORDINATE]){
      for(const match of value.matchAll(pattern)){
        const tail=value.slice(match.index+match[0].length);
        if(tail&&/^\s/u.test(tail))return null;
      }
    }
    value=value.replace(/[\x00-\x1f\x7f]/g,'').replace(/[。．｡]/g,'.');
    if(value===previous)return value;
    if(step===8)return null;
  }
  return null;
}
function publicPortfolioString(value){
  const markdown=value.replace(/\\([!-/:-@\[-`{-~])/g,'$1');
  for(const view of [value,markdown]){
    // Decoding must not manufacture a route terminator inside an original token.
    for(const token of view.match(/\S+/gu)||[]){
      const decoded=normalizedPublicPortfolioText(token,true);
      if(decoded===null)return false;
      for(const pattern of [PORTFOLIO_GITHUB_COORDINATE,PORTFOLIO_BARE_COORDINATE]){
        for(const match of decoded.matchAll(pattern)){
          if(match.index+match[0].length!==decoded.length)return false;
        }
      }
    }
    const normalized=normalizedPublicPortfolioText(view);
    if(normalized===null||/\b[A-Za-z][A-Za-z0-9+.-]*:\/|git@/i.test(normalized)
      ||/(?<![0-9a-f])[0-9a-f]{40}(?![0-9a-f])/i.test(normalized))return false;
    let start=0;
    for(const match of normalized.matchAll(PORTFOLIO_GITHUB_COORDINATE)){
      if(!publicPortfolioCoordinate(match))return false;
      for(const bare of normalized.slice(start,match.index).matchAll(PORTFOLIO_BARE_COORDINATE)){
        if(!publicPortfolioCoordinate(bare))return false;
      }
      start=match.index+match[0].length;
    }
    for(const bare of normalized.slice(start).matchAll(PORTFOLIO_BARE_COORDINATE)){
      if(!publicPortfolioCoordinate(bare))return false;
    }
  }
  return true;
}
function validPublicPortfolioText(value,path=[]){
  try{
    if(typeof value==='string')return PUBLIC_PORTFOLIO_SCHEMAS.get(JSON.stringify(path))===value||publicPortfolioString(value);
    if(Array.isArray(value))return value.every((child,index)=>validPublicPortfolioText(child,[...path,index]));
    if(object(value))return Object.entries(value).every(([key,child])=>publicPortfolioString(key)&&validPublicPortfolioText(child,[...path,key]));
    return true;
  }catch{return false;}
}

function validPortfolioBundle(bundle){
  if(!validPublicPortfolioText(bundle))return false;
  if(!exactKeys(bundle,['schemaVersion','dashboard','roadmap','presentation'])||bundle.schemaVersion!=='portfolio-bundle/v2')return false;
  const {dashboard,roadmap,presentation}=bundle;
  return validDashboard(dashboard)&&validRoadmapRelationships(roadmap)
    &&dashboard.source.commitment===roadmap.sourceCommitment
    &&dashboard.source.roadmapCommitment===roadmap.roadmapCommitment
    &&roadmap.generatedAt<=dashboard.generatedAt.slice(0,10)
    &&roadmapMatchesDashboard(roadmap,dashboard)&&validPresentation(presentation,roadmap);
}
function portfolioFeedIsFresh(dashboard,now=Date.now()){
  if(!validTimestamp(dashboard?.generatedAt))return false;
  const age=now-Date.parse(dashboard.generatedAt);
  return Number.isFinite(age)&&age>=-PORTFOLIO_FUTURE_SKEW_MS&&age<=PORTFOLIO_MAX_AGE_MS;
}
function captureRoadmapView(){
  const host=document.getElementById('roadmap-relationship-list');
  const details=[...(host?.querySelectorAll('[data-roadmap-key]')||[])];
  const focused=document.activeElement?.closest?.('[data-roadmap-key]');
  return {
    expanded:new Map(details.map(item=>[item.dataset.roadmapKey,item.open])),
    filter:[...document.querySelectorAll('[data-roadmap-filter]')].find(item=>item.getAttribute('aria-pressed')==='true')?.dataset.roadmapFilter,
    focusKey:focused&&host?.contains(focused)?focused.dataset.roadmapKey:null
  };
}
function restoreRoadmapView(view,{restoreFilter=true}={}){
  if(!view)return;
  const host=document.getElementById('roadmap-relationship-list');
  const details=[...(host?.querySelectorAll('[data-roadmap-key]')||[])];
  details.forEach(item=>{if(view.expanded.has(item.dataset.roadmapKey))item.open=view.expanded.get(item.dataset.roadmapKey);});
  if(restoreFilter){
    const filter=[...document.querySelectorAll('[data-roadmap-filter]')].find(item=>item.dataset.roadmapFilter===view.filter&&!item.disabled);
    filter?.onclick?.();
  }
  const focused=details.find(item=>item.dataset.roadmapKey===view.focusKey);
  if(focused&&!focused.closest('[hidden]'))focused.querySelector('summary')?.focus({preventScroll:true});
}
function schedulePortfolioRefresh(){
  clearTimeout(portfolioRefreshTimer);portfolioRefreshTimer=null;
  if(portfolioRefreshStarted&&document.visibilityState!=='hidden'){
    portfolioRefreshTimer=setTimeout(loadPortfolio,PORTFOLIO_REFRESH_MS);
  }
}
function loadPortfolio(){
  if(portfolioLoadPromise)return portfolioLoadPromise;
  clearTimeout(portfolioRefreshTimer);portfolioRefreshTimer=null;
  portfolioLoadPromise=(async()=>{
    try{
      const bundle=await fetchJson(PORTFOLIO_BUNDLE_URL,{timeoutMs:5000});
      if(!validPortfolioBundle(bundle))throw new Error('inconsistent portfolio bundle');
      if(!portfolioFeedIsFresh(bundle.dashboard))throw new Error('portfolio publication timestamp is stale or in the future');
      // A new publication time alone must not collapse details or replace focused controls.
      const fingerprint=JSON.stringify({...bundle,dashboard:{...bundle.dashboard,generatedAt:null}});
      const changed=fingerprint!==renderedPortfolioFingerprint;
      if(changed){
        const currentView=captureRoadmapView();
        if(dashboardState!==FALLBACK||!retainedRoadmapView)retainedRoadmapView=currentView;
        else retainedRoadmapView={
          ...currentView,
          // Fallback exposes objectives only. Keep nested live detail state and
          // the last usable filter, while honoring current objective choices.
          expanded:new Map([...retainedRoadmapView.expanded,...currentView.expanded]),
          filter:retainedRoadmapView.filter
        };
      }
      dashboardState=bundle.dashboard;
      document.getElementById('sync-error')?.classList.remove('show');
      document.getElementById('roadmap-map-error')?.classList.remove('show');
      DELIVERY_FOCUS=bundle.presentation.deliveryFocus;
      DELIVERY_OUTLOOK_MILESTONES=bundle.presentation.milestones;
      if(changed){
        renderBaseline(dashboardState);renderNext(dashboardState);
        const productsFingerprint=JSON.stringify(dashboardState.products);
        if(productsFingerprint!==renderedProductFingerprint){
          renderProducts(dashboardState);
          renderedProductFingerprint=productsFingerprint;
        }
        renderRoadmapRelationships(bundle.roadmap);
        restoreRoadmapView(retainedRoadmapView);
        renderedPortfolioFingerprint=fingerprint;
      }
      text('live-updated',fmtDate(dashboardState.generatedAt));
      text('live-refresh-status','Checks every minute while visible');
    }catch(err){
      // Never mix an older committed roadmap with a newer live product feed.
      if(dashboardState!==FALLBACK){
        if(dashboardState)retainedRoadmapView=captureRoadmapView();
        dashboardState=FALLBACK;
        DELIVERY_FOCUS={...OFFLINE_DELIVERY_FOCUS};
        renderedPortfolioFingerprint=null;renderedProductFingerprint=null;
        document.getElementById('sync-error')?.classList.add('show');
        document.getElementById('roadmap-map-error')?.classList.add('show');
        renderBaseline(FALLBACK);renderProducts(FALLBACK);renderNext(FALLBACK);
        text('live-posture','SNAPSHOT · LIVE TELEMETRY UNAVAILABLE');
        text('focus-state','UNAVAILABLE');
        text('focus-state-detail','Valid live bundle required');
        text('focus-caption-text','Current delivery focus and portability status require a valid live bundle.');
        text('portability-state','UNAVAILABLE');
        text('portability-accepted','Acceptance status unavailable');
        text('portability-copy','Current portability status requires a valid live bundle.');
        text('portability-note','No current acceptance claim is inferred.');
        renderRoadmapFallback(FALLBACK);renderDeliveryOutlook(null);
        restoreRoadmapView(retainedRoadmapView,{restoreFilter:false});
      }
      text('live-updated','Unavailable');
      text('live-refresh-status','Unavailable · retrying every minute while visible');
      console.warn('Portfolio bundle unavailable, invalid, stale, or timed out; using bounded fallback.',err);
    }finally{
      text('live-checked',fmtDate(new Date().toISOString()));
    }
  })().finally(()=>{
    portfolioLoadPromise=null;
    schedulePortfolioRefresh();
  });
  return portfolioLoadPromise;
}
function startPortfolioRefresh(){
  if(portfolioRefreshStarted)return;
  portfolioRefreshStarted=true;
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden')schedulePortfolioRefresh();
    else loadPortfolio();
  });
  if(typeof window!=='undefined')window.addEventListener('online',()=>{
    if(document.visibilityState!=='hidden')loadPortfolio();
  });
  if(document.visibilityState!=='hidden')return loadPortfolio();
}
document.addEventListener('DOMContentLoaded',startPortfolioRefresh);
