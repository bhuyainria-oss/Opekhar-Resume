// The bold start of a point, such as "Staff training:" - found by fixed rules, no AI.
// A label only says what the sentence itself says. A label the user typed always wins.
const Lead = (() => {
  const CUT = '(?:cut|cuts|cutting|reduced?|reducing|lower(?:ed)?|shorten(?:ed)?|saved?|halved?|trim(?:med)?|decreased?|minimised?|brought down|slashed|sped up|speed(?:ed)? up|accelerated?)',
    UP = '(?:raised?|increased?|grew|grow|grown|doubled?|tripled?|improved?|boost(?:ed)?|extend(?:ed)?|lift(?:ed)?|expand(?:ed)?|exceeded?|strengthen(?:ed)?)',
    HEAD = '(?:led|lead|head(?:ed)?|manage[ds]?|supervised?|direct(?:ed)?|guided?|oversaw|oversee|coordinated?|ran|run)',
    MAKE = '(?:built|build|created?|develop(?:ed)?|design(?:ed)?|made|make|introduced?|launch(?:ed)?|start(?:ed)?|set up|establish(?:ed)?|implement(?:ed)?|founded|open(?:ed)?|initiated?|rolled out|roll out|produced?|brought in|put in place)',
    LOOK = '(?:check(?:ed)?|inspect(?:ed)?|test(?:ed)?|control(?:led)?|monitor(?:ed)?|review(?:ed)?|verif(?:y|ied)|examined?|audit(?:ed)?|measured?|tracked|track)',
    CARE = '(?:cared? for|look(?:ed)? after|treat(?:ed)?|bathed?|wash(?:ed)?|fed|feed|nursed?|dressed?|turned|supported|support|assist(?:ed)?(?: with)?|accompan(?:y|ied)|comfort(?:ed)?)',
    PLAN = '(?:plan(?:ned)?|organised?|arranged?|schedul(?:e|ed)|prepared?|coordinated?|book(?:ed)?|set)',
    SHOW = '(?:train(?:ed)?|coach(?:ed)?|mentor(?:ed)?|onboard(?:ed)?|instruct(?:ed)?|brief(?:ed)?|induct(?:ed)?|introduced?|showed|show|taught|teach|educated?|qualified)',
    FIX = '(?:repair(?:ed)?|fix(?:ed)?|servic(?:e|ed)|maintain(?:ed)?|replaced?|rebuilt|rebuild|restored?|overhaul(?:ed)?|found and fixed|changed?|solved?|resolved?|seal(?:ed)?)',
    TALK = '(?:advised?|consult(?:ed)?|recommend(?:ed)?|guided?|inform(?:ed)?|explain(?:ed)?|answer(?:ed)?|assist(?:ed)?|help(?:ed)?|support(?:ed)?|serve[ds]?|welcomed?|greet(?:ed)?|received?|handled?|calm(?:ed)?|contact(?:ed)?|call(?:ed)?|phoned?|respond(?:ed)?)',
    STAFF = '(?:employees|staff|workers?|colleagues?|team members|members of staff|people|assistants?|trainees?|apprentices?|interns?|starters?|joiners?|recruits?|volunteers?|cashiers?|waiters?|drivers?|cooks?|chefs?|nurses?|cleaners?|technicians?|electricians?|engineers?|developers?|designers?|analysts?|consultants?|agents?|clerks?|guards?|teachers?|trainers?|lawyers?|paralegals?|secretar(?:y|ies)|administrators?|receptionists?|managers?|supervisors?|leaders?|leads|operators?|pickers?|packers?|porters?|roofers?|painters?|plumbers?|carpenters?|gardeners?|bakers?|butchers?|mechanics?|therapists?|midwives|doctors?|carers?|educators?|editors?|journalists?|researchers?|translators?|accountants?|bookkeepers?|buyers?|planners?|architects?|surveyors?|officers?|pilots?|paramedics?|firefighters?|coaches|tutors?|scouts?|freelancers?|students?|temps|crew|helpers?|housekeepers?|stylists?|hairdressers?|beauticians?|tailors?|specialists?|professionals?|advisers?|advisors?|coordinators?|representatives?|reps|foremen|inspectors?|librarians?|musicians?|photographers?|illustrators?|writers?|scientists?|technologists?|assemblers?|welders?|machinists?)',
    GUEST = '(?:customers?|clients?|shoppers?|callers?|buyers?|visitors?|members?|users?|citizens?|passengers?|tenants?|travellers?|tourists?)';
  const S = Object.entries({ CUT, UP, HEAD, MAKE, LOOK, CARE, PLAN, SHOW, FIX, TALK, STAFF, GUEST });
  // First the main clause is asked, then the whole sentence. The first line that fits gives the label.
  const RULES = `
^(?:monitor(?:ed)?|track(?:ed)?|report(?:ed)?|measured?) .*(?:kpis?|key figures|sales|targets) > Performance reporting
^support(?:ed)? the .*(?:department|team) > Cross-team collaboration
promotional|canva|email campaigns? > Marketing
\\bpitch(?:es)?\\b > Presentations
^(?:proposed|suggested|came up with|recommended).*(?:layout|process|step|workflow|system|procedure|route|way) > Process optimisation
^cut .*hair\\b > Hair and beauty
^CUT (?:the )?time to (?:spot|respond|detect|find|answer|react) > Fast response
^CUT .*(?:late |delays?|lateness) > Punctuality
^(?:introduced?|set up|started|brought in) .*(?:barcode|scanners?|scanning|routine|picking|labels|checks?|system|sheet|method) > Process improvement
^(?:handled?|did|do|carried out|made|make|ran|run|joined|managed?) .*(?:stock counts?|stocktak|inventory) > Inventory control
^CUT .*(?:accident|injur|incident) > Workplace safety
^CUT .*(?:fall|infection|pressure sore|unrest|bed ?sore|medication error) > Patient safety
^CUT .*(?:staff turnover|turnover of staff|sick (?:days|leave)|absence|resignation) > Staff retention
^CUT .*(?:waste|scrap|leftover|packing material|packaging|plastic|paper use|offcut) > Waste reduction
^CUT .*(?:energy|electricity|fuel|heating|co2|emission|water use|power use) > Energy savings
^CUT .*(?:missed app|no-shows?|cancellations?|waiting list) > Appointment planning
^CUT .*(?:cost|spend|expense|price|fee|rate for|premium|debt|overtime|[€$£]|amount|budget|bill) > Cost control
^CUT .*(?:error|mistake|fault|defect|return rate|returns|bugs?|complain|damage|loss|shrinkage|gaps|difference|wrong|missing|rejects?|reclamation) > Quality improvement
^CUT .*(?:load(?:ing)? time|page load|release|build time|data load|downtime|outage|crash) > Performance optimisation
^CUT .*(?:wait|queue|response|reply|answer|call time|handling time|delivery time|lead time|turnaround) > Faster service
^CUT .*(?:time|hours?|days?|weeks?|closing|steps?|paperwork|work(?:load)?|minutes?|clients? # hours) > Process improvement
^CUT > Efficiency
^UP .*(?:employee|staff) satisf > Staff satisfaction
^UP .*average sale > Sales growth
^UP .*(?:inspection|audit|hygiene) > Quality improvement
^UP .*(?:guest).*(?:rating|satisf|score|review) > Guest satisfaction
^UP .*(?:rating|satisf|score|review|recommend) > Customer satisfaction
^UP .*(?:sales|revenue|turnover|orders?|bookings?|basket|profit|income|margin|contracts?|conversion|closing|offers|spend|accepted|market share|earnings) > Sales growth
^UP .*(?:follower|reach|views|traffic|visitors?|visits|members|sign-ups?|subscribers|readers|listeners|audience|attendance|theatre use|participants|client base|customer base|newsletter|awareness) > Audience growth
^UP .*(?:donation|funds|grant) > Fundraising
^UP .*(?:accura|quality|coverage|punctual|reliab|availab|on time|precision|yield) > Quality improvement
^UP .*(?:output|productiv|capacity|throughput|places|occupancy|utili|speed|efficien|picking) > Productivity
^UP .*(?:pass rate|grades?|marks|exam|results of) > Learning results
^UP .*(?:process|workflow|procedure|filing|ordering) > Process improvement
^UP .*(?:opening hours) > Customer service
^UP .*(?:safety) > Workplace safety
^UP .*(?:mobility|strength|condition|health) > Patient care
^(?:raised) .*(?:money|[€$£]|# (?:for|in)|euros?|dollars) > Fundraising
^UP > Growth
^(?:won|win|secured?|earned|received|obtained|gained) .*(?:grant|funding|donation|sponsor|donor) > Fundraising
^(?:won|win|secured?|earned|received|gained) .*(?:award|prize|medal|competition|guide|star) > Awards
^(?:won|win|acquired?|gained|gain|secured?|brought in|bring in|attract(?:ed)?|signed|sign) .*(?:customers?|clients?|members?|contracts?|projects?|orders?|accounts?|companies|compan(?:y|ies)|enquiries|partners?|developers|restaurants|shops|subscribers|tender|deals?|developments|# worth) > New business
^(?:won|win) .*(?:schools?|partners) > Partnerships
^(?:won|win) > New business
^(?:found|identif(?:y|ied)|detect(?:ed)?|discover(?:ed)?|noticed|spotted|uncovered) .*(?:savings?|cheaper|better price) > Cost control
^(?:found|identif(?:y|ied)|detect(?:ed)?|discover(?:ed)?|noticed|spotted) .*(?:weak point|vulnerab|security|phishing|fraud|theft|stealing) > Risk detection
^(?:found|identif(?:y|ied)|detect(?:ed)?|discover(?:ed)?|noticed|spotted|corrected|merged) .*(?:error|mistake|duplicate|bugs?|fault|wrong|difference|address|missing) > Error detection
^(?:recruit(?:ed)?|hired?|interviewed .*(?:applicants|candidates)|screen(?:ed)?.*(?:appli|cv|candidate|resume)|fill(?:ed)? # .*positions?|fill(?:ed)? .*(?:positions?|vacanc)|staffed) > Recruitment
(?:job adverts?|job interviews?|job ads|applicants|candidates|vacanc|recruit(?:ment|ing)|applications? (?:for|from) (?:jobs|candidates)|accepted offers) > Recruitment
^(?:conducted|did|held|hold|carried out|attended).*(?:appraisal|yearly reviews|feedback talks|staff meetings) > People development
yearly reviews for|appraisals?\\b|development talks > People development
^(?:taught|teach|tutor(?:ed)?) .*(?:pupils?|students|children|lessons?) > Teaching
^train(?:ed)? # (?:\\w+ )?STAFF > Staff training
^SHOW .*(?:patients?|parents|mothers|famil|relatives|couples).* > Patient education
^(?:taught|teach|tutor(?:ed)?) .*(?:STAFF|new |the team) > Staff training
^(?:showed|show|introduced) .*(?:customers?|guests|visitors|flats?|houses?|homes|tourists|classes) > Client support
^SHOW .*(?:regular clients|members|athletes|players|runners|clubs?|youth teams?|football|swimm) > Coaching
^(?:taught|teach|tutor(?:ed)?|gave|give|held|hold|ran|run|added|delivered) .*(?:lessons?|class(?:es)?|pupils?|courses?|seminars?|students|children|homework|swim|school|lectures?|dance|drums|piano|guitar|language|english|german|german) > Teaching
^(?:plan(?:ned)?|prepared?|marked|corrected|graded|write|wrote) .*(?:lessons?|homework|exams?|tests for|essays|pupils|coursework|teaching material|curriculum|class trips?) > Lesson planning
^(?:showed|show|introduced) (?:# |the |our |all |my )*(?:new )?(?:STAFF)\b > Staff training
^(?:train(?:ed)?|coach(?:ed)?|mentor(?:ed)?|onboard(?:ed)?|instruct(?:ed)?|induct(?:ed)?|brief(?:ed)?) .*(?:STAFF|teams?|new |departments) > Staff training
(?:onboarding|training (?:plan|course|material|programme|session|days?)|workshops\\b|workshop (?:for|on|with|about)|e-learning|training sessions?|welcome guide|handbook) > Staff training
^(?:train(?:ed)?|coach(?:ed)?|mentor(?:ed)?) > Staff training
^(?:taught|teach|tutor(?:ed)?) > Teaching
^(?:completed|passed|attended|finished|did) .*(?:training|course|exam|licen[cs]e|certificate|practice hours|practical|hours in|theory|qualification) > Professional training
^(?:worked in|rotated).*(?:departments?|training) > Professional training
^(?:learned|learnt) > Professional training
^(?:stood in|cover(?:ed)? for|fill(?:ed)? in|step(?:ped)? in|ran .*stand-in|deputised|replaced (?:the|my|our) (?:manager|boss|supervisor|team lead)|took over .*(?:when|while|for the)) > Deputy management
payroll|wages > Payroll
^HEAD .*(?:projects?|programmes?|redesign|construction of|renovation|rollout|roll-out|move of|relocation|implementation|migration|conversion|tests?|studies|series|purchase of) > Project management
^HEAD .*(?:campaigns?|social media|newsletter|marketing) > Campaign management
^HEAD .*(?:tours?|excursions?|visitors? (?:through|around)|groups? of (?:tourists|visitors|guests)) > Guided tours
^HEAD .*(?:events?|fairs?\\b(?! shifts)|festivals?|holiday camps?|camps?|conference|concerts?|wedding|parties) > Event management
(?:standards?|guidelines?|style guides?|house rules|rules for|clear rules) > Quality standards
^(?:lead|led|head(?:ed)?|guide|supervise[ds]?|manage[ds]?) (?:a |the |up to )?(?:team|group|crew|shift|department|staff|unit)\\b > Team leadership
^(?:lead|led|head(?:ed)?|guide|supervise[ds]?|manage[ds]?) # (?!.*(?:accounts|clients|calendars|databases|sites|shops|stores)) > Team leadership
^HEAD .*(?:budgets?|accounts?|investments?) > Budget control
^(?:manage[ds]?|ran|run) .*(?:databases?|servers?|networks?|systems?|it infrastructure|website|cloud|platforms?) > System administration
^HEAD .*(?:stock count|stock|warehouse|inventory) > Inventory control
^HEAD .*(?:calendars?|diar(?:y|ies)|appointments?|schedules?|rota|roster) > Scheduling
^HEAD .*(?:machines?|production|lines?|plant\\b|presses|cranes?|kiln) > Production
^HEAD .*(?:kitchen) > Kitchen management
^HEAD .*(?:shop|store|branch|restaurant|café|cafe|bar\\b|hotel|site|depot|home with|home for|practice|clinic|department|office|ward|gym|salon|bakery|farm|library|museum|centre|company|business|operations|market stall|house|pool|school|nursery|floor) > Operations management
^HEAD .*(?:meetings?|workshops?|training) > Meetings
^(?:led|lead|head(?:ed)?|manage[ds]?|supervised?|guided?|oversaw|oversee|direct(?:ed)?|ran|run|coordinated?|assign(?:ed)?|delegated?) .*(?:STAFF|teams?|shifts?|department|groups?|companies) > Team leadership
^(?:led|lead) > Leadership
^(?:assign(?:ed)?|delegated?|allocated?|distributed? (?:the )?(?:work|tasks)) > Task allocation
^(?:plan(?:ned)?|wrote|write|made|make|set|created?|drew up|prepared?|organised?|schedul(?:e|ed)) .*(?:shifts?|rotas?|rosters?|duty|timetables?|working hours|staff plan|work plans?|weekly plans?|STAFF per) > Shift planning
^(?:schedul(?:e|ed)) .*STAFF > Shift planning
^(?:plan(?:ned)?|book(?:ed)?|arranged?|organised?).*(?:trips?|travel|flights?|hotels?(?: rooms)?|business trips) > Travel planning
^(?:rebooked) > Problem solving
^PLAN .*(?:routes?|tours|deliver(?:y|ies)|shipments?|loads|transport|trucks) > Route planning
^PLAN .*(?:budget) > Budget planning
^PLAN .*(?:appointments?|calendars?|diar(?:y|ies)|meetings?|consultations|interviews|viewings) > Scheduling
^(?:plan(?:ned)?|organised?|arranged?|coordinated?|held|hold|hosted?|set up|decorated?) .*(?:events?|part(?:y|ies)|weddings?|festivals?|fairs?|concerts?|open days?|conferences?|exhibitions?|banquets?|functions?|trade fair|celebrations?|team days|clothing drive|summer|christmas|tournament|gala|show) > Event planning
^PLAN .*(?:activities|excursions|games|holiday) > Activity planning
^(?:plan(?:ned)?) .*(?:repairs?|maintenance|servicing) > Maintenance planning
^(?:plan(?:ned)?) .*(?:output|production|lines|capacity|orders) > Production planning
^(?:plan(?:ned)?) .*(?:sales) > Sales planning
^(?:plan(?:ned)?|managed?|coordinated?|delivered|finish(?:ed)?|completed?|deliver) .*(?:projects?|bridges|buildings?|homes|centre|wing|cranes|sites?|houses|programme|wards?|floors|on time|early|budget|rooms|extension) > Project management
^(?:set|agreed?|negotiated?|renegotiated?|fixed) .*(?:works council|union) > Labour relations
^(?:agreed?|negotiated?|renegotiated?|haggled) .*(?:savings?|discount|prices?|rates?|suppliers?|contracts?|terms|conditions) > Contract negotiation
^(?:agreed?|negotiated?|renegotiated?|haggled) > Negotiation
^(?:compared?|collected and compared|obtain(?:ed)?) .*(?:offers?|prices?|suppliers?|quotes?) > Price comparison
(?:audit(?:ed)? .*suppliers|work with # suppliers|suppliers? (?:relations|management)|with (?:# )?(?:suppliers|factories)|contact with suppliers|spoke with suppliers|supplier) > Supplier management
^placed .*orders > Purchasing
^(?:order(?:ed)?|buy|bought|purchased?|procured?|sourced?|picked and bought|chose) .* > Purchasing
^(?:count(?:ed)?|balanced?|closed?|reconciled?|cashed up) .*(?:tills?|cash|takings|registers?) > Cash handling
^(?:operated?|work(?:ed)?(?: at)?|ran|run) .*(?:tills?|checkout|cash register|cash desk) > Cash handling
(?:cash (?:desk|register)|\\btills?\\b|takings|payments? by card|card payments?) > Cash handling
^(?:count(?:ed)?|carried out|did|joined|reconciled?|track(?:ed)?|kept|keep|monitor(?:ed)?) .*(?:stocks?|inventor|spare parts store|storage) > Inventory control
(?:stock (?:counts?|levels?|take|control|differences|checks?|lists?|records?)|inventory|stocktak|stockroom|storage locations?|goods in stock) > Inventory control
^(?:restocked|refill(?:ed)?|fill(?:ed)?|stack(?:ed)?|topped up|stock(?:ed)?) .*(?:shel|aisles?|fridges?|racks?|machines?|counter|stock|displays?|goods) > Stock replenishment
^(?:pick(?:ed)? and pack(?:ed)?|pick(?:ed)? .*orders|pack(?:ed)?|wrapped|processed .*orders|fulfilled).* > Order fulfilment
^(?:load(?:ed)?|unload(?:ed)?|ship(?:ped)?|dispatch(?:ed)?|sent out .*(?:goods|parcels)|weigh(?:ed)? .*(?:parcel|truck)|received .*(?:goods|deliver)|moved? .*(?:pallets?|tons|goods|containers?|material)|tracked .*(?:shipments?|trucks|parcels|containers)|cleared .*(?:customs|shipments)) > Logistics
^(?:drove|drive) .*(?:forklift|crane|tractor|excavator|harvester|digger) > Machine operation
^(?:drove|drive|transport(?:ed)?|carry|carried) .*(?:guests?|passengers?|patients?|children|people|pupils|ambulance) > Passenger transport
^(?:deliver(?:ed)?|supply|supplied|brought|bring) .*(?:goods|parcels?|letters?|newspapers?|meals?|food|orders?|post|packages?|customers?|homes|restaurants|flowers|groceries|furniture|blankets|bread) > Deliveries
^(?:drove|drive) > Driving
forklift > Machine operation
^(?:manned|patrol(?:led)?|guard(?:ed)?|secured? (?:the )?(?:site|building|entrance|doors)|locked|watched|controlled access|stopped .*(?:thie|fight|burglar)|caught .*thie|open about # doors|monitored .*(?:cameras|entrance)) > Security
(?:security (?:cameras?|checks?|rounds?|guard)|surveillance|cctv|thieves|shoplift|access control|patrols?) > Security
(?:first aid|fire drill|evacuat|safety (?:briefing|rules|checks?|training|checklists?|systems?|inspection|instructions)|accident|risk assessment|protective|helmets?|serious accidents) > Workplace safety
^(?:fought|extinguished|rescued|saved .*(?:people|lives)) > Emergency response
(?:emergenc(?:y|ies)|ambulance|resuscitat) > Emergency response
^(?:gave|give|administer(?:ed)?|prepared?|dispens(?:e|ed)|sorted) .*(?:medic(?:ation|ine)|injections?|infusions?|tablets|prescriptions?|pills) > Medication
prescriptions?|medication > Medication
^(?:took|take|draw|drew|collected|analysed?|test(?:ed)?|managed) .*(?:blood|samples?|swabs?|specimens?|x-rays?|scans?) > Lab work
(?:x-rays?|mri|\\bct\\b|ultrasound|scans? (?:of|for)|with # scans) > Diagnostics
^(?:assist(?:ed)?|help(?:ed)?|prepared?|carr(?:y|ied) out|perform(?:ed)?|support(?:ed)?|made ready).*(?:operations?|procedures?|surger|treatments?|operating) > Clinical assistance
^(?:assist(?:ed)?|help(?:ed)?|support(?:ed)?|accompanied) .*(?:births?|midwi) > Birth support
(?:care plans?|wounds?|patients?|residents|elderly|old people|older people|dementia|hospice|bedside|stroke|rehabilit) > Patient care
^(?:hold|held|gave|give|led|lead|run|ran|support(?:ed)?|treat(?:ed)?) .*(?:therapy|therap|exercis|massage|counselling) > Therapy
(?:speech exercises|physiotherap|therapy|counselling|hand splints|exercise plans) > Therapy
^LOOK .*(?:children|kids) > Childcare
^CARE .*(?:children|kids|bab(?:y|ies)|twins|toddlers|pupils|newborn) > Childcare
^(?:babysat|minded|played with|kept .*(?:kids|children)|took .*(?:kids|children)|read to .*children|supervised .*(?:children|kids|playground|break)) > Childcare
^CARE .*(?:animals?|dogs?|cats?|horses?|cows?|cattle|pigs|chickens|sheep|pets?) > Animal care
^(?:walked|fed|feed|milked|groomed|trained) .*(?:animals?|dogs?|cats?|horses?|cows?|cattle|pigs|chickens|sheep|pets?) > Animal care
(?:\\banimals?\\b|\\bdogs?\\b|horses?|cattle|stables|livestock|\\bpets?\\b) > Animal care
^(?:support(?:ed)?|help(?:ed)?|advised?|visit(?:ed)?|accompanied|found) .*(?:famil|young people|refugees|homeless|disab|special needs|people into|migrants|addict|unemployed) > Social support
(?:youth work|youth centre|young people|refugees|homeless|disabilit|special needs|families in|neighbourhood) > Social support
^(?:clean(?:ed)?|swept|sweep|mop(?:ped)?|polish(?:ed)?|vacuum(?:ed)?|disinfect(?:ed)?|sterilised?|wash(?:ed)?|tidied|scrubbed|iron(?:ed)?|dust(?:ed)?|kept .*(?:clean|tidy)|keep .*(?:clean|tidy)|emptied|made .*beds?|changed .*(?:beds?|linen|sheets)) > Cleaning and hygiene
(?:hygiene|haccp|disinfect|steril|cleanliness) > Hygiene
^(?:cook(?:ed)?|baked? ?(?:off)?|grill(?:ed)?|fried|fry|chopped|peeled|cut .*(?:vegetables|meat|cakes|bread)|plated|prepared? .*(?:food|salads?|meals?|breakfasts?|lunch(?:es)?|dinners?|dishes|ingredients|sandwich|starters|desserts|sauces|snacks|dough|drinks|bar\\b|buffet|coffee)|weighed and mixed|knead) > Food preparation
^(?:mix(?:ed)?|made|make|poured|serve[ds]?|invented) .*(?:drinks?|cocktails?|coffees?|beers?|wine|tea) > Bar and drinks
^MAKE .*(?:menus?|dish(?:es)?|cakes?|breads?|recipes?|cocktails?|sausages?|pastr(?:y|ies)|ice cream|soups?) > Menu development
^(?:serve[ds]?|waited|took .*orders?|brought .*(?:food|drinks|dishes|plates)|set .*tables?|laid .*tables?|cleared .*tables?|carried .*(?:plates|trays)|fill(?:ed)? .*(?:plates|glasses|buffet)) .* > Guest service
^(?:welcomed?|greet(?:ed)?|check(?:ed)? in|checked .*guests? in|received? .*(?:guests|visitors)|showed .*(?:guests|visitors)) > Guest service
\\b(?:guests?|hotel rooms|breakfast|tables?|restaurant)\\b > Guest service
^(?:handled?|resolved?|solved?|settled?|answer(?:ed)?|dealt with|calm(?:ed)?|process(?:ed)?|passed on|took|register(?:ed)?|clear(?:ed)? up|sorted out|kept calm|stayed calm) .*(?:complain|angry|returns?\\b|upset|refunds?|unhappy|difficult customers|claims|shouted) > Complaint management
(?:complaints?|angry|refunds) > Complaint management
^(?:settled?|resolved?|solved?|mediated?|calmed) .*(?:conflicts?|disputes?|fights?|arguments?|quarrels?) > Conflict resolution
^(?:answer(?:ed)?|made|make|took|take|handled?|forward(?:ed)?|returned) .*(?:calls?|phone|telephone) > Phone service
^(?:answer(?:ed)?|handled?|replied to|wrote|write|sent|solved?|respond(?:ed)? to|replied) .*(?:e-?mails?|enquir|inquir|letters?|messages|questions?|requests?|correspondence|chats?|tickets?|comments) > Customer enquiries
^FIX .*(?:tickets?|requests?|users?|payslip|problems? with|delays?) > Problem solving
^(?:support(?:ed)?|help(?:ed)?) .*(?:users?|sites|workplaces) > User support
^(?:sold|sell|upsold|persuaded|offered|closed .*(?:deals|sales)|let # flats|let .*flats) > Sales
^(?:reach(?:ed)?|hit|met|beat|exceeded?|achieved?) .*(?:sales|target|quota|revenue) > Sales targets
^(?:reach(?:ed)?|hit|met|achieved?) .*(?:views|readers|listeners|people|pupils) > Audience reach
^(?:reach(?:ed)?) .*(?:minutes|hours) > Fast response
(?:sales (?:calls|pitch|meetings|talks|target)|cold calls|(?:sales|new|qualified|generated) leads|called # leads|upsell|promotion|free samples|product demos?|test drives) > Sales
^TALK .*GUEST > Customer service
^(?:advised?|consult(?:ed)?|recommend(?:ed)?) > Advice
^visit(?:ed)? .*(?:GUEST|companies) > Client relations
^(?:look(?:ed)?) after .*(?:accounts|client) > Client relations
^(?:look(?:ed)?) after .*(?:building|keys|houses?|flats|halls?) > Building care
^(?:look(?:ed)?) after .*(?:plants|garden|farms?|meadow) > Gardening and harvest
^(?:hold|held) .*parent > Parent contact
parent (?:talks|evenings)|parents.? evening > Parent contact
^(?:kept|keep|stayed|stay|maintain(?:ed)?|built|build|nurtured) .*(?:in touch|contact with|relationship|relations|network of) > Client relations
^(?:kept|keep|held|hold) .*(?:satisfaction|rating|score) > Customer satisfaction
^(?:kept|keep) .*(?:waiting time) > Fast service
^(?:kept|keep) .*(?:budgets?|costs) > Budget control
^(?:kept|keep) .*(?:files?|records?|data|lists?|documents?|logs?) > Records management
^(?:kept|keep) .*(?:rooms?|kitchens?|instruments|ready) > Quality control
^(?:kept|keep) .*(?:damage|loss|errors?) > Quality control
^(?:kept|keep|ran|run|operated?|work(?:ed)? (?:on|with|at)|set up|controlled|programmed) .*(?:machines?|engines?|equipment|robots?|lathe|press(?:es)?|cnc|coffee machine|printers?) > Machine operation
^(?:entered?|typed?|input|copied|digiti[sz]ed|scanned|transferred|record(?:ed)?) .*(?:data|records?|forms?|products?|receipts?|details|numbers|orders?|dictations|reports?) > Data entry
^(?:clean(?:ed)?|merged|corrected|updated?|moved|migrated).*(?:data|records|database|files|crm) > Data management
^(?:scanned|sort(?:ed)?|fil(?:e|ed)|archived?|label(?:led)?|catalogued?|shelved?|registered|index(?:ed)?|typed and filed|organised a paper) .*(?:files?|documents?|papers?|records?|archive|books?|objects?|minutes|reports?|folders) > Records management
^(?:took|take|wrote|write|typed) .*(?:minutes|notes) > Meeting minutes
^(?:pay|paid|processed?|ran|run|prepared?|did|calculated?) .*(?:payroll|wages|salar|employees correctly|payslips) > Payroll
account[- ]opening|opened .*accounts > Administration
^(?:maintain(?:ed)?|updated?|managed?) .*records > Records management
promotional|canva|email campaigns? > Marketing
^(?:collaborated?|liaised?|worked (?:closely |together )?with .*(?:department|team|colleagues)|coordinated with) > Cross-team collaboration
participant flow|participants > Event planning
\bpayments? a (?:day|month)|services that handle > Operations management
^respond(?:ed)? > Fast response
^(?:hold|held) .*certificates? > Qualifications
solar > Installation and assembly
^found leaks|cooling systems > Repairs and maintenance
^(?:book(?:ed)?|process(?:ed)?|posted|prepared?|issued?|wrote|write|check(?:ed)?|sent|created?|paid|pay|chased|closed?|reviewed) .*(?:invoices?|receipts?|accounts?|bookkeeping|tax|books|ledger|payments?|vat|bills|year-end|unpaid|reminders) > Accounting
(?:unpaid|overdue|debt collection|payment reminders) > Receivables
(?:tax (?:returns?|inspections?)|bookkeeping|year-end|balance sheet|sets of accounts|financial statements|monthly closing|invoices?) > Accounting
(?:financial models?|forecast|cash flow|cost model|valuation|key figures|controlling) > Financial planning
(?:budgets?) > Budget control
(?:loans?|mortgage|insurance|investments?|financing|bank accounts?) > Financial services
^(?:found|agreed?|identified) .*savings > Cost control
(?:court|legal|lawsuit|contracts?|case law|clauses?|patents?|notar) > Legal work
(?:data protection|compliance|kyc|aml|regulat|policies|policy) > Compliance
^(?:passed|closed) .*(?:audits?|inspections?|findings|checks) > Audits
\\baudits?\\b > Audits
^(?:wrote|write|found|report(?:ed)?) .*bugs? > Software testing
^(?:wrote|write|prepared?|created?|made|make|sent|gave|present(?:ed)?|report(?:ed)?|report|built|published) .*(?:reports?|dashboards?|statistics|kpis?|figures|numbers for|evaluations?|sales data) > Reporting
^(?:analysed?|evaluated?|cleaned survey|calculated|modelled|connected .*data|compared .*data) > Data analysis
(?:data analysis|statistics|dashboards?|\\bkpis?\\b|survey data|data sources) > Data analysis
^(?:interview(?:ed)?|asked|survey(?:ed)?|ran .*usability|research(?:ed)?|collected .*(?:data|feedback)|investigated?|studied|got feedback|tested .*(?:users|prototype)) > Research
(?:usability|user interviews?|\\bsurvey|field trips|excavat|thesis|journals|scientific|publications?|laborator) > Research
^(?:mapped|optimi[sz]ed?|streamlined?|simplif(?:y|ied)|redesigned .*(?:process|flow|ordering)|standardi[sz]ed?|automated?|digiti[sz]ed|reorgani[sz]ed?|moved .*(?:online|digital)|made .*(?:simpler|easier|faster)|rebuilt .*process) > Process optimisation
^(?:wrote|write|built|added|created) .*automatic tests? > Software testing
^(?:found|tested|test) .*(?:bugs?|releases|test cases|game|software) > Software testing
^FIX .*(?:bugs?|links?|pages?|websites?|software) > Software maintenance
^(?:built|build|develop(?:ed)?|program(?:med)?|cod(?:ed|e)|design(?:ed)?|made|make|released?|launch(?:ed)?|rebuilt|rewrote|split|connected|added|published|set up|create[ds]?|shipped|deployed?) .*(?:apps?\\b|websites?|web shop|online shop|software|features?|games?\\b|apis?\\b|databases?|component librar|design system|scripts?|platform|servers? |services with|site with|dashboards?|tool\\b|trackers?|chatbot|plugins?|payment|sites work|system into|network for|networks for|data sources|booking flow) > Software development
(?:servers?|cloud|networks?|backups?|backed up|database|firewall|network|computers?|laptops?|workplaces|user accounts|routers|it systems?|all systems|passwords) > IT support
(?:\\bcode\\b|code base|deploy|programming|software|website|\\bapps?\\b) > Software development
^(?:photograph(?:ed)?|shot|shoot|took .*(?:photos?|pictures|portraits)|edited .*(?:portraits?|pictures?|photos?)|deliver edited) > Photography
^(?:filmed|record(?:ed)?|edited|edit|cut .*(?:videos?|films?)|subtitled?|made .*(?:videos?|films?)|produced? .*(?:videos?|films?|podcasts?|albums?)|mix(?:ed)? .*concerts?|add(?:ed)? subtitles) > Video and audio
^(?:translat(?:e|ed)|interpret(?:ed)?|proofread|corrected .*(?:text|manuals)|looked for mistakes) > Translation and proofreading
^(?:wrote|write|publish(?:ed)?|post(?:ed)?|blogg?ed|draft(?:ed)?|edited|researched and wrote|placed .*(?:stories|articles)|collected .*press) .*(?:articles?|posts?|texts?|blogs?|stories|newsletters?|brands|books?|cookbook|press|brochures?|website|audio|product texts|media|papers|speech|words) > Content creation
(?:social media|instagram|facebook|youtube|tiktok|followers|podcast|newsletters?|online videos?|posting times|content) > Content creation
(?:press|media|journalists|public relations|tv\\b) > Public relations
(?:campaigns?|marketing|adverts?|advertis|brand|flyers?|leaflets|seo|search terms|market research) > Marketing
^(?:draw|drew|sketched|planned|surveyed) .*(?:drawings?|plans?|buildings?|houses?|sketches) > Technical drawing
^(?:design(?:ed)?|draw|drew|illustrated?|painted .*(?:pictures?|murals?)|layout) .*(?:parts|machines?|systems|bridges|circuits?|devices?) > Engineering
^(?:design(?:ed)?|draw|drew|illustrated?|sketched|created? .*(?:images|logos?|graphics|posters?|visuals)) > Design
(?:display windows?|shop windows?|window displays?|windows for # stores|mannequins|product displays?|displays?|price (?:tags|labels)|put prices|visual merch|shelf plans?) > Merchandising
(?:logos?|graphics?|posters?|layouts?|mock-?ups?|prototypes?|illustrations?|visuals) > Design
^(?:install(?:ed)?|wired?|fit(?:ted)?|mount(?:ed)?|connect(?:ed)?|assembled?|laid|lay|put up|put together|erected|hung|set up .*(?:stage|stands?|scaffold|workplaces?|tents?)|tiled|plastered|built .*(?:stage|stands?|shed|walls?|stairs|furniture|kitchens?|gardens|school gardens)|covered .*roofs?|dug|mixed .*concrete|carried .*bricks) > Installation and assembly
^(?:paint(?:ed)?|sprayed|wallpaper|varnished|plaster(?:ed)?|renovated?|restored? .*(?:staircases?|facades?|furniture|houses?|buildings?)) > Painting and renovation
(?:recovery|restore tests?) > System recovery
(?:eye tests?|\\beyes of|pairs of glasses|\\baids with) > Client care
^(?:restored?) .*(?:service|systems?|database|data) > System recovery
^FIX .* > Repairs and maintenance
(?:repairs?|maintenance|servic(?:ing|ed)|brakes|tyres|oil change|heating|breakdowns?) > Repairs and maintenance
^(?:plant(?:ed)?|mow(?:ed)?|cut .*(?:grass|hedges|trees)|trimmed .*hedges|watered|harvested|picked .*(?:fruit|grapes|apples|strawberries|vegetables)|prun(?:e|ed)|sowed|grew .*(?:vegetables|plants)|mapped plants) > Gardening and harvest
(?:garden|plants?\\b.*(?:water|grow)|harvest|farm|tractor|trees|hedges|lawn|vineyard) > Gardening and harvest
^(?:sew(?:ed)?|sewn|tailor(?:ed)?|alter(?:ed)?|knit(?:ted)?|shortened .*(?:trousers|dresses|curtains)|made .*(?:suits|dresses|costumes)|make .*(?:suits|dresses|bouquets)|ground lenses|made .*(?:bouquets|splints)|arranged .*flowers) > Handcraft
^(?:cut .*hair|styled|coloured .*hair|shaved|did .*(?:nails|makeup|make-up)|gave .*(?:manicures|facials)) > Hair and beauty
(?:haircuts?|hairstyl|make-?up|manicure|colour techniques|skin care|beauty) > Hair and beauty
^(?:perform(?:ed)?|sang|sing|danced|acted|played) .* > Performance
^(?:program(?:med)?) .*parts > Machine programming
^operated? .*(?:cranes?|forklift) > Machine operation
^took .*(?:statements?|witness) > Investigation
^(?:record|log)(?:ged)? .*flight > Flight operations
^sort(?:ed)? .*film > Archive work
^mix(?:ed)? .*(?:shades|colours|paint) > Painting and renovation
^(?:label(?:led)?|labelled) .*(?:box|parcel|goods|products) > Logistics
^move .*loads > Machine operation
^manage[ds]? .*collection > Collection management
^(?:identif(?:y|ied)|found out|investigated) (?:why|the cause|the reason) > Problem analysis
^(?:listed|made a list) > Documentation
^(?:sell|sold|specialised in) .*travel > Travel planning
press releases? > Public relations
^(?:pull(?:ed)?|laid) .*(?:cables?|wires?) > Installation and assembly
^weld(?:ed)? > Welding
^made .*(?:spare )?parts > Production
^MAKE .*tools? > Tool development
^changed .*(?:fleet|cars|bulbs|lights) > Modernisation
^(?:reported?|report|spotted|noticed|logged) .*(?:faults?|damage|defects?) > Fault reporting
^spotted .*(?:claims|fraud) > Risk detection
^(?:know|knows) > Local knowledge
^(?:look(?:ed)?) after .*(?:cooling|heating|systems?|machines?|equipment|devices|tools) > Repairs and maintenance
^(?:guided?|led) the (?:organisation|company) through > Crisis management
^(?:rewrote|recalculated) .*(?:menus?|recipes?) > Menu development
^(?:ran|run|used) .*(?:oven|kiln|fryer) > Production
^collect(?:ed)? .*payments > Cash handling
^count(?:ed)? > Inventory control
^LOOK .*(?:in guests|in up to|tickets|id cards|visitors|entrance) > Admission control
^LOOK .*(?:applications?|forms?|papers|documents?|files?|details|identity|passports) > Document checks
^LOOK .*(?:work times|every step|costs?|sales of|budgets?|targets?) > Performance tracking
^LOOK .*(?:vehicles?|brakes|load|oil|trucks?|cars?|tools|equipment|fire engines?|engines?|machines?|roofs?|safety) > Safety checks
^(?:rewrote|updated?|wrote|write) .*(?:guides?|manuals?|instructions?|answers|training plan|call guide|scripts?) > Process improvement
^(?:releas(?:e|ed)|roll(?:ed)? out|ship(?:ped)?) .*(?:version|update|games?|wi-?fi) > Software development
^(?:flew|fly) > Flight operations
^(?:gave|give|practised) .*(?:treatments?|facials?|massages?) > Client treatments
^(?:clear(?:ed)?|remov(?:e|ed)|shovel(?:led)?) .*(?:snow|leaves|rubbish|litter|waste) > Site care
(?:payslips?|payroll|wages) > Payroll
^(?:hold|held|did|gave) .*(?:viewings?) > Property viewings
^(?:valued?|hand(?:ed)? over) > Customer handover
^(?:serve[ds]?) > Guest service
(?:keys and alarms|alarms?) > Security
^(?:added|built|created?) .*(?:class(?:es)?|courses?) > Course development
^LOOK > Quality control
(?:quality|calibrat|tolerance|inspection|to # mm|samples) > Quality control
^(?:produced?|manufactured?|welded|cast|milled|turned|cut .*(?:parts|metal|wood)|made .*(?:parts)|moulded|print(?:ed)?|operated?|set) .*(?:parts|machines?|lines?|metal|wood|products?|units?|products) > Production
^(?:joined|took part|participated|attended) > Teamwork
^(?:present(?:ed)?|pitched|gave .*(?:talks?|speech|presentation)|held .*(?:talks?|speech|presentation)) > Presentations
(?:presentations?|talks? at|speech) > Presentations
(?:meetings?) > Meetings
(?:appointments?|calendars?|bookings?|reservations?|schedules?) > Scheduling
(?:events?|festivals?|weddings?|concerts?|exhibitions?|trade fairs?|open days?|stage|scouts|camps?) > Event support
(?:tours?\\b|sightseeing|museum) > Guided tours
(?:routes?|shipments?|trucks?|pallets?|parcels?|warehouse|deliver(?:y|ies)|customs|freight) > Logistics
(?:paperwork|\\bforms?\\b|letters?|\\bpost\\b|filing|documents?|office supplies|minutes|errands|administrat|records?|paper files) > Administration
(?:accuracy|errors?|mistakes?) > Quality control
(?:processes|procedures?|workflows?|checklists?|filing system|work steps) > Process improvement
^(?:remov(?:e|ed)|threw out|sorted out) .*(?:expired|old food|waste) > Quality control
^(?:pulled together|collect(?:ed)?) .*(?:numbers|figures|data) > Reporting
^(?:brought in|raised|collected) .*(?:€|charity) > Fundraising
new coat of paint > Painting and renovation
^tuned? > Technical work
^sent (?:out )?.*invitations > Event planning
^MAKE .*(?:shops?|branches|stores|centres?|practice|market|café|location|business|company|division) > Business development
^MAKE .*(?:class(?:es)?|courses?) > Course development
^MAKE .*(?:archive|library) > Records management
^MAKE .*(?:service|hotline|desk|delivery service) > Service development
^MAKE .*(?:club|group|hour|programme|garden|series) > Programme development
^MAKE .*(?:products?|collection|items|kinds|brand|tours) > Product development
^MAKE .*(?:guides?|manuals?|checklists?|instructions?|plans?|lists?|templates?|system) > Process improvement
(?:projects?) > Project work
\\b(?:children|kids|pupils)\\b > Childcare
GUEST > Customer service
(?:team|colleagues?|STAFF) > Teamwork
(?:sales|sold) > Sales
(?:stock|goods|shelves|products?) > Stock and goods
(?:costs?|prices?|savings?) > Cost control
(?:night shifts?|shifts?) > Shift work
(?:machines?|equipment|tools) > Machine operation
(?:cleaning|kitchen) > Kitchen support
(?:safety) > Workplace safety`.trim().split('\n').map(l => { const n = l.lastIndexOf(' > '); let r = l.slice(0, n); for (const [k, v] of S) r = r.replace(new RegExp(`\\b${k}\\b`, 'g'), () => v); return [new RegExp(r.startsWith('^') || /^[(\\]/.test(r) ? r : `\\b(?:${r})\\b`, 'i'), l.slice(n + 3), r.startsWith('^')]; });
  // When nothing above fits, the verb itself still says what kind of work it was
  const VERB = Object.entries({ 'Planning and organisation': 'plan planned organise organised arrange arranged prepare prepared schedule scheduled coordinate coordinated', 'New ideas': 'introduce introduced launch launched start started invent invented create created develop developed suggested suggest proposed propose', 'Results': 'reach reached achieve achieved finish finished complete completed deliver delivered hit met beat', 'Reliability': 'keep kept maintain maintained cover covered open opened close closed work worked ensure ensured', 'Support': 'help helped support supported assist assisted accompany accompanied', 'Communication': 'answer answered inform informed explain explained call called write wrote speak spoke talk talked contact contacted present presented', 'Checks': 'check checked test tested inspect inspected review reviewed measure measured monitor monitored', 'Problem solving': 'solve solved fix fixed resolve resolved handle handled stop stopped', 'Practical work': 'build built make made produce produced assemble assembled install installed carry carried cut lift lifted put set', 'Decision-making': 'decide decided choose chose select selected approve approved' }).flatMap(([l, v]) => v.split(' ').map(x => [x, l]));
  const VERBS = new Map(VERB);
  // Other honest names for the same thing, so that one job does not say it twice
  const ALSO = { 'Team leadership': ['People management', 'Team coordination', 'Staff management'], 'Staff training': ['Onboarding', 'Training', 'Knowledge transfer'], 'Customer service': ['Customer support', 'Customer contact', 'Service quality'], 'Cost control': ['Cost reduction', 'Savings'], 'Quality control': ['Quality checks', 'Quality assurance'], 'Sales growth': ['Business growth', 'Revenue growth'], 'Process improvement': ['Efficiency', 'Process optimisation'], 'Process optimisation': ['Process improvement', 'Efficiency'], 'New business': ['Client acquisition', 'Business development'], 'Project management': ['Project delivery', 'Project coordination'], 'Repairs and maintenance': ['Maintenance', 'Technical work'], 'Installation and assembly': ['Installation', 'Assembly'], 'Patient care': ['Care', 'Patient support'], Teaching: ['Lessons', 'Education'], 'Operations management': ['Daily operations', 'Site management'], 'Software development': ['Development', 'Programming'], 'IT support': ['System administration', 'Technical support'], 'Guest service': ['Hospitality', 'Guest support'], Accounting: ['Bookkeeping', 'Accounts'], Logistics: ['Goods handling', 'Transport'], Scheduling: ['Appointments', 'Coordination'], 'Customer satisfaction': ['Service quality'], Reporting: ['Performance reporting', 'Analysis'], 'Content creation': ['Writing', 'Editorial work'], 'Quality improvement': ['Quality management', 'Accuracy'], 'Records management': ['Documentation', 'Filing'], 'Inventory control': ['Stock control', 'Stock management'], 'Cleaning and hygiene': ['Cleaning', 'Housekeeping'], 'Food preparation': ['Kitchen work', 'Cooking'], Sales: ['Selling', 'Customer advice'], 'Customer enquiries': ['Correspondence', 'Customer contact'], Design: ['Creative work', 'Visual design'], Research: ['Studies', 'Analysis'], 'Event planning': ['Event management', 'Event organisation'], 'Data entry': ['Data management', 'Data care'], Childcare: ['Work with children', 'Child support'], Purchasing: ['Procurement', 'Ordering'], 'Professional training': ['Qualification', 'Practical training'], Administration: ['Office work', 'Office support'], 'Problem solving': ['Solutions'], Teamwork: ['Collaboration'], Security: ['Site security', 'Safety'], Deliveries: ['Delivery service'], 'Phone service': ['Customer calls'], Production: ['Manufacturing'], Marketing: ['Promotion'] };
  const german = t => (t.match(/\b(?:und|der|die|das|den|dem|mit|für|ich|nicht|eine?[nmrs]?|von|bei|zur?|im|vom|auf)\b|[äöüß]/gi) || []).length > 1;
  const END = /,|;|\. | by (?=\w+ing\b)| with (?=(?:a |an |the )?(?:less|fewer|more|no|good|short|clear|new|simple)\b)| which | that | so that | while | because | within | without | after | before | in order to | and (?=(?:raised|cut|reduced|saved|kept|won|agree|review|check|report|update|plan|wrote|documented|reported|sent|followed|trained|labelled|filed|balance|helped|took|brought|made|gave)\b)/i;
  const seen = new Map();
  // All labels that fit, the best one first
  function all(raw) {
    const t = raw.replace(/\*\*/g, '').trim(); if (seen.has(t)) return seen.get(t); const out = [], add = x => { if (x && !out.includes(x)) out.push(x); };
    if (t.length > 11 && /\s/.test(t) && !german(t)) {
      const s = t.replace(/^i (?:also |often |always |usually )?/i, '').replace(/^help(?:ed)? (?:to )?(?=(?:introduce|plan|build|create|set up|organise|prepare|write|design|develop|cut|raise|move|train|install|repair|clean|serve|cook|pack|sort|run|open|launch)\b)/i, '').replace(/^(?:successfully|regularly|independently|personally|also|daily|proactively|professionally|carefully|quickly|safely|jointly) /i, '').replace(/^(?:was |am |were )?(?:responsible for|in charge of|involved in|tasked with) (?:the )?(\w+?)ing\b/i, (m, a) => a + 'ed').replace(/\[(?:number|amount)\]/g, '#').replace(/(?:about |around |over |up to |more than |almost |nearly )?(?:[€$£] ?)?\d[\d.,]*(?:\s?[-–]\s?\d[\d.,]*)?\+?/g, m => /[€$£]/.test(m) ? '€#' : '#'), core = s.split(END)[0];
      for (const x of core.split(' ').length > 1 && core.length > 9 && core.length < s.length ? [core, s] : [s]) for (const [re, l] of RULES) if (re.test(x)) { add(l); if (out.length > 3) break; }
      add(VERBS.get(s.split(/[ ,]/)[0].toLowerCase()));
    }
    if (seen.size > 3000) seen.clear(); seen.set(t, out); return out;
  }
  // A label for one point; "used" holds the labels this job already has
  function of(t, used = new Set()) {
    const l = all(t); if (!l.length) return ''; const free = x => !used.has(x.toLowerCase());
    return [l[0], ...(ALSO[l[0]] || []), ...l.slice(1)].find(free) || l[0];
  }
  return { of, all };
})();
