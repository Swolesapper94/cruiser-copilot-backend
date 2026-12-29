import { checkGap, reviewKit, itemSite, position, items, type KitChoice } from "./intercooler";
// Canonical read-only model. The explorer exporter copies this module verbatim
// for offline use. No vehicle identifier, owner record or service values here.
export const serviceOperations = {
  holder: { name: "Injector holder", target: "injectors.holder", intent: "replacement", view: "2201-0002", callout: "23600", checks: ["seating", "leakoff", "pipe"] },
  filter: { name: "Fuel filter", target: "filter.can", intent: "replacement", view: "2302-0001", callout: "23303", checks: ["element", "water", "prime"] },
  pump: { name: "Injection pump", target: "pump.body", intent: "inspection or replacement", view: "2202-0002", callout: "22100", checks: ["timing"] },
  radiator: { name: "Radiator", target: "radiator.core", intent: "replacement review", view: null, callout: null, checks: ["coolantLoss", "capRelief", "airflow"] },
  intercooler: { name: "Intercooler", target: "turbo.intake", intent: "proposed modification", view: null, callout: null, checks: ["airPath", "boostPressure"] },
} as const;

export type ServiceFamily = keyof typeof serviceOperations;
export type ServiceChoice = "yes" | "no" | "unknown";
export type ServiceInput = {
  holders?: number[];
  filter?: boolean;
  head?: "unknown" | "standard" | "heated" | "modified";
  transfer?: ServiceChoice;
  pump?: "off" | "inspect" | "replace" | "both";
  acsd?: ServiceChoice;
  radiator?: boolean;
  intercooler?: boolean;
  intakePipe?: "unknown" | "original" | "changed";
  coolerRoute?: "unknown" | "radiator" | "external" | "changed";
  chargeKit?: KitChoice;
  chargeRoute?: "unknown" | "front" | "top";
};

// Illustrated parts index, JP 791140. Pages identify context, not the fitted
// row or a replacement procedure. The last three views predate any proposal.
export const serviceDrawings = [
  {id:"1603-0005", page:21, title:"Radiator and water outlet · 1HD series", family:"radiator"},
  {id:"1603-0009", page:22, title:"Radiator and water outlet · 1HD series and 1HZ", family:"radiator"},
  {id:"1601-0003", page:20, title:"Water pump and fan drive", family:"radiator"},
  {id:"3514-0002", page:64, title:"Automatic transmission oil cooler and tubes", family:"radiator"},
  {id:"1701-0005", page:24, title:"1HD-T manifold · first view", family:"intercooler"},
  {id:"1701-0006", page:25, title:"1HD-T manifold · second view", family:"intercooler"},
  {id:"1703-0004", page:27, title:"1HD-T air cleaner", family:"intercooler"},
] as const;
type Step = {
  id: string;
  family: ServiceFamily;
  title: string;
  parents: string[];
  sources: string[];
  targets: string[];
  tools: string[];
  materials: string[];
};
type Exposure = {
  id: string;
  target: string;
  place: string;
  title: string;
  rule: string;
  refs: string[];
  owners: string[];
  kind: "assembly" | "interface" | "hardware" | "seal";
};
type Hold = { reason: string; needs: "physical" | "documentation" | "mechanic"; family: ServiceFamily };

