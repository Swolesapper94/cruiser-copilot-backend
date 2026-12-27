// Canonical read-only model. The explorer exporter copies this module verbatim
// for offline use. No vehicle identifier, owner record or service values here.
export const serviceOperations = {
  holder: { name: "Injector holder", target: "injectors.holder", intent: "replacement", view: "2201-0002", callout: "23600", checks: ["seating", "leakoff", "pipe"] },
  filter: { name: "Fuel filter", target: "filter.can", intent: "replacement", view: "2302-0001", callout: "23303", checks: ["element", "water", "prime"] },
  pump: { name: "Injection pump", target: "pump.body", intent: "inspection or replacement", view: "2202-0002", callout: "22100", checks: ["timing"] },
  radiator: { name: "Radiator", target: "radiator.core", intent: "replacement review", view: null, callout: null, checks: ["coolantLoss", "airflow"] },
  intercooler: { name: "Intercooler", target: "turbo.intake", intent: "proposed modification", view: null, callout: null, checks: ["airPath"] },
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
};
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
         acsd = 'unknown', radiator = false, intercooler = false} = options;
  if (!Array.isArray(holders) || holders.some(c => !Number.isInteger(c) || c < 1 || c > 6)
      || ![filter,radiator,intercooler].every(v => typeof v === 'boolean')
      || !['unknown','heated','standard','modified'].includes(head)
      || ![transfer,acsd].every(value => ['yes','no','unknown'].includes(value))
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
    nozzleEnds('access', 'FU-16 §2 / FU-26 §3');
    task('return','Common leak-off assembly',['access'],['FU-16 §3','FU-26 §2'],['pipes.tail','pipes.leakage','pipes.bolts','pipes.washers']);
    item('return','pipes.leakage','common','Leakage pipe','Inspect route',h+' · 23760','assembly');
    for(const c of all) {
      item('return','pipes.bolts','C'+c,'Hollow bolt','Reuse open',h+' · 23627A','hardware');
      for (const face of ['upper','lower']) item('return','pipes.washers','C'+c+' · '+face,'Return gasket','Renew',h+' · 23627B','seal');
    }
    block('holder','Match holder revision and kit contents at each selected position.');
    block('clamp','Confirm clamp hardware condition, required tools and renewal rules.', 'mechanic');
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
    task('holder-close','Restore return, pipe and intake joints',holderJobs,['FU-26 §2–4'],['pipes.leakage','pipes.unions','turbo.intake']);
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
    task('timing-after','Post-install timing check',['pump-mount'],['FU-94 §2 → EM-24','EM-23–26'],['pump.head','pump.plunger',...(acsd==='no'?[]:['pump.acsd'])],['Dial indicator','SST 09275-54011','Crank position reference']);
    item('timing-after','pump.head','replacement pump · plug','Replacement pump plug gasket','Renew if opened','EM-26 §9','seal');
    task('reconnect','Pipes, controls and timing drive',['timing-after'],['FU-94 §3–14'],['pipes.unions','pump.boost','timing.belt','timing.lower']);
    task('pump-test','Coolant applicability, leaks and speed checks',['reconnect'],['FU-95 §15–17','EM-27'],['pump.body',...(acsd==='no'?[]:['radiator.core'])]);
    block('pump-service','Confirm the exact removal and installation sequence, equipment branches, tooling, pipe restoration and timing setup with a mechanic.', 'mechanic');
  }
  if (radiator) {
    family='radiator';
    task('cooling','Cooling diagnosis and interfaces',[],['CO-4–5','CO-12'],['radiator.core','radiator.cap','radiator.upper','radiator.lower','radiator.fan'],['Radiator cap tester for inspection']);
    task('radiator','Radiator replacement evidence hold',['cooling'],['CO-12 · inspection only'],['radiator.core','radiator.tanks','cooler.condenser']);
    block('radiator','Need vehicle-specific removal and installation evidence, actual hose, cooler and shroud interfaces, mounts, fasteners, coolant specification and validation.', 'documentation');
  }
  if (intercooler) {
    family='intercooler';
    task('proposal','Proposed intercooler fit review',[],['airPath · TC-5 / 8 / 9 · existing charge path'],['turbo.compressor','turbo.intake','engine.head']);
    block('proposal','Obtain exact kit and installation instructions, measured routing and clearances, support and hose details, and mechanic review. No fitted hardware inferred.', 'documentation');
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
  return {tools: resources('tools'), materials: resources('materials'), baseline:'1992-01 · HDJ81V-RNPEX · 791140 · 1HD-T',installed:'Unverified' as const,
          selected,tasks:[...tasks.values()],slots:[...slots.values()],holds:Object.fromEntries(holds),
          proposed:intercooler?['Intercooler']:[],serviceReady:false as const,sourceIds:[...sourceSet]};
}
export type ServiceReview = ReturnType<typeof planService>;