// One invocation describes one visit with one continuous opening per joint.
// A second opening starts a new comparison. This graph never authorizes service.
export function planService(options: ServiceInput) {
  const {holders = [], filter = false, head = 'unknown', transfer = 'unknown', pump = 'off',
         acsd = 'unknown', radiator = false, intercooler = false,
         intakePipe = 'unknown', coolerRoute = 'unknown', chargeRoute = 'unknown'} = options;
  if (!Array.isArray(holders) || holders.some(c => !Number.isInteger(c) || c < 1 || c > 6)
      || ![filter,radiator,intercooler].every(v => typeof v === 'boolean')
      || !['unknown','heated','standard','modified'].includes(head)
      || ![transfer,acsd].every(value => ['yes','no','unknown'].includes(value))
      || !['unknown','original','changed'].includes(intakePipe)
      || !['unknown','radiator','external','changed'].includes(coolerRoute)
      || !['unknown','front','top'].includes(chargeRoute)
      || !['off','inspect','replace','both'].includes(pump)) throw Error('Invalid comparison');
  const selected = [...new Set(holders)].sort((a,b)=>a-b);
  const all = [1,2,3,4,5,6];
  const tasks = new Map<string, Step>();
  const slots = new Map<string, Exposure>();
  const holds = new Map<string, Hold>();
  let family: ServiceFamily = 'holder';
  const sourceSet = new Set<string>();
  function block(id: string, reason: string, needs: Hold['needs'] = 'physical') {
    holds.set(id, { reason, needs, family });
  }
  function task(id: string, title: string, parents: string[], sources: string[], targets: string[], tools: string[] = [], materials: string[] = []) {
    if (tasks.has(id)) throw Error('Duplicate task');
    for (const p of parents) if (!tasks.has(p)) throw Error('Unresolved dependency '+p);
    for (const src of sources) sourceSet.add(src);
    tasks.set(id,{id,family,title,parents,sources,targets,tools,materials});
  }
  // Positions live inside one hypothetical opening and closing of one truck.
  // Shared references accumulate provenance. Two different interfaces cannot collapse.
  function item(owner: string, target: string, place: string, title: string, rule: string, ref: string, kind: Exposure['kind']) {
    if (!tasks.has(owner)) throw Error('Owner missing');
    const key = JSON.stringify([target,place,kind]);
    const row: Exposure = slots.get(key) || {id:key,target,place,title,rule,refs:[],owners:[],kind};
    if (row.title!==title || row.rule!==rule) throw Error('Unresolved claim '+key);
    if (!row.refs.includes(ref)) row.refs.push(ref);
    if (!row.owners.includes(owner)) row.owners.push(owner);
    slots.set(key,row);
  }
  function nozzleEnds(owner: string,ref: string) {
    for (const c of all) item(owner,'pipes.unions','C'+c+' · nozzle','Nozzle-end union','Joint exposure',ref,'interface');
  }
  if (selected.length) {
    const h=serviceOperations.holder.view;
    task('access','Intake access and six nozzle ends',[],['FU-16 §1–2','EM-34 §6'],['turbo.intake','pipes.unions']);
    // Only the 1HD-T branch of EM-34 / EM-38 applies. The adjacent
    // four-bolt 1PZ/1HZ procedure must never supply this quantity.
    if (intakePipe === 'original') {
      const ref = 'FU-16 §1 / EM-34 §6, FU-26 §4 / EM-38 §3 · 1HD-T';
      for (const n of [1,2,3]) item('access','turbo.intake','pipe bolt '+n,'Intake pipe bolt','Reuse open',ref,'hardware');
      item('access','turbo.intake','pipe flange','Intake pipe gasket','Renew on original refit',ref,'seal');
      item('access','turbo.intake','air hose','Air hose clamp bolt','Loosen only',ref,'hardware');
      item('access','pump.boost','intake pipe signal','Compensator hose connection','Check routing','TC-10 §2 / TC-15 §11','interface');
    } else {
      block('intake-layout', intakePipe === 'changed'
        ? 'Changed intake. Identify its access joints, gasket and boost signal route before applying the holder procedure.'
        : 'Check whether the original intake pipe remains. Pipe hardware is withheld until a layout is selected for comparison.');
    }
    nozzleEnds('access', 'FU-16 §2 / FU-26 §3');
    task('return','Common leak-off assembly',['access'],['FU-16 §3','FU-26 §2'],['pipes.tail','pipes.leakage','pipes.bolts','pipes.washers']);
    item('return','pipes.leakage','common','Leakage pipe','Inspect route',h+' · 23760','assembly');
    for(const c of all) {
      item('return','pipes.bolts','C'+c,'Hollow bolt','Reuse open',h+' · 23627A','hardware');
      for (const face of ['upper','lower']) item('return','pipes.washers','C'+c+' · '+face,'Return gasket','Renew',h+' · 23627B','seal');
    }
    block('holder','Match holder revision and kit contents at each selected position.');
    block('clamp','Confirm clamp condition, tools, consumables and renewal rules.', 'mechanic');
    const holderJobs: string[] = [];
    for (const c of selected) {
      const id='injectors.holder@'+c;
      holderJobs.push(id);
      task(id,'Holder at C'+c,['return'],['FU-17 §4','FU-26 §1'],['pipes.line'+c,'injectors.holder','injectors.seat','injectors.seal','injectors.clamp','injectors.washer','injectors.bolt','engine.head']);
      for(const [part,title,rule,code,kind] of [
        ['holder','Holder set','Check revision','23600','assembly'],
        ['seat','Nozzle seat','Renew','11176','seal'],
        ['seal','Holder O-ring','Renew','holderRing','seal'],
        ['clamp','Clamp','Reuse open','23695','hardware'],
        ['bolt','Clamp bolt','Reuse open','clampBolt','hardware'],
        ['washer','Clamp washer','Reuse open','clampWasher','hardware']
      ] as const) item(id,'injectors.'+part,'C'+c,title,rule,h+' · '+code,kind);
    }
    task('holder-close','Restore return, pipe and intake joints',holderJobs,['FU-26 §2–4','EM-38 §3 · original pipe only'],['pipes.leakage','pipes.unions','turbo.intake']);
    task('holder-test','Holder job leak check',['holder-close'],['FU-26 §5'],['injectors.holder','pipes.leakage']);
  }
  if (filter) {
    family='filter';
    const f=serviceOperations.filter.view;
    block('head',head==='modified'?'Modified filter head. Identify the fitted interfaces before using the standard element list.':'Verify the actual filter head, heater, switch, drain and kit contents. Comparison choices provide no fitment evidence.');
    task('filter-review','Filter head and warning switch',[],[f+' · 23301A / 8401'],['filter.head','filter.connector','filter.switch',...(head==='heated'?['filter.heater']:[])]);
    if (head!=='modified') {
      task('drain','Warning connector and controlled drain',['filter-review'],['FU-4 §1–2'],['filter.connector','filter.drain','filter.drainRing'],['Vinyl hose','Collection container']);
      item('drain','filter.drainRing','drain plug','Drain seal','Inspect only',f+' · 23322A','seal');
      task('element','Element removal',['drain'],['FU-4 §3A'],['filter.can','filter.gasket','filter.head'],['SST 09228-64010']);
      item('element','filter.can','filter head','Element with gasket','One unit',f+' · 23303','assembly');
      if (transfer!=='no') {
        task('switch','Warning switch transfer',['element'],['FU-4 §3B–C'],['filter.ring','filter.switch','filter.can'],['Pliers for switch removal'],['Fuel for seal wetting']);
        item('switch','filter.ring','warning switch','Switch O-ring',transfer==='yes'?'Renew':'If transferred',f+' · 23338','seal');
      }
      if (transfer!=='yes') block('switch','Resolve the switch arrangement before accepting the transfer procedure.');
      if (transfer!=='no') {
        task('filter-close','Seat element, prime and reconnect',['switch'],['FU-5 §3D–5'],['filter.head','filter.gasket','filter.primer','filter.connector'],['Hand primer'],['Fuel for gasket wetting and priming']);
        task('filter-test','Filter leak check',['filter-close'],['FU-5 §6'],['filter.can','filter.switch','filter.drain']);
      }
    }
  }
  family='pump';
  const swap = pump==='replace'||pump==='both';
  const inspect = pump==='inspect'||pump==='both';
  if (swap||inspect) {
    const coldTargets = acsd==='no' ? [] : ['pump.acsd'];
    task('pump-id','Pump identity and application',[],['2202-0002 · 22100','proc-injection-pump-timing'],['pump.body','pump.boost',...coldTargets]);
    block('pump','Match full pump tag and revision, date, market, transmission, BACS, cold advance and other optional controls. Keep calibration and adjustment locked.');
  }
  if (inspect) {
    task('timing-before','Inspection of existing pump',['pump-id'],['proc-injection-pump-timing','EM-23–26'],['pump.head','pump.plunger','pipes.line5',...(acsd==='no'?[]:['pump.acsd'])],['Dial indicator','SST 09275-54011','Crank position reference']);
    item('timing-before','pump.head','original pump · plug','Original pump plug gasket','Renew if opened','EM-26 §9','seal');
    task('timing-validation','Inspection closeout and leak check',['timing-before'],['EM-26 §9–13'],['pump.head','pipes.unions']);
  }
  if (swap) {
    const parents = [inspect?'timing-validation':'pump-id'];
    if(acsd!=='no'){
      task('cold','Cold advance coolant branch',parents.slice(),['FU-28 §1, 7','FU-94 §9','CO-4–5'],['pump.acsd','radiator.core'],[],['Coolant · verify specification and amount']);
      if(acsd==='unknown') block('cold','Determine whether the thermo-wax device and its coolant hoses are present. Coolant work is conditional.');
      if(acsd==='yes') parents.push('cold');
    }
    task('pump-access','Timing drive and external connections',parents,['FU-28 §2–12','EM-33–34'],['timing.belt','timing.lower','pump.boost','pump.body','lines.clean']);
    task('pipes','Complete pipe removal scope',['pump-access'],['FU-28 §13 → FU-9 §2','FU-94 §3 → FU-15 §3'],['pipes.unions','pipes.clamps','pump.delivery',...all.map(c=>'pipes.line'+c)]);
    nozzleEnds('pipes','FU-28 §13 / FU-94 §3');
    for(const c of all) item('pipes','pipes.unions','C'+c+' · pump','Pump-end union','Joint exposure','FU-28 §13 / FU-94 §3','interface');
    block('pipes','Verify actual pipe routing and clamps. Use the 1HD-T row where FU-94 references a procedure for other engines. Never infer a port letter from a cylinder number.');
    task('pump-mount','Drive, flange and stay joints',['pipes'],['FU-28–29 §14','FU-93–94 §1'],['pump.body','pump.shaft','timing.case','timing.pumpGear'],['SST 09330-00021','SST 09213-60017 set','SST 09950-20017'],['Engine oil for pump O-ring']);
    for(const n of [1,2]) item('pump-mount','timing.case','flange '+n,'Flange nut','Reuse open','2202-0002 · h3 / FU-93 §1f','hardware');
    item('pump-mount','pump.body','pump to case','Pump mounting O-ring','Renew','2202-0002 · h4 / FU-93 §1b','seal');
    item('pump-mount','pump.body','stay to pump','Stay bolt','Check seating','FU-93 §1g','hardware');
    item('pump-mount','timing.pumpGear','drive gear','Drive gear O-ring','Renew','FU-94 §1h','seal');
    item('pump-mount','timing.pumpGear','gear set nut','Gear nut','Reuse open','FU-94 §1i–j','hardware');
    item('pump-mount','pump.body','complete pump','Injection pump assembly','Check revision',serviceOperations.pump.view+' · 22100','assembly');
    task('timing-after','Post-install timing check',['pump-mount'],['FU-94 §2 → EM-24','EM-23–26'],['pump.head','pump.plunger',...(acsd==='no'?[]:['pump.acsd'])],['Dial indicator','SST 09275-54011','Crank position reference']);
    item('timing-after','pump.head','replacement pump · plug','Replacement pump plug gasket','Renew if opened','EM-26 §9','seal');
    task('reconnect','Pipes, controls and timing drive',['timing-after'],['FU-94 §3–14'],['pipes.unions','pump.boost','timing.belt','timing.lower']);
    task('pump-test','Coolant applicability, leaks and speed checks',['reconnect'],['FU-95 §15–17','EM-27'],['pump.body',...(acsd==='no'?[]:['radiator.core'])]);
    block('pump-service','Confirm the exact removal and installation sequence, equipment branches, tooling, pipe restoration and timing setup with a mechanic.', 'mechanic');
  }
  if (radiator) {
    family='radiator';
    task('cooling','Check level, condition and airflow',[],['CO-4 §1–2','CO-12 · cleaning','1601-0003'],
      ['radiator.reservoir','radiator.core','radiator.fan','radiator.hub','cooler.condenser']);
    task('cap','Distinguish cap relief from system leakage',['cooling'],['CO-12 §1'],
      ['radiator.cap','radiator.reservoir'],['Radiator cap tester']);
    task('retention','Review cooling circuit pressure retention',['cooling'],['CO-12 §2'],
      ['radiator.core','radiator.tanks','radiator.upper','radiator.lower','radiator.water','turbo.water'],['Radiator cap tester']);
    task('coolant','Coolant change scope and cold-system precautions',['cooling'],['CO-4 §3a–c','CO-5 §3d–g'],
      ['radiator.core','radiator.cap','radiator.reservoir'],[],['Coolant · verify specification and amount']);
    task('radiator-fit','Compare core, hose, shroud and mount interfaces',[],['1603-0005','1603-0009','1601-0003'],
      ['radiator.core','radiator.tanks','radiator.upper','radiator.lower','radiator.fan','radiator.hub']);
    task('cooler-route','Trace automatic cooler lines independently',['radiator-fit'],['3514-0002 · automatic application'],
      ['automatic.case',...(coolerRoute==='external'?[]:['radiator.tanks'])]);
    const routing = {
      unknown: 'Trace both transmission cooler lines. A catalog drawing does not prove a radiator connection.',
      radiator: 'Compare actual tank ports, pipe unions, seal design and any additional cooler in series.',
      external: 'Verify whether the tank is bypassed and document the separate cooler, routing and supports.',
      changed: 'Document every adapter and bypass on the modified circuit before identifying replacement parts.',
    };
    block('cooler-fit',routing[coolerRoute]);
    block('cooling-layout','Identify radiator markings, mounts, insulators, shroud clearance, hose ends, heater circuits and previous modifications.');
    task('radiator','Radiator replacement evidence hold',['cap','retention','coolant','cooler-route'],
      ['1603-0005','1603-0009','3514-0002','CO-12 · inspection only'],['radiator.core','radiator.tanks']);
    block('radiator','Need the applicable chassis removal and installation pages, fastener and seal requirements, and specific fluid and refill procedures.', 'documentation');
    block('cooling-check','Confirm isolation, safe sequence and post-work refill, air removal and leak checks. Never open a hot cooling system. HDJ80 capacity rows do not establish the HDJ81 fill.', 'mechanic');
  }
  const chargeKit=intercooler ? options.chargeKit : undefined;
  const study=chargeRoute==="top" ? reviewKit(chargeKit) : undefined;
  if (intercooler) {
    family='intercooler';
    task('air-baseline','Trace the existing air path and boost signal',[],['1703-0004','1701-0005','1701-0006','TC-8 §1','TC-10 §2','TC-15 §11'],
      ['turbo.compressor','turbo.intake','valvetrain.inlet','engine.head','pump.boost']);
    task('charge-measure','Review the original boost test separately',['air-baseline'],['TC-8 §3 · existing system only'],
      ['turbo.intake','pump.boost'],['Turbocharger pressure gauge','Three-way union']);
    const top = chargeRoute === 'top';
    const front = chargeRoute === 'front';
    task('charge-route',top?'Top mount clearance review':front?'Front mount clearance review':'Compare routing options',
      ['air-baseline'],['TC-9 · original assembly context','1701-0005','1701-0006'],
      ['turbo.intake',...(front?[]:['bonnet.panel']),...(top?[]:['grille.frame','cooler.condenser','radiator.core'])]);
    block('charge-fit',top
      ? 'Measure bonnet clearance through engine movement, duct path and support points. Verify access to the service joints.'
      : front ? 'Measure the grille, condenser and radiator stack, pipe crossings and support points. Check for chafing and airflow obstruction.'
      : 'Choose a proposed route for comparison. Record outlet and inlet dimensions, available space and mounting points.');
    if (study) task('charge-open','Open charge path and protect joints',['charge-route','charge-measure'],[study.instructions],['turbo.intake']);
    task('proposal',study?'Review documented installation':'Proposed intercooler installation hold',study?['charge-open']:['charge-route','charge-measure'],
      study?[study.instructions]:["TC-5 / TC-8 · original system checks only"],['turbo.compressor','turbo.intake','valvetrain.inlet']);
    if (study) {
      if(study.gaps?.some(g=>checkGap(study,g.item).state==="interference"))
        block('charge-collision','A reviewed envelope exceeds the measured space. Reconcile interference before pricing installation.','mechanic');
      task('charge-close','Reconnect charge path and verify signal and leaks',['proposal'],[study.instructions],['turbo.intake','pump.boost']);
      for (const piece of study.items) {
        const title=items.find(i=>i[0]===piece.id)![1];
        for(let i=1;i<=piece.quantity;i++)
          item('proposal',itemSite(study.sku,piece.id),position(piece.id,i),title,'One unit',study.instructions,'assembly');
      }
    } else block('proposal','Obtain manufacturer, exact kit revision, application, installation instructions and parts list including brackets, pipes, couplers, clamps and fasteners.', 'documentation');
    block('charge-check','Have a mechanic confirm structural support, movement, signal routing and the kit-specific leak and boost test method. The factory check cannot certify a modified system.', 'mechanic');
    if (!selected.length && (intakePipe !== 'original' || (study && study.intake !== 'retain')))
      block('intake-layout', intakePipe === 'unknown'
        ? 'Scope → Intake pipe comparison. Verify the existing pipe and whether the kit retains it.'
        : 'Scope → Intake pipe comparison. Resolve changed or contradictory pipe, gasket and signal routing evidence before pricing.');
    if (selected.length && (!study || study.intake!=='retain' || intakePipe!=='original')) block('intake-overlap','Holder access touches the intake pipe. Confirm whether the kit replaces it before sharing removal work or counting a factory refit gasket.', 'mechanic');
    if ((radiator && !top) || (study && (radiator || study.cooling!=='independent'))) block('front-overlap','Check shared front access and cooling airflow before combining these jobs. No shared fasteners or fluid operations assumed.', 'mechanic');
  }
  family='pump';
  if(selected.length && swap) block('union-overlap','Six nozzle ends appear in both scopes. Confirm one continuous disassembly before counting the work once. Keep distinct closure checks.', 'mechanic');
  if(radiator && swap && acsd!=='no') block('coolant-overlap','Review possible coolant overlap. The radiator removal method and combined sequence are unresolved.', 'mechanic');
  // Keep links to each tool user. Common equipment can serve multiple
  // tasks, whereas seal faces remain separate physical positions.
  const resources = (field: 'tools' | 'materials') => {
    const byName = new Map<string, string[]>();
    for (const step of tasks.values()) {
      for (const name of step[field]) {
        const uses = byName.get(name) ?? [];
        uses.push(step.id);
        byName.set(name, uses);
      }
    }
    return [...byName].map(([name, owners]) => ({name, owners}));
  };
  const drawings = serviceDrawings.filter((d) => d.family === 'radiator' ? radiator : intercooler);
  for (const d of drawings) sourceSet.add(d.id);
  return {chargeKit,study,configuration:{head,transfer,acsd,intakePipe}, drawings, tools: resources('tools'), materials: resources('materials'), baseline:'1992-01 · HDJ81V-RNPEX · 791140 · 1HD-T',installed:'Unverified' as const,
          selected,tasks:[...tasks.values()],slots:[...slots.values()],holds:Object.fromEntries(holds),
          proposed:intercooler?['Intercooler']:[],serviceReady:false as const,sourceIds:[...sourceSet]};
}
export type ServiceReview = ReturnType<typeof planService>;
