// Works out what a point is about, then says it the way an experienced person would write it on a resume.
// A dictionary of everyday work: actions, things, people, tools. No AI: every sentence below was written by hand.
// Safety net: if a number, a name or a detail from the person's own sentence would get lost, the version is thrown away.
const Meaning = (() => {
  const { V, past, ing, cap } = Improve;

  // ---------- things and people ----------
  const SET = {
    goods: 'stock,goods,item,items,product,products,thing,things,stuff,inventory,material,materials,merchandise,article,articles,supplies,box,boxes,everything,clothes,shoes,food,groceries,parts',
    people: 'customer,customers,client,clients,people,buyer,buyers,shopper,shoppers,caller,callers,user,users,person,persons,member,members',
    guests: 'guest,guests,visitor,visitors,tourist,tourists,passenger,passengers', kids: 'child,children,kid,kids,baby,babies,toddler,toddlers,pupil,pupils,teenager,teenagers,student,students',
    patients: 'patient,patients,resident,residents,elderly,old people,elderly people,old man,old woman,seniors,disabled people,sick people',
    team: 'team,staff,employee,employees,colleague,colleagues,coworker,coworkers,co-workers,worker,workers,people,trainee,trainees,intern,interns,apprentice,apprentices,newcomer,newcomers,starter,starters,members,volunteers,students,helpers',
    boss: 'boss,manager,supervisor,chef,team lead,team leader,leader,management,director,head office,owner', suppliers: 'supplier,suppliers,vendor,vendors,seller,sellers,company,companies,partners,partner,contractors',
    machines: 'machine,machines,equipment,device,devices,line,lines,tool,tools,engine,engines,robots,printer,printers', cars: 'car,cars,van,vans,truck,trucks,lorry,vehicle,vehicles,bus,buses,bike,bikes',
    money: 'money,cash,payment,payments,till,cash register,register,cash desk,checkout', orders: 'order,orders,booking,bookings,reservation,reservations,request,requests',
    parcels: 'parcel,parcels,package,packages,packet,packets,delivery,deliveries,shipment,shipments,letter,letters,mail,post,box,boxes,pallet,pallets', shelves: 'shelf,shelves,rack,racks',
    room: 'room,rooms,floor,floors,office,offices,kitchen,toilet,toilets,bathroom,bathrooms,shop,store,building,place,area,areas,workplace,tables,table,hall,house,houses,school,windows,everything',
    dishes: 'dish,dishes,plates,glasses,cutlery,pots', meals: 'meal,meals,food,lunch,dinner,breakfast,dish,dishes,cake,cakes,bread,sandwiches,sandwich,pizza,pizzas,burgers,salads,salad,soup', drinks: 'drink,drinks,coffee,coffees,beer,cocktails,tea',
    papers: 'document,documents,paper,papers,file,files,folder,folders,paperwork,record,records,form,forms,contracts,contract', numbers: 'number,numbers,data,figures,information,infos,info,details,results,sales,hours,entries',
    reports: 'report,reports,statistics,overview,overviews,summary,summaries,presentation,presentations,slides,chart,charts,graph,graphs,table,tables,spreadsheet,spreadsheets,list,lists,excel sheets,excel sheet,excel file,excel files,excel table,excel tables',
    invoices: 'invoice,invoices,bill,bills,receipt,receipts,expenses', problems: 'problem,problems,issue,issues,trouble,fault,faults,error,errors,mistake,mistakes', complaints: 'complaint,complaints,claims',
    computers: 'computer,computers,laptop,laptops,pc,pcs,network,networks,server,servers,system,systems,software,program,programs,app,apps', site: 'website,websites,homepage,web page,webpage,page,pages,site,online shop,web shop,shop system,landing page',
    code: 'code,script,scripts,feature,features,function,functions,api,apis,software,program,programs,app,apps,tool,tools', posts: 'post,posts,content,video,videos,photo,photos,picture,pictures,stories,reels,article,articles,texts,text,newsletter,newsletters,blog,flyer,flyers,poster,posters',
    calls: 'call,calls,phone,phones,telephone', mails: 'email,emails,e-mail,e-mails,mails,message,messages,chat,chats,letters,letter,letters', appts: 'appointment,appointments,meeting,meetings,date,dates,interviews',
    events: 'event,events,party,parties,concert,concerts,wedding,weddings,conference,conferences,trip,trips,workshop,workshops,trade fair,exhibition', plans: 'plan,plans,schedule,schedules,shift,shifts,rota,rotas,roster,timetable', routes: 'route,routes,tour,tours',
    ideas: 'idea,ideas,suggestion,suggestions,concept,concepts,solution,solutions', lessons: 'lesson,lessons,class,classes,course,courses,exercises,homework,training,trainings', medicine: 'medicine,medicines,medication,medications,tablets,pills,injections', price: 'price,prices,offer,offers,quote,quotes,quotation,quotations,discount,discounts',
    questions: 'question,questions,enquiry,enquiries,inquiry,inquiries,query,queries', garden: 'garden,gardens,plants,plant,trees,flowers,grass,lawn', project: 'project,projects', tests: 'test,tests,testing,quality,parts', animals: 'animal,animals,dog,dogs,cat,cats,cows,horses,pets'
  };
  const SETS = Object.fromEntries(Object.entries(SET).map(([k, v]) => [k, new Set(v.split(','))]));

  // ---------- how it is said at work ----------
  // everyday verbs ; what it is done to ; professional wording ; theme
  // # = the person's own object with its number and adjectives. { } = only used when there is such a detail.
  const RULES = `
count,do a count of,take ; goods ; carry out stock counts{ of #} ; Inventory control
count,close,balance,do,settle ; till,cash register,register,money,cash,cash desk,checkout ; balance the till ; Cash handling
check,control,compare,look at ; stock,inventory,storage,stock levels ; monitor stock levels{ of #} ; Inventory control
check,control,inspect,look at,look over,examine,verify ; goods,parcels ; inspect # ; Quality control
check,control,inspect,test,measure ; tests,quality ; carry out quality checks{ on #} ; Quality control
check,control,look at,look through,go through,correct,look over ; invoices ; verify # ; Accounts
check,control,look through,go through,correct ; papers,numbers ; check # for accuracy ; Documentation
check,control,test,look at ; machines ; inspect # ; Maintenance
check,control ; cars ; inspect # ; Vehicle checks
check,control,look at ; ticket,tickets,ids,id cards,bags,passports ; check # ; Access control
check in,sign in,register ; guests,people,patients ; check in # ; Guest reception
fill,fill up,refill,stock,restock,load ; shelves,stock,fridge,fridges ; replenish # ; Merchandising
put,put out,place,arrange,sort,display,lay out,put away ; goods ; arrange # ; Merchandising
order,buy,get,reorder,purchase ; goods,food,ingredients ; order # ; Purchasing
bring,deliver,drive,carry,transport ; parcels,goods,food,orders ; deliver # ; Deliveries
sort,organise,separate ; parcels ; sort # ; Logistics
load,unload,pack,unpack ; cars,parcels,goods ; ~ # ; Logistics
pack,wrap,prepare,pick,collect,get ready ; orders,parcels ; ~ # ; Order fulfilment
receive,accept,take in ; goods,parcels ; process incoming # ; Goods receipt
drive,operate,use ; forklift,forklifts,pallet truck ; operate # ; Warehouse operations
plan,make,organise,find ; routes ; plan # ; Route planning
help,assist,support,attend to ; people ; assist # ; Customer service
help,assist ; guests ; assist # ; Guest service
welcome,greet,receive,say hello to,meet ; people,guests ; welcome # ; Reception
advise,consult,give advice to,recommend products to,inform ; people ; advise # ; Customer advice
talk to,talk with,speak to,speak with,communicate with,chat with,deal with,be in contact with,contact ; people ; handle enquiries from # ; Customer communication
listen to ; people,patients ; listen to # and respond to their needs ; Customer service
talk to,talk with,speak to,speak with,deal with,communicate with,contact,work with ; suppliers ; liaise with # ; Supplier management
talk to,talk with,speak to,speak with,communicate with,work with,coordinate with ; departments,department,other departments,other teams,teams ; coordinate with # ; Cross-team coordination
talk to,talk with,speak to,speak with ; parents,families,relatives,family ; keep # informed ; Family communication
sell,offer ; goods,drinks,meals,tickets,ticket,cars,houses,insurance,flowers ; sell # ; Sales
sell ; * ; sell # ; Sales
find,get,win,acquire,look for,bring in ; people,new people,leads,lead ; win # ; Customer acquisition
answer,take,receive,respond to ; call,=calls ; handle # ; Phone support
answer,take,pick up,do ; phone,phones,telephone ; answer the phone ; Phone support
call,phone,ring,ring up ; people,suppliers,companies,leads ; contact # by phone ; Customer outreach
answer,reply to,respond to,write back to ; mails ; respond to # ; Correspondence
write,send,send out ; mails ; ~ # ; Correspondence
answer,reply to,respond to ; questions ; respond to # ; Customer service
solve,fix,handle,deal with,take care of,resolve,settle,answer,listen to ; complaints ; resolve # ; Complaint management
calm,calm down ; people,guests,patients ; de-escalate difficult situations with # ; Conflict resolution
solve,fix,handle,settle,sort out,resolve,mediate ; conflicts,conflict,fights,fight,disputes,arguments,problems between ; resolve # ; Conflict resolution
solve,fix,handle,deal with,sort out,take care of,repair ; problems ; resolve # ; Problem solving
find,notice,discover ; problems ; identify # ; Problem solving
take,receive,accept,handle ; money ; process payments ; Cash handling
do,work at,work on,operate,use,sit at,stand at,run ; till,cash register,register,cash desk,checkout ; operate the till ; Cash handling
return,exchange,take back ; goods ; process returns{ of #} ; Returns
take,write down,receive,note ; orders ; take # ; Order taking
take,make,arrange,manage,book,plan,schedule,give,organise ; appts ; schedule # ; Scheduling
take,make,arrange,manage,book ; orders ; manage # ; Bookings
cook,make,prepare ; meals ; prepare # ; Food preparation
make,prepare,mix,serve ; drinks ; prepare # ; Beverage service
bring,serve,carry,give ; meals ; serve # ; Table service
serve,look after,wait on,take care of ; guests,tables,table ; look after # ; Guest service
make,set,lay,prepare,make ready,get ready ; tables,table ; set up # ; Table service
wash,clean,do ; dishes ; wash # ; Kitchen support
cut,chop,peel,wash ; vegetables,vegetable,fruit,meat,ingredients,salad ; prepare # ; Food preparation
clean,tidy,tidy up,clean up,mop,sweep,wash,hoover,vacuum ; room,machines,cars ; clean # ; Cleaning
change,make ; bed,beds,sheets,bed sheets,linen,bed linen ; change # ; Housekeeping
keep ; room clean,clean,tidy,shop clean,kitchen clean ; keep # ; Hygiene
throw away,take out,empty ; rubbish,trash,garbage,waste,bins,bin ; dispose of waste ; Waste disposal
wash,shower,dress,feed,bathe ; patients,old people,elderly people ; support # with personal care ; Personal care
help,assist,support ; patients,old people,elderly people ; support # ; Patient care
look after,take care of,care for,watch ; patients,old people,elderly people ; care for # ; Patient care
give,hand out,prepare,administer ; medicine ; administer # ; Medication
measure,check,take ; blood pressure,temperature,pulse,vital signs,blood,blood samples,blood sugar ; ~ # ; Clinical support
look after,take care of,watch,care for,mind,babysit,supervise ; kids ; look after # ; Childcare
play with,do activities with,read to,paint with,sing with ; kids ; plan and lead activities for # ; Childcare
teach,help,tutor,support ; kids ; ~ # ; Teaching
give,hold,do,teach,prepare ; lessons ; prepare and teach # ; Teaching
correct,mark,check,grade ; homework,exams,exam,tests,essays ; mark # ; Assessment
show,explain,teach,train,introduce,onboard,instruct ; team,new people,new employees ; train # ; Staff training
lead,manage,run,be the boss of,guide,supervise,control ; team ; lead # ; Team leadership
help,support,assist ; team,boss ; support # ; Team support
motivate,encourage ; team ; motivate # ; Team leadership
replace,cover for,stand in for,cover,represent ; boss,team ; stand in for # ; Leadership cover
make,write,plan,do,create,prepare,organise ; shift,=shifts ; plan # ; Shift planning
make,write,plan,do,create,prepare,organise ; plan,=plans,schedule,schedules,rota,rotas,roster,timetable ; prepare # ; Shift planning
make,write,plan,create ; menu,menus ; plan # ; Menu planning
tell,give tasks to,divide,share,distribute,assign,give out ; tasks,task,work,jobs ; assign # ; Work allocation
hire,find,choose,recruit,look for,interview ; team,candidates,candidate,applicants,applicant ; ~ # ; Recruitment
tell,inform,update,say,report to,talk to,speak to,let ; boss,team ; keep # informed ; Reporting
write,make,create,prepare,do,build,draw,put together ; reports ; prepare # ; Reporting
write,make,create,prepare,send,do ; invoices ; issue # ; Invoicing
pay ; invoices,salaries,wages ; process # ; Accounts
write,type,put,enter,fill in,write down,save,add,copy,note,note down,record ; numbers,papers ; record # ; Data entry
collect,gather,get,find,search,search for,look for ; numbers ; gather # ; Research
control,use,drive ; crane,cranes,excavator,digger ; operate # ; Machine operation
scan,digitise ; papers ; digitise # ; Records management
sort,file,organise,store,keep,manage,archive ; papers ; organise # ; Records management
translate ; * ; translate # ; Translation
look at,look into,analyse,study,compare,understand,evaluate ; numbers,reports,trends ; analyse # ; Data analysis
make,build,create,program,design,develop,write,set up ; site ; build # ; Web development
make,build,create,program,develop,write ; code ; develop # ; Software development
fix,solve,remove,repair,correct ; bug,bugs,errors in ; fix # ; Software quality
fix,repair,set up,install,update,maintain ; computers ; ~ # ; IT support
update,change,maintain,take care of,look after,manage ; site ; maintain # ; Web content
test,try,try out ; code,site ; test # ; Software testing
make,create,write,take,film,produce,design ; posts ; create # ; Content creation
post,publish,upload,share,put ; posts ; publish # ; Content creation
manage,run,do,take care of,look after,handle ; social media,instagram,facebook,tiktok,channel,channels,accounts ; run # ; Social media
plan,organise,make,arrange,set up,prepare,manage ; events ; organise # ; Event planning
decorate ; * ; decorate # ; Event set-up
manage,run ; project ; manage # ; Project management
have,give,bring,make,suggest,come up with,share,propose,develop ; ideas ; propose # ; Process improvement
improve,change,optimise,make better,speed up,reorganise,simplify ; process,processes,workflow,workflows,way,layout,system,steps,step ; improve # ; Process improvement
look after,take care of,maintain ; machines ; maintain #
fix,repair,service ; machines ; ~ # ; Maintenance
watch,monitor,control ; machines ; monitor # ; Machine operation
use,work with ; tool,tools,printer,printers ; use #
operate,run,use,work on,work with,set ; machines ; operate # ; Machine operation
fix,repair,maintain,service ; cars ; repair # ; Vehicle repair
build,make,assemble,put together,produce ; furniture,parts,products,machines,goods ; assemble # ; Production
install,fit,put in,connect,mount ; * ; install # ; Installation
paint,renovate,plaster,tile ; * ; ~ # ; Renovation
take care of,look after ; garden ; maintain # ; Grounds maintenance
feed,look after,take care of,walk,treat ; animals ; care for # ; Animal care
drive ; cars ; drive # ; Driving
drive,transport,take ; people,guests,patients,kids ; transport # safely ; Passenger transport
guide,lead,show around,give tours to,take around ; guests,groups,group,people ; guide # ; Guided tours
give,lead,do,run ; tours ; lead # ; Guided tours
ask,interview,survey ; people,guests ; interview # ; User research
negotiate,discuss,get ; price ; negotiate # ; Negotiation
write,make,prepare,send ; price ; prepare # ; Sales support
compare,check,look for ; price ; compare # ; Purchasing
open ; shop,store,office,restaurant,cafe,bar,branch ; open # ; Store operations
close ; shop,store,office,restaurant,cafe,bar,branch ; close # ; Store operations
open and close ; shop,store,office,restaurant,cafe,bar,branch ; open and close # ; Store operations
run,manage,lead ; shop,store,restaurant,cafe,bar,branch,office,kitchen,warehouse,department ; manage # ; Operations management
watch,guard,protect,patrol,secure ; building,area,site,entrance,door,shop,store,people ; secure # ; Site security
work with,know ; excel,sap,word,powerpoint,photoshop,figma,python,sql,salesforce,jira,trello,canva,datev,outlook ; work with # ; Tools
learn ; * ; learn # ; Professional development
present,show,explain ; results,work,ideas,project,projects,product,products,concept ; present # ; Presentation
research,look up,read about,find out about ; * ; research # ; Research`.trim().split('\n').map(l => { const [v, o, p, t] = l.split(' ; '); return { v: v.split(','), o: o.split(',').flatMap(x => x[0] === '=' ? [x.slice(1)] : SET[x] ? [...SETS[x]] : [x]), p, t }; });
  const byVerb = new Map(); for (const r of RULES) for (const v of r.v) { if (!byVerb.has(v)) byVerb.set(v, []); byVerb.get(v).push(r); }
  const VERBS = [...byVerb.keys()].filter(v => / /.test(v)).sort((a, b) => b.length - a.length);

  // Whole ideas that people express in many words. Written on the base form of the sentence.
  const PEOPLE = '(?:my |the |our )?(boss|manager|supervisor|team leads?|team leaders?|shift leads?|management|chef|colleagues?|office|department|mechanic|technician)', WRONG = '(?:something|anything|things|goods|items|stuff|products|stock|parts) (?:was|were|is|are|went|had) (?:missing|wrong|not there|not right|broken|damaged|empty|low|running low|out|bad|expired)';
  const WHO = '(customers|clients|guests|visitors|patients|residents|people|colleagues|employees|children|kids|students|users|passengers|parents)', ONE = { them: 1, it: 1 };
  const MORE = [
    [/^(?:make|write|set|create) (?:some |clear |the )?rules (?:on |for |about )?how to (.+)$/i, (m, x) => `set clear rules for ${x.replace(/^([a-z]+)\b(?: them)?/i, w => ing(w.split(' ')[0].toLowerCase()) + (/ them/.test(w) ? ' files' : ''))}`, 'Process improvement'],
    [/^(?:put|install|set up)(?: up)? (?:some |security )*cameras(.*)$/i, (m, rest) => `install security cameras${rest}`, 'Security'],
    [/^give (?:some |good |many )?(?:tips|hints|recommendations|advice) to (?:the )?(.+)$/i, (m, who) => `advise ${who.toLowerCase()}`, 'Advice'],
    [/^do (?:some |many |different )?activities with (.+)$/i, (m, who) => `lead activities with ${who}`, 'Care'],
    [/^do ((?:phone|technical|customer|first[- ]level|second[- ]level|it|email|user) )?support(.*)$/i, (m, x = '', rest) => `provide ${x.replace(/^it $/i, 'IT ')}support${rest}`, 'Customer support'],
    [/^write down what (?:was|is|people|they|everyone|everybody) (?:said|say|discussed)(?: in (?:the )?(court|meetings?|the hearing|hearings?|interviews?))?(.*)$/i, (m, x = 'meetings', rest) => /court|hearing/i.test(x) ? `record court proceedings${rest}` : `take minutes of ${x.replace(/meeting$/i, 'meetings')}${rest}`, 'Documentation'],
    [/^(?:organise|arrange|ensure|plan|take care)(?: that)? (?:the |all )?(visitors|guests|speakers|participants|colleagues|students|employees|children|patients) (?:gets?|got|has|have|had|receives?|received) (.+)$/i, (m, who, x) => `arrange ${x.replace(/\bfood\b/i, 'catering').replace(/\b(?:a )?hotels?\b(?: rooms?)?/i, 'accommodation').replace(/\ba taxi\b|\btaxis\b/i, 'transport')} for ${who.toLowerCase()}`, 'Event organisation'],
    [/^ensure(?: that)? (?:the |my |our )?team (?:has|had|have|gets?|got) (?:everything|all|what)(?: (?:that )?(?:they|it|we) (?:need|needs|needed))?(.*)$/i, (m, rest) => `provide the team with the resources they needed${rest}`, 'Team leadership'],
    [/^(?:explain|tell|say|report|talk)(?: to| with)? (?:the )?parents (?:about )?how (?:their|the) (?:child|children|kids?) (?:is|are|was|were) (?:doing|getting on|developing)(?: (?:in|at) .+)?$/i, () => "update parents on their child's progress", 'Family communication'],
    [/^ensure(?: that)? (?:nobody|no one) (?:can|could|would) (?:steal|take)(?: (?:from|in|anything|things|something)(?: (?:from|in))?(?: the)? ?(\w+)?)?$/i, (m, x) => `prevent theft${x && x !== 'from' ? ` in the ${x}` : ''}`, 'Security'],
    [/^(?:compare|check|match) (?:the )?(bank statements?|payments?|receipts?|accounts?|bookings?|delivery notes?) (?:with|against|to) (?:the )?(invoices?|bills|payments?|orders?|receipts?|books|bank statements?|records)(.*)$/i, (m, a, b, rest) => `reconcile ${a.toLowerCase()} with ${b.toLowerCase().replace('bills', 'invoices')}${rest}`, 'Accounts'],
    [/^(?:answer|open) the door and (?:give|hand) (?:the )?(visitors|guests) (?:a |their )?(badges?|passes|pass|cards?)(.*)$/i, (m, who, x, rest) => `welcome ${who.toLowerCase()} and issue visitor ${x.toLowerCase().replace(/^pass$/, 'passes').replace(/([^s])$/, '$1s')}${rest}`, 'Reception', true],
    [/^test (?:if|whether|that) (?:all |the )*(data|numbers|results|functions?|features?|links|calculations) (?:is|are|was|were|works?|worked) ?(?:correct|right|complete|ok|fine)?(.*)$/i, (m, x, rest) => `verify ${/func|feat|link/i.test(x) ? 'that all ' + x + ' worked' : x.toLowerCase() + ' accuracy'}${rest}`, 'Testing'],
    [/^(?:bring|have|give|suggest|propose) (?:in )?new ideas(?:,? and| of which|,) (\d+|two|three|four|five|several|some|most)(?: of (?:them|which))? (?:were|was|are|got) (?:used|implemented|adopted|accepted|put into practice)(.*)$/i, (m, n, rest) => `propose improvements, ${n} of which were adopted${rest}`, 'Process improvement', true],
    [/^(?:pick up|collect|fetch|bring) (?:the )?(children|kids) from (?:the )?(school|kindergarten|nursery)(.*)$/i, (m, x, w, rest) => `collect children from ${/school/i.test(w) ? 'school' : w.toLowerCase()}${rest}`, 'Childcare'],
    [/^make (?:the )?(people|guests|customers|visitors|patients|clients|new colleagues) feel (?:welcome|at home|comfortable|good|safe)(.*)$/i, (m, who, rest) => `give ${who.toLowerCase().replace('people', 'guests')} a warm welcome${rest}`, 'Guest service'],
    [/^have (?:a |the |our )?(?:stand|stall|booth) (?:at|on|in) (?:the |a )?(.+?) and sell (.+?)( every \w+)?$/i, (m, w, x, p = '') => `sell ${x} at a ${w.replace(/ every (\w+)$/i, '')} stall${(w.match(/ every \w+$/i) || [p])[0]}`, 'Sales', true],
    [/^(?:look for|find|search for) (?:the )?(grants?|funding|sponsors?)(.*)$/i, (m, x, rest) => `research ${/spons/i.test(x) ? 'sponsors' : 'funding opportunities'}${rest}`, 'Fundraising'],
    [/^(?:always )?(?:look for|find|search for|get) (?:the )?(?:best|cheapest|lowest|good) (?:prices?|offers?|deals?)(.*)$/i, (m, rest) => `compare prices to keep costs low${rest}`, 'Cost control'],
    [/^remind (?:the )?(patients|customers|clients|people|members) (?:of|about) (?:their )?appointments(.*)$/i, (m, who, rest) => `send ${who.toLowerCase().replace(/s$/, '')} appointment reminders${rest}`, 'Scheduling'],
    [/^(?:do|make) (?:the )?shopping and (?:the )?cleaning for (?:an? |the )?(.+)$/i, (m, who) => `support ${who.replace(/^old lady$|^old woman$|^old man$|^old person$/i, 'an elderly client').replace(/^old people$/i, 'elderly people')} with shopping and housekeeping`, 'Home care', true],
    [/^(?:fill|load|feed) (?:the )?machines? with (?:the )?(?:raw )?materials? and (?:take out|remove|unload) (?:the )?(finished |ready )?(parts|products|goods|pieces)(.*)$/i, (m, a = '', x, rest) => `load machines with material and unload finished ${x.toLowerCase()}${rest}`, 'Machine operation', true],
    [/^(?:translate|interpret) between (?:the )?(.+?) and (?:the )?(.+)$/i, (m, a, b) => `interpret between ${a.replace(/^(doctor|lawyer|teacher|officer)$/i, '$1s')} and ${b}`, 'Interpreting', true],
    [/^(?:find|get) (?:new )?(?:flats?|apartments?|homes?|housing|places to live) for (.+)$/i, (m, x) => `find housing for ${x}`, 'Social support'],
    [/^(?:pack|wrap) (?:the )?gifts?(.*)$/i, (m, rest) => `wrap gifts${rest}`, 'Customer service'],
    [/^do (?:the |all the |all )?(planning|cleaning|cooking|organising|scheduling|editing|testing|programming|packing|coordination|preparation|translation|recruiting|welding|painting) (?:of|for) (?:the )?(.+)$/i, (m, v, x) => `${({ planning: 'plan', cleaning: 'clean', cooking: 'cook for', organising: 'organise', scheduling: 'schedule', editing: 'edit', testing: 'test', programming: 'program', packing: 'pack', coordination: 'coordinate', preparation: 'prepare', translation: 'translate', recruiting: 'recruit for', welding: 'weld', painting: 'paint' })[v.toLowerCase()]} ${x}`, 'Planning'],
    [/^(?:look|check|find out|see|ask|investigate|analyse|understand) (?:what|why|for) (?:the )?(?:reasons?|causes?|problems?)(?: for (?:it|this|that))?(?: is| was| are| were)?(?: for (?:it|this|that))?$/i, () => 'identify the cause', 'Problem solving'],
    [/^change (?:the )?size (?:table|chart|guide)s?(.*)$/i, (m, rest) => `correct the size guide${rest}`, 'E-commerce'],
    [/^serve and (?:at|behind) the bar(.*)$/i, (m, rest) => `serve guests and work at the bar${rest}`, 'Guest service', true],
    [/^(?:put together|assemble|build|prepare) furniture at customers'?(?: homes?)?(.*)$/i, (m, rest) => `assemble furniture at customers' homes${rest}`, 'Assembly'],
    [/^(?:manage|organise|order|hand out) (?:the )?work clothes(.*)$/i, (m, rest) => `organise workwear${rest}`, 'Purchasing'],
    [/^do (?:the )?research (.+)$/i, (m, rest) => `conduct research ${rest}`, 'Research'],
    [/^(?:do|work|have|take) ((?:the )?(?:night|late|early|weekend|evening|double|day) shifts?)( alone)?(?: (?:in|at) (?:a |an |the )?(.+))?$/i, (m, x, a = '', w) => `work ${x.replace(/^the /i, '').replace(/shift$/i, 'shifts')}${a}${w ? ` at ${/^(?:hospital|home|night)/i.test(w) ? '' : 'a '}${w}`.replace('at a a', 'at a') : ''}`, 'Shift work'],
    [/^(?:make|have) a plan (?:for |on )?how (?:to|we) (.+)$/i, (m, x) => `plan how to ${x}`, 'Planning'],
    [/^(?:find|look for|search for|search) (?:and correct )?(?:the )?(?:mistakes|errors|typos)(?: in (?:the )?(texts|articles|books|letters|documents|reports|translations))?(?: and correct (?:them|it))?$/i, (m, x) => `proofread ${x || 'texts'}`, 'Proofreading', true],
    [/^(?:find and correct) (?:the )?(?:mistakes|errors|typos) in (?:the )?(texts|articles|books|letters|translations)(.*)$/i, (m, x, rest) => `proofread ${x}${rest}`, 'Proofreading'],
    [/^(?:answer|respond to) (?:the |all )?questions (?:of|from) (?:the )?(guests|customers|visitors|patients|parents|students|users|clients|employees)(.*)$/i, (m, who, rest) => `answer ${who.toLowerCase().replace(/s$/, '')} questions${rest}`, 'Customer service'],
    [/^put (?:the )?(?:price tags|prices|labels|price labels) (?:on|onto) (?:the |all )?(.+)$/i, (m, x) => `label ${x} with prices`, 'Merchandising'],
    [/^(?:decorate|make|dress|design) (?:the )?(?:shop )?(?:windows?|window display|displays?)(.*)$/i, (m, rest) => `design window displays${rest}`, 'Visual merchandising'],
    [/^(?:make|write|create|build) (?:some |new |email )*templates(?: for (.+))?$/i, (m, x) => `create ${x ? x + ' templates' : 'templates'}`.replace(/(?:the )?emails templates/, 'email templates'), 'Process improvement'],
    [/^explain (?:to )?(them|customers|clients|guests|patients|people) (?:about )?(?:the |our )?(.+)$/i, (m, who, x) => /^(?:how|what|why|where)\b/i.test(x) ? null : `explain ${/^services?$/i.test(x) ? 'services' : 'the ' + x} to ${who.toLowerCase()}`, 'Customer advice'],
    [/^(?:record|make) (podcasts?|videos?|interviews|films?|audio|songs) and (?:cut|edit) (?:them|it)(.*)$/i, (m, x, rest) => `record and edit ${x.toLowerCase()}${rest}`, 'Media production', true],
    [/^(?:save|keep|win back|convince|get back) (?:a |the |many |some |unhappy |\d+ )*(customers?|clients?|members?) (?:who|that) (?:want|wanted) to (?:cancel|leave|quit|go)(?: (?:his|her|their|the) (?:contracts?|membership|subscription))?(.*)$/i, (m, who, rest) => `retain ${(m.match(/\d+ /) || [''])[0]}${who.toLowerCase().replace(/s?$/, 's')} at risk of cancelling${rest}`, 'Customer retention'],
    [/^(?:call back|phone|call) (?:the )?(?:unhappy|angry|former|lost|old|upset) (customers|clients)(?: and (?:try to )?(?:keep|win back|save|convince) them(?: back)?)(.*)$/i, (m, who, rest) => `call dissatisfied ${who.toLowerCase()} to win them back${rest}`, 'Customer retention', true],
    [/^(?:make|do) (?:the |all )?bookings? (?:for|of) (.+?)(?: for (?:the |my )?(boss|supervisor|manager|director|team|ceo))?$/i, (m, x, who) => `book ${x}${who ? ` for the ${who.replace('boss', 'supervisor').replace(/^ceo$/i, 'CEO')}` : ''}`, 'Travel booking'],
    [/^(?:do|make|carry out|help with) (?:the )?(?:inventory|stock ?taking|stocktake)(.*)$/i, (m, rest) => `carry out stocktaking${rest}`, 'Inventory control'],
    [/^(?:check|control|watch|ensure|look|see)(?: if| that| whether)? (?:the |all )?(?:workers|staff|employees|team|people|everybody|everyone|colleagues|visitors|companies) (?:follows?|followed|keeps?|kept|respects?|stick to|obey) (?:to )?(?:the |all )?(.*?)\b(rules|regulations|standards|guidelines|laws?|procedures|instructions)(.*)$/i, (m, x, r, rest) => `monitor compliance with ${x}${r}${rest}`, 'Compliance'],
    [/^(?:give|provide|offer) (?:people |customers |them )?advice (?:on |about )?(?:which|what) (.+?) (?:is|are|was|were|would be|fits|suits) (?:right|best|good|the best|the right one|better)(?: for (?:them|people|customers))?$/i, (m, x) => `advise customers on the right ${x}`, 'Customer advice'],
    [/^(?:put together|assemble|build|build up|set up|mount) (?:the )?furniture (?:at|in) (?:the )?(?:customers?'?|clients?'?|people'?s?) (?:homes?|houses?|apartments?|flats?)(.*)$/i, (m, rest) => `assemble furniture at customers' homes${rest}`, 'Assembly'],
    [/^(?:explain|show|teach|introduce) (?:the )?(new (?:software|systems?|tools?|programs?|processes)) to (.+)$/i, (m, x, who) => `train ${persons(who)} in ${x}`, 'Staff training'],
    [/^(?:make|write|create|do) (?:a |the )?list (?:with|of) (?:all )?(?:the |our )?(contacts|customers|suppliers|members|addresses|clients) and (?:keep|update) (?:it|them)(?: updated| up to date| current)?(.*)$/i, (m, x, rest) => `create and maintain a ${x.toLowerCase().replace(/(?:es|s)$/, y => y === 'es' && /address/i.test(x) ? '' : '')} database${rest}`, 'Data management', true],
    [/^(?:check|control|look at) (?:the )?tickets (?:in|on) (?:the )?(trains?|buses|bus|trams?|metro)(.*)$/i, (m, x, rest) => `check tickets on ${x.toLowerCase().replace(/^(train|tram|bus)$/, y => y === 'bus' ? 'buses' : y + 's')}${rest}`, 'Ticket inspection'],
    [/^(?:do|make) (?:some |the )?(?:small|minor|simple|little) repairs(.*)$/i, (m, rest) => `carry out minor repairs${rest}`, 'Maintenance'],
    [/^(?:convince|persuade|get) (.+?) to (?:sell|stock|take|buy) (?:our |the )?products?(.*)$/i, (m, who, rest) => `win ${who.replace(/big/i, 'major').replace(/shops/i, 'retailers').replace(/shop$/i, 'retailer')} as sales partners${rest}`, 'Business development'],
    [/^(?:read|check|go through) (?:the )?contracts and (?:look for|search for|find|check for) (?:the |any )?risks(.*)$/i, (m, rest) => `review contracts for risks${rest}`, 'Contract review', true],
    [/^help (customers|clients|people|patients|visitors|refugees|students|parents) (?:to |with )?(?:fill|filling) (?:out|in) (?:the |their )?(forms?|applications?|paperwork|documents)(.*)$/i, (m, who, x, rest) => `help ${who.toLowerCase()} complete ${x.toLowerCase()}${rest}`, 'Customer service'],
    [/^(?:drive|take|bring|accompany) (?:the )?(elderly people|old people|patients|children|clients|residents|people) to (?:the )?(doctors?|hospital|school|appointments|appointment|therapy)(.*)$/i, (m, who, x, rest) => `${/^acc/i.test(m) ? 'accompany' : 'drive'} ${persons(who).replace('old people', 'elderly people')} to ${/doctor|appoint/i.test(x) ? 'medical appointments' : x.toLowerCase()}${rest}`, 'Care support'],
    [/^listen to (?:the )?problems of (?:the )?(\w+) and help them (?:to )?(?:find|with) (?:a )?solutions?(.*)$/i, (m, who, rest) => `counsel ${who.toLowerCase()} and help them find solutions${rest}`, 'Counselling', true],
    [/^(?:count) how many (people|customers|visitors|guests|cars) (?:come|came|go|went|enter|entered|are|were)(?: in)?(?: and out| and leave)?(.*)$/i, (m, x, rest) => `monitor ${x.toLowerCase().replace('people', 'visitor').replace(/s$/, '')} numbers${rest}`, 'Monitoring'],
    [/^(?:notice|see|find out|find|discover|realise)(?: that)? (?:the )?(.*?(?:numbers|data|lists?|records|figures|prices|entries)) (?:are|were|was|is) (?:wrong|incorrect|not right|not correct|false) and correct (.+)$/i, (m, x, y) => `identify errors in ${x} and correct ${y}`, 'Data accuracy', true],
    [/^count (?:the )?(?:money|cash|till|register) and (?:bring|take|carry) (?:it|the money) to (?:the )?bank(.*)$/i, (m, rest) => `balance the till and deposit the takings at the bank${rest}`, 'Cash handling', true],
    [/^(?:bring|take|carry) (?:the )?(?:money|cash|takings) to (?:the )?bank(.*)$/i, (m, rest) => `deposit the takings at the bank${rest}`, 'Cash handling'],
    [/^make (?:the |our )?(.+?) (?:prettier|nicer|more beautiful|more modern|look better|look nicer|more attractive)(.*)$/i, (m, x, rest) => `redesign the ${x}${rest}`, 'Design'],
    [/^(?:check|read|control|look at|look over) (?:the |all )?contracts before (?:my |the )?(?:boss|manager|director|supervisor|client|customer) (?:signs?|signed) (?:them|it)(.*)$/i, (m, rest) => `review contracts before signature${rest}`, 'Contract review'],
    [/^(?:write|make|develop|build) (?:a |some )?(?:code|programs?|scripts?|macros?) in ([A-Z]\w+|python) (that|which|to) (.+)$/i, (m, l, t, x) => `develop a ${cap(l)} script ${t.toLowerCase()} ${x}`, 'Automation'],
    [/^ask (?:every |each |all |the )?(customers?|clients?|guests?) (?:if|whether) (?:they|he|she) (?:want|wanted|need|needed|would like|like)(?:ed)? (?:to (?:have|buy|get) )?(.+)$/i, (m, who, x) => `offer ${who.toLowerCase().replace(/s?$/, 's')} ${x.replace(/^(?:a|an) (.+?)(?= or |$)/i, '$&')}`, 'Sales'],
    [/^ask (?:the |our )?(customers|clients|guests|users|patients|people|employees|colleagues) (?:about|for|what|how|if) (.+)$/i, (m, who, x) => `${/for/i.test(m.split(who)[1]) ? `ask ${who} for ${x}` : `survey ${who.toLowerCase()} ${m.split(who)[1].trim()}`}`, 'Customer feedback'],
    [/^watch (?:the |over the )?(pool|beach|playground|children|swimmers|entrance|building|gate|shop floor)(.*)$/i, (m, x, rest) => `supervise the ${x.toLowerCase()}${rest}`, 'Safety'],
    [/^do ((?:market|online|user|customer|competitor|background|desk|legal|web|keyword|academic) research)(.*)$/i, (m, x, rest) => `conduct ${x.toLowerCase()}${rest}`, 'Research'],
    [/^(?:tell|inform) (?:the |our )?(developers|designers|team|it|suppliers?|agency|engineers) what to (?:change|do|improve|fix|build)(.*)$/i, (m, who, rest) => `brief the ${who.toLowerCase()} on ${/change/i.test(m) ? 'changes' : /improve/i.test(m) ? 'improvements' : /fix/i.test(m) ? 'fixes' : 'the work'}${rest}`, 'Coordination'],
    [/^take ((?:phone|online|telephone|email) orders)(.*)$/i, (m, x, rest) => `take ${x.toLowerCase()}${rest}`, 'Order taking'],
    [/^organi[sz]e (?:the |our )?(.+?) (?:new|again|better|newly|differently)(.*)$/i, (m, x, rest) => `reorganise the ${x}${rest}`, 'Process improvement'],
    [/^have (?:a |an |our )?(?:short |quick )?(calls?|meetings?|stand-?ups?)(?: with (?:the |my )?(.+?))? (?:every|each) (?:morning|day)$/i, (m, x, who) => `join daily ${x.replace(/s$/, '')}s${who ? ' with the ' + who : ''}`, 'Coordination'],
    [/^have (?:a |an |our )?(calls?|meetings?)(?: with (?:the |my )?(.+?))? (?:every|each) (week|month|monday|friday)$/i, (m, x, who, p) => `join ${/month/i.test(p) ? 'monthly' : 'weekly'} ${x.replace(/s$/, '')}s${who ? ' with the ' + who : ''}`, 'Coordination'],
    [/^change how (?:we|they|the team|people) works?$/i, () => 'reorganise the workflow', 'Process improvement'],
    [/^(?:change|improve) the way (?:we|they|the team|people) (?:work|worked)(.*)$/i, (m, rest) => `reorganise the workflow${rest}`, 'Process improvement'],
    [/^take (?:the |some |many )?(pictures|photos|photographs) of (?:the |our )?(.+)$/i, (m, x, o) => `photograph ${o}`, 'Photography'],
    [/^(?:put|upload|post|publish|add) (?:them|it|these|the (?:photos|pictures|texts|products|articles)) (?:on|to|onto) (?:the |our )?(website|homepage|online shop|shop|instagram|facebook|site|internet|intranet)(.*)$/i, (m, x, rest) => `publish ${(m.match(/^\w+ (the (?:photos|pictures|texts|products|articles))/i) || [0, 'them'])[1]} on ${/insta|face/i.test(x) ? cap(x) : 'the ' + x}${rest}`, 'Web content'],
    [/^(?:give|hand|hand out|pass|bring|forward) (?:them|it|the (?:letters|mail|post|documents)) to (?:the )?(?:right|correct|responsible) (departments?|people|persons?|colleagues?|offices?|teams?)(.*)$/i, (m, x, rest) => `forward them to the right ${x}${rest}`, 'Administration'],
    [/^open (?:the |all )?(?:incoming )?(letters|mail|post)(.*)$/i, (m, x, rest) => `sort incoming letters${rest}`, 'Administration'],
    [/^(?:give|hand|pass) out (flyers?|leaflets|brochures|samples|coupons)(.*)$/i, (m, x, rest) => `distribute ${x.replace(/flyer$/i, 'flyers')}${rest}`, 'Promotion'],
    [/^(?:talk|speak) (?:to|with) (?:people|passers-?by|visitors|customers) about (?:our |the )?(products?|company|offers?|services?|brand|shop)(.*)$/i, (m, x, rest) => `present the ${x} to potential customers${rest}`, 'Promotion'],
    [/^compare (?:the )?(?:offers?|prices|quotes)(?: (?:from|of) (?:different |several |various |many )?(suppliers|companies|shops|providers|vendors))? and (?:choose|select|take|pick) the (?:best|cheapest)(?: one| offer)?(.*)$/i, (m, who, rest) => `compare supplier quotes and select the best offer${rest}`, 'Purchasing', true],
    [/^(?:change|adjust|alter) the size(?: of (?:the )?(?:clothes|dresses|trousers))?(?: for (?:the )?customers)?(.*)$/i, (m, rest) => `make alterations for customers${rest}`, 'Tailoring'],
    [/^sew (?:the )?(?:clothes|dresses|clothing)(.*)$/i, (m, rest) => `sew garments${rest}`, 'Tailoring'],
    [/^do (?:the )?(?:laundry|washing) and iron(?:ing)?(.*)$/i, (m, rest) => `wash and iron laundry${rest}`, 'Housekeeping', true],
    [/^(?:check|control|search|screen) passengers and (?:their )?(bags|luggage|baggage)(.*)$/i, (m, x, rest) => `screen passengers and ${x}${rest}`, 'Security', true],
    [/^(?:check|control|inspect|test) the quality of (?:the |our )?(.+)$/i, (m, x) => `inspect the quality of ${x}`, 'Quality control'],
    [/^stop the (line|machine|production)(.*)$/i, (m, x, rest) => `stop the ${x.toLowerCase()}${rest}`, 'Quality control'],
    [/^keep (?:the |all )?(machines|systems|servers|line|equipment|shop|website) (?:running|working|online|going)(.*)$/i, (m, x, rest) => `keep the ${x.toLowerCase()} running${rest}`, 'Maintenance'],
    [/^find (?:a |the )?(bug|error|mistake|problem|fault)( (?:that|which|in) .+?)? and (?:fix|repair|solve|correct) it(.*)$/i, (m, x, y = '', rest) => `find and fix ${/^[aeiou]/i.test(x) ? 'an' : 'a'} ${x.toLowerCase()}${y.replace(/cost us money every day/i, 'was costing money every day')}${rest}`, 'Problem solving', true],
    [/^(?:explain|tell|show|advise) (?:to )?(?:the )?(patients|clients|customers|people|members) (?:about )?what (?:they|to) (?:should |can |could |must |have to )?(eat|do|buy|take|avoid)(.*)$/i, (m, who, x, rest) => `advise ${who.toLowerCase()} on ${({ eat: 'nutrition', do: 'next steps', buy: 'products', take: 'medication', avoid: 'risks' })[x.toLowerCase()]}${rest}`, 'Advice'],
    [/^(?:call|phone|contact) ((?:many|\d+|several|new|different) )?(?:companies|businesses|customers|people|leads)(?: a day| every day)? (?:to (?:get|make|book|arrange)|for|and (?:make|get|book|arrange)) (?:new )?(?:appointments|meetings)(?: for (?:our |the )?(.+))?$/i, (m, n = '', who) => `book sales appointments by phone${who ? ` for ${/sales/i.test(who) ? 'the sales team' : 'the ' + who}` : ''}`, 'Customer acquisition'],
    [/^ensure(?: that)? (?:the )?(?:children|kids) (?:eat|ate) (?:healthy|well|healthily)(?: food)? and (?:do|did|finish|finished) their homework(.*)$/i, (m, rest) => `prepare healthy meals and supervise homework${rest}`, 'Childcare', true],
    [/^(?:go to|visit) schools (?:to|and) (?:tell|inform|talk to|speak to) (?:the )?(young people|students|pupils) about (?:our |the )?(.+)$/i, (m, who, x) => `present ${x} to ${who.replace(/young people/i, 'students')} at schools`, 'Recruitment marketing'],
    [/^(?:handle|manage|look after|take care of) the keys (?:of|for|to) (.+?) and (?:give|hand) them to (?:the )?(guests|tenants|owners|visitors)(.*)$/i, (m, x, who, rest) => `manage keys and handovers to ${who.toLowerCase()} for ${x}${rest}`, 'Guest service', true],
    [/^sell (insurance|contracts|subscriptions|phones|mobile contracts)( by phone| online| in the shop)?,? (\d+) contracts (?:in |a |per )(?:a |one )?(month|week|day|year)(.*)$/i, (m, x, how = '', n, p, rest) => `sell ${n} ${x.replace(/^(?:contracts)$/i, '').replace(/^(.+)$/, '$1 ')}contracts a ${p}${how}${rest}`, 'Sales', true],
    [/^take (?:about |around |up to )?\d+ calls .*from (?:people|customers|users) (?:who|that|which|with) (?:have |had )?(?:a )?(?:problems?|trouble|issues) with (?:the |their )?(.+)$/i, (m, x) => `handle ${(m.match(/(?:about |around |up to )?\d+/i) || [''])[0]} calls a day from customers with ${x} problems`, 'Customer support'],
    [/^set up the stage and (?:the )?sound(.*)$/i, (m, rest) => `set up stage and sound equipment${rest}`, 'Event technology', true],
    [/^feed (?:the |our )?(animals|horses|cows|dogs|pigs|chickens)(.*)$/i, (m, x, rest) => `feed the ${x.toLowerCase()}${rest}`, 'Animal care'],
    [/^(?:make|create|prepare|do) (?:the |some )?(?:PowerPoint )?(?:slides|presentations?)( .*)?$/i, (m, rest = '') => `prepare ${/powerpoint/i.test(m) ? 'PowerPoint presentations' : 'presentations'}${rest}`, 'Presentation'],
    [/^(?:answer|reply to|respond to) (?:the )?comments(.*)$/i, (m, rest) => `respond to comments${rest}`, 'Social media'],
    [/^(?:be|is) friendly to (?:the |all )?(customers|guests|people)(.*)$/i, (m, x, rest) => `give ${x.toLowerCase()} friendly service${rest}`, 'Customer service'],
    [/^support (?:the |a )?(lawyers?|doctors?|managers?|engineers?|teachers?|accountants?|director|dentist) (?:with|by|in) writing (letters|reports|emails|texts) and (?:looking|searching) for (.+)$/i, (m, who, x, y) => `support the ${who} by drafting ${x} and researching ${y}`, 'Administration', true],
    [/^prepare (?:the )?rooms for (operations|surgery|surgeries)(.*)$/i, (m, x, rest) => `prepare operating rooms${rest}`, 'Clinical support'],
    [/^clean (?:the )?(?:surgical |medical )?instruments(.*)$/i, (m, rest) => `clean and prepare instruments${rest}`, 'Clinical support'],
    // cleaning, care, health
    [/^clean ((?:about |up to |around )?\d+ )?rooms in (?:a |the )?hotel\b(.*)$/i, (m, n = '', rest) => `clean ${n}hotel rooms${rest}`, 'Housekeeping'],
    [/^(?:give|bring|make) (?:them|him|her) (?:their )?(?:food|meals|something to eat|breakfast|lunch|dinner)(.*)$/i, (m, rest) => `serve meals${rest}`, 'Patient care'],
    [/^(?:give|serve) (?:them|patients|residents) (?:their )?(?:medicine|medication|pills|tablets)(.*)$/i, (m, rest) => `administer medication${rest}`, 'Medication'],
    [/^help (them|him|her|patients|residents|(?:the )?(?:old|elderly) people) (?:to |with )?(?:wash|washing|shower|showering|dress|dressing|get dressed|bathe|go to the toilet|the toilet)(?: themselves)?(.*)$/i, (m, who, rest) => `support ${who.replace(/^(?:the )?old/i, 'elderly')} with personal care${rest}`, 'Personal care'],
    [/^help (them|him|her|patients|residents) (?:to |with )?(?:eat|eating|drink|walk|walking|move|moving|get up)(.*)$/i, (m, who, rest) => `support ${who} with ${/eat|drink/i.test(m) ? 'meals' : 'mobility'}${rest}`, 'Patient care'],
    [/^take blood from (?:the )?(patients|people|donors)(.*)$/i, (m, who, rest) => `take blood samples from ${who}${rest}`, 'Clinical support'],
    [/^(?:write|put|enter|type|note) (?:it|them|that|this|everything) (?:down )?(?:in|into|to) (?:the |our |a )?(computer|system|database|excel|sap|file|book|list|tables?|spreadsheets?)(.*)$/i, (m, x, rest) => /table|spread|list/i.test(x) ? `organise it in ${/s$/i.test(x) ? x.toLowerCase() : 'a ' + x.toLowerCase()}${rest}` : `${/^(?:write|put|enter|type|note) them/i.test(m) ? 'enter them in' : /^\w+ it/i.test(m) ? 'record it in' : 'record the details in'} ${/computer|system/i.test(x) ? 'the system' : /excel/i.test(x) ? 'Excel' : /sap/i.test(x) ? 'SAP' : 'the ' + x.toLowerCase()}${rest}`, 'Data entry'],
    [/^write (?:it|them|that|this|everything) down(?: for (?:the )?(.+))?$/i, (m, who) => `document it${who ? ' for the ' + who : ''}`, 'Documentation'],
    [/^(?:watch|look after|take care of|babysit|mind) (.*?(?:children|kids|babies|toddlers))(?:,? (?:age|aged|ages|from) (\d+) (?:to|until|-|–) (\d+))?(?: while (?:the |their )?parents (?:worked|work|were at work|were away))?(.*)$/i, (m, x, a, b, rest) => `care for ${x.replace(/kids/i, 'children')}${a ? ` aged ${a} to ${b}` : ''}${rest}`, 'Childcare'],
    [/^play with (?:the )?(children|kids)(.*)$/i, (m, x, rest) => `plan and lead play activities${rest}`, 'Childcare'],
    [/^work with (children|students|pupils|people|adults) (?:who|that) (?:have|had) (?:some |big )?(?:problems|difficulties|trouble) (?:with|in) (.+)$/i, (m, who, x) => `support ${who.toLowerCase()} with ${/read|writ|spell|math/i.test(x) ? x + ' difficulties' : 'difficulties in ' + x}`, 'Teaching'],
    [/^teach (.*?)\b(kids|children|students|pupils|adults|teenagers|people) (maths?|english|german|french|spanish|physics|chemistry|biology|music|piano|guitar|swimming|reading|sports|football|history)(.*)$/i, (m, a, who, x, rest) => `teach ${x.replace(/^math$/i, 'maths')} to ${a}${who.replace(/kids/i, 'children')}${rest}`, 'Teaching'],
    [/^help (.*?\b(?:them|him|her|kids|children|students|pupils)) (?:to )?pass (?:the |their )?(exams?|tests?|class|year|course)(.*)$/i, (m, who, x, rest) => `prepare ${who.replace(/kids/i, 'children')} for ${/s$/i.test(x) ? 'their ' + x : 'the ' + x}${rest}`, 'Teaching'],
    // service, shop, restaurant, hotel
    [/^take orders from (?:the )?(guests|customers)(.*)$/i, (m, who, rest) => `take ${who.toLowerCase().replace(/s$/, '')} orders${rest}`, 'Order taking'],
    [/^(?:bring|carry|take|deliver) (?:the )?(food|meals|drinks|food and drinks|dishes|plates) (?:to|out to) (?:the |their )?(?:tables?|guests|customers|people)(.*)$/i, (m, x, rest) => `serve ${/plate|dish/i.test(x) ? 'meals' : x.toLowerCase()}${rest}`, 'Table service'],
    [/^(?:put|place|fill) (?:the |new |all )?(?:goods|products|items|things|stuff|food) (?:on|onto|in|into) (?:the )?(?:shelves|shelf|racks)(.*)$/i, (m, rest) => `stock shelves${rest}`, 'Merchandising'],
    [/^(?:check|look|see|control)(?: if| whether| that)? (?:something|anything|food|products?|goods|items|the (?:food|products|goods))(?: is| are| was| were| has| have)?(?: not| already)? (?:expired|out of date|too old|gone bad|off)(.*)$/i, (m, rest) => `check expiry dates${rest}`, 'Quality control'],
    [/^(?:explain|show|tell) (?:people |visitors |customers |guests |passengers |them )?(?:the way|where to go|where things are|directions)(?: to (?:people|visitors|customers|guests|passengers))?(.*)$/i, (m, rest) => `give visitors directions${rest}`, 'Customer service'],
    [/^(?:tell|inform|advise) (?:them|customers|people|clients) (?:about |on )?what (?:looks|look|looked|fits|fit|suits|suited) (?:good|best|well|nice|them)?(?: on them)?(.*)$/i, (m, rest) => `advise them on fit and style${rest}`, 'Customer advice'],
    [/^(?:close|lock|close up|lock up) (?:the )?(shop|store|restaurant|office|bar|building)(.*)$/i, (m, x, rest) => `close up the ${x.toLowerCase()}${rest}`, 'Daily operations'],
    [/^open and (?:close|lock) (?:up )?(?:the )?(shop|store|restaurant|office|bar|building)(.*)$/i, (m, x, rest) => `open and close the ${x.toLowerCase()}${rest}`, 'Daily operations'],
    [/^(?:call|phone|write to|contact|remind) (?:the )?(customers|clients|people|companies|tenants|members) (?:who|that|which) (?:did not|didn't|don't|do not|haven't|had not|hadn't) (?:pay|paid)(?: (?:their|the) (?:bills?|invoices?|rent))?(?: (?:on|in) time| yet)?(.*)$/i, (m, who, rest) => `follow up overdue payments with ${persons(who, 'customers')}${/^(?:call|phone)/i.test(m) ? ' by phone' : ''}${rest}`, 'Accounts'],
    [/^help (?:the )?(?:new (?:people|ones|colleagues|employees|staff|starters|team members)|newcomers)(?: when (?:they|he|she) (?:started|start|came|joined|arrived)| (?:to )?(?:start|settle in|get started|find their way)| at the (?:start|beginning)| on their first days?)?$/i, () => 'onboard new employees', 'Staff training'],
    [/^(?:sell|recommend) (?:them |customers |guests )?(?:extra|additional|more) (products?|items|things|drinks|desserts|insurance)(.*)$/i, (m, x, rest) => `upsell ${/thing/i.test(x) ? 'products' : x.toLowerCase()}${rest}`, 'Sales'],
    [/^(?:go to|visit|drive to|travel to) (?:the |our )?(customers|clients|suppliers|patients|schools|companies)(.*)$/i, (m, who, rest) => `visit ${who.toLowerCase()}${rest}`, 'Customer visits'],
    [/^(?:show|explain to|teach|tell) (them|(?:the )?customers|(?:the )?clients|(?:the )?users|people) how (?:the |a |our )?(machines?|products?|app|system|software|device|equipment|programs?|tools?) (?:works?|worked|functions?)(.*)$/i, (m, who, x, rest) => `train ${who.replace(/^the /i, '')} in the use of ${/s$|software|equipment/i.test(x) ? 'the ' + x : 'the ' + x}${rest}`, 'Customer training'],
    // office
    [/^(?:make|write|prepare) (?:a |the )?lists? of (?:what|the things|everything|things)(?: that)? (?:we|they|the (?:shop|kitchen|team)) (?:need|needed|had to (?:buy|order)|have to (?:buy|order)|were missing)(.*)$/i, (m, rest) => `prepare order lists${rest}`, 'Purchasing'],
    [/^(?:order|buy) (?:it|them|that|everything)(.*)$/i, (m, rest) => `place the orders${rest}`, 'Purchasing'],
    [/^(?:write down|note|note down|make|take|enter|book) (?:the |new )?appointments(.*)$/i, (m, rest) => `schedule appointments${rest}`, 'Scheduling'],
    [/^(?:pick up|take|answer) (?:the )?(?:phone|telephone)(?! (?:orders|calls|bookings|enquiries|requests))(.*)$/i, (m, rest) => `answer the phone${rest}`, 'Phone support'],
    [/^(?:make|do|create|build|start|set up) (?:a |the )?(new |better |digital |simple )?((?:[a-z]+ )?(?:filing system|system|archive|folder structure|procedure|process|checklist|template|database|schedule system))\b(.*)$/i, (m, a = '', x, rest) => `${/new/i.test(a) ? 'introduce' : 'set up'} a ${a}${x}${rest}`, 'Process improvement'],
    [/^(?:do|make) (?:the |all the )?(bookkeeping|accounting|accounts|payroll|books|taxes|tax returns?)(.*)$/i, (m, x, rest) => `${/tax/i.test(x) ? 'prepare' : 'manage'} the ${x.replace(/^books$/i, 'bookkeeping').toLowerCase()}${rest}`, 'Accounts'],
    [/^(?:put|enter|type|write|record|book|add) (?:the |all )?((?:incoming |supplier )?(?:invoices|bills|receipts|payments|orders|data|numbers|addresses|customer data)) (?:in|into|to) (?:the |our )?(computer|system|sap|excel|datev|database|program)(.*)$/i, (m, x, w, rest) => `enter ${x.toLowerCase().replace(/^bills$/, 'invoices')} in ${/computer|system|program/i.test(w) ? 'the system' : /sap|datev/i.test(w) ? w.toUpperCase() : /excel/i.test(w) ? 'Excel' : 'the database'}${rest}`, 'Data entry'],
    [/^(?:find out|discover|notice|see|realise|realize|detect)(?: that)? (?:we|they|the company|the firm) (?:had )?(?:paid|pay) (?:some |many |a few |several )?(?:bills|invoices|things) (?:twice|double|two times)(.*)$/i, (m, rest) => `identify duplicate payments${rest}`, 'Accounts'],
    [/^find out why (they|customers|clients|people|users|employees) (.+)$/i, (m, who, x) => `identify why ${who.toLowerCase()} ${x}`, 'Data analysis'],
    [/^find out (?:what|where|how|which) (.+)$/i, (m, x) => `determine ${m.match(/what|where|how|which/i)[0]} ${x}`, 'Analysis'],
    [/^(?:calculate|work out|find out) (?:what|how much) (?:each|every|the|a|one) ([a-z ]+?) (?:costs?|costed|would cost)(.*)$/i, (m, x, rest) => `calculate the cost of each ${x}${rest}`, 'Cost control'],
    [/^(?:talk|speak) (?:to|with) (?:the |our )?(customers|clients|users|departments|managers) (?:to )?(?:find out|understand|see|learn|know|ask) what (?:they|people) (?:want|need|wanted|needed|expect)(?:ed)?(.*)$/i, (m, who, rest) => `gather requirements from ${who.toLowerCase()}${rest}`, 'Requirements'],
    [/^(?:look for|find|search|search for|get|hire) (?:the )?(?:new )?(employees|people|staff|colleagues|workers|team members|candidates|applicants|volunteers|drivers|nurses|developers|cooks|waiters)(.*)$/i, (m, who, rest) => `recruit ${/people|staff|colleagues|workers|team/i.test(who) ? 'new employees' : /^employees/i.test(who) ? 'new employees' : who.toLowerCase()}${rest}`, 'Recruitment'],
    [/^(?:do|have|hold|make|lead) (?:the |all |many )?((?:job |first )?interviews)(.*)$/i, (m, x, rest) => `conduct ${x.toLowerCase()}${rest}`, 'Recruitment'],
    [/^(?:write|make|prepare|do) (?:the |their )?(?:employment |work )?contracts(.*)$/i, (m, rest) => `prepare contracts${rest}`, 'Administration'],
    [/^(?:do|make|carry out|run) (?:a |an |the |some |many |regular )?((?:\w+ )?(?:surveys?|studies|study|experiments?|audits?|inspections?|tests|stock checks?|risk assessments?|site visits|polls?|user tests?|trainings?|workshops?|webinars?))\b(.*)$/i, (m, x, rest) => `${/training|workshop|webinar/i.test(x) ? 'deliver' : 'conduct'} ${/s$/i.test(x) || /study/i.test(x) && 0 ? x.replace(/^trainings$/i, 'training sessions') : (/^[aeiou]/i.test(x) ? 'an ' : 'a ') + x}${rest}`, 'Research'],
    [/^(?:give|do|make|lead) (?:the )?((?:guided |city )?tours) (?:through|in|of|around) (?:the |a )?(.+)$/i, (m, x, where) => `guide visitors through the ${where}`, 'Guest service'],
    // technical, building, transport, security
    [/^(?:check|look|watch|control|see)(?: if| whether| that)? (?:the |all )?(machines?|equipment|systems?|servers?|lines?|engines?) (?:is |are |was |were )?(?:still )?(?:working|work|works|running|run|runs|ok|okay|fine|functioning)(?: ok| okay| well| fine| correctly| properly| right)?(.*)$/i, (m, x, rest) => `monitor ${/^machines?$/i.test(x) ? 'machine operation' : /server|system/i.test(x) ? x.toLowerCase().replace(/s$/, '') + ' performance' : 'the ' + x.toLowerCase()}${rest}`, 'Maintenance'],
    [/^(?:tell|call|inform|report to) (?:the |a |our )?(technicians?|mechanics?|maintenance team|electrician|it department|supervisor|boss|manager|foreman|team lead) (?:when|if|as soon as) (?:not|they (?:are|were|did) not|they (?:aren't|weren't|didn't|don't)|(?:it|something|one|they) (?:is|was|are|were|did)(?:n't| not)?|something)(.*)$/i, (m, who, rest) => `report faults to ${the(who)}`, 'Maintenance'],
    [/^(?:walk|go) (?:around|through) (?:the )?(building|site|area|shop|factory|premises|warehouse|grounds)(.*)$/i, (m, x, rest) => `patrol the ${x.toLowerCase()}${rest}`, 'Security'],
    [/^(?:make|do|take|run) (?:the |regular |daily )?back-?ups?(.*)$/i, (m, rest) => `run data backups${rest}`, 'IT support'],
    [/^help (?:the |my )?(colleagues|users|employees|customers|people|teachers|staff) (?:when|if) (?:their|the|a) (?:computers?|pcs?|laptops?|printers?|programs?|internet|system|network) (?:did not|didn't|doesn't|don't|does not|stopped|was not|wasn't|had).*$/i, (m, who) => `support ${persons(who, 'users')} with ${(m.match(/computer|pc|laptop|printer|program|internet|system|network/i) || ['computer'])[0].toLowerCase().replace('pc', 'computer').replace('program', 'software')} problems`, 'IT support'],
    [/^(?:draw|make) (?:the |up )?(?:plans?|drawings?|blueprints) (?:for|of) (.+)$/i, (m, x) => `draft plans for ${x}`, 'Design'],
    [/^(?:make|do|create) (?:the |some |new )?(?:designs?|layouts?) (?:for|of) (?:the )?(.+)$/i, (m, x) => `design ${x}`, 'Design'],
    [/^(?:make|film|do|shoot|cut) (?:the |some |short |many )?((?:\w+ )?videos?|podcasts?|films?|clips|reels)(.*)$/i, (m, x, rest) => `produce ${x}${rest}`, 'Content creation'],
    [/^ensure(?: that)? (?:everybody|everyone|all|the (?:workers|team|staff|people)) (?:wears?|wore|has|had|uses?|used) (?:a |an |the |their )?(helmets?|masks?|gloves|safety (?:shoes|gear|glasses|equipment)|seat ?belts?|protective \w+|vests?)(.*)$/i, (m, x, rest) => `enforce the use of ${/s$|gear|equipment/i.test(x) ? x.toLowerCase() : x.toLowerCase() + 's'}${rest}`, 'Safety'],
    [/^ensure(?: that)? (?:the )?(?:medicines?|medications?|pills|tablets) (?:is|are|was|were) (?:given|taken) (?:at the right time|on time|correctly|in time)(.*)$/i, (m, rest) => `administer medication on schedule${rest}`, 'Medication'],
    [/^ensure(?: that)? (?:nobody|no one|no strangers?|no people) (?:enters?|entered|gets? in|got in|comes? in|came in|steals?|stole)(.*)$/i, (m, rest) => /steal|stole/i.test(m) ? `prevent theft${rest}` : `control access${rest}`, 'Security'],
    [/^look after (?:the |our |\d+ )?(trainees|apprentices|interns|new (?:employees|people|colleagues))(.*)$/i, (m, x, rest) => `supervise ${(m.match(/\d+ /) || ['the '])[0]}${persons(x)}${rest}`, 'Staff training'],
    [/^(?:calm|calm down) (?:the )?(angry|upset|aggressive|nervous|difficult) (\w+)(?: down)?(.*)$/i, (m, a, who, rest) => `de-escalate situations with ${a.toLowerCase()} ${who.toLowerCase()}${rest}`, 'Conflict resolution'],
    [/^collect money (?:for|from) (.+)$/i, (m, x) => `raise funds for ${x}`, 'Fundraising'],
    [/^(?:cut) hair and colou?r (?:it|hair)(.*)$/i, (m, rest) => `cut and colour hair${rest}`, 'Hairdressing', true],
    [/^(.*)\b(?:the )?data (?:of|from|about) (?:the |our )?(customers|clients|users|patients|suppliers|employees)\b(.*)$/i, (m, a, who, rest) => `${a}${who.toLowerCase().replace(/s$/, '')} data${rest}`, 'Data analysis']
  ];
  const IDEAS = [...MORE,
    [/^(?:make|give|hold|do|prepare) (?:a |the |an )?((?:final |short |weekly |monthly )?presentations?) (?:for|to) (?:the |our |my )?(.+)$/i, (m, x, who) => `${/^prepare/i.test(m) ? 'prepare' : 'give'} ${/s$/i.test(x) ? '' : 'a '}${x.toLowerCase()} ${/^prepare/i.test(m) ? 'for' : 'to'} the ${who}`, 'Presentation'],
    [/^(?:write|note|put) down (?:the |all )?(rules|steps|process|procedures?|method|instructions|requirements|ideas|results|changes)(.*)$/i, (m, x, rest) => `document the ${x.toLowerCase()}${rest}`, 'Documentation'],
    [/^(?:put|save|store|keep|upload|file|sort) (?:the |all |our )?(.*?(?:documents?|files?|papers|contracts|records|forms)) (?:in|into|on|to) (?:the |a |an )?(sharepoint|onedrive|dropbox|google drive|drive|cloud|folders?|archive|shared folder)(.*)$/i, (m, x, where, rest) => `organise ${x.replace(/\bpapers\b/, 'documents')} in ${({ sharepoint: 'SharePoint', onedrive: 'OneDrive', dropbox: 'Dropbox', 'google drive': 'Google Drive', drive: 'the shared drive', cloud: 'the cloud', archive: 'the archive', folder: 'a shared folder', 'shared folder': 'a shared folder' })[where.toLowerCase()] || where.toLowerCase()}${rest}`, 'Document management'],
    [/^(?:do|make|carry out) (?:some |the |a lot of |many )?research (?:about|on|into|of) (.+)$/i, (m, x) => `research ${x}`, 'Research'],
    [/^(?:send|write|give|make|prepare) (?:a |the )?(sales |short |status )?report (?:every (day|week|month|shift)|(daily|weekly|monthly))(?: (?:to|for) (.+))?$/i, (m, k = '', e, l, who) => `submit ${({ day: 'daily', week: 'weekly', month: 'monthly', shift: 'end-of-shift' })[(e || '').toLowerCase()] || l.toLowerCase()} ${k}reports${who ? ' to ' + who : ''}`, 'Reporting'],
    [/^(?:show|teach|explain to|train) (?:the |my |our )?(.*?(?:people|employees|colleagues|workers|staff|members|starters|students|trainees|interns)) (?:how to|to) (?!use|work with|handle|operate|do (?:the|their) )([a-z]+ .+)$/i, (m, who, x) => `train ${persons(who)} to ${x.replace(/\bright\b/i, 'correctly').replace(/\bthe (?=orders|parcels|goods)/i, '')}`, 'Staff training'],
    [/^(?:suggest|propose|recommend|come up with|have the idea (?:of|for)|think of) (?:a |an )?(better|faster|easier|safer|simpler) way (to .+)$/i, (m, x, rest) => `propose a ${x.toLowerCase()} way ${rest}`, 'Process improvement'],
    [/^(?:check|control|look at) (?:the )?(?:best[- ]before |expiry |use[- ]by |expiration )(?:dates?)(?: (?:of|on) (?:the |all )?(?:food|products?|goods|items))?(.*)$/i, (m, rest) => `carry out shelf-life checks${rest}`, 'Quality control'],
    [/^(?:check|control|look at) (?:the )?dates? (?:of|on) (?:the |all )?(?:food|products?|goods|items|milk|meat)(.*)$/i, (m, rest) => `carry out shelf-life checks${rest}`, 'Quality control'],
    [/^ask (them|the suppliers?|suppliers?|him|her) for (.+)$/i, (m, who, x) => `request ${x}${/^(?:them|him|her)$/i.test(who) ? '' : ' from ' + who.toLowerCase()}`, ''],
    [/^give (?:them|the team|the staff|my team|people|everybody|everyone) (?:the |their )?(?:work|tasks|jobs)(.*)$/i, (m, rest) => `assign tasks${rest}`, 'Team leadership'],
    [/^help with (?:the )?(.+)$/i, (m, x) => /^\w+ing\b/i.test(x) && V.get((x.match(/^\w+/) || [''])[0].toLowerCase()) && !/closing|planning|accounting|training|testing|marketing|cleaning/i.test(x.split(' ')[0]) ? `support ${x}` : `support ${/^(?:the|a|an|all|our|daily|weekly|monthly)\b/i.test(x) || /s$|ing\b/i.test(x.split(' ')[0]) ? x : 'the ' + x}`, ''],
    [/^(?:compare|check|control|match) (?:the |our )?(?:physical |real |actual )?(?:stock|inventory|goods|items|shelves|storage) (?:with|against|to) (?:the )?(system|computer|list|records?|sap|excel|wms|warehouse (?:management )?system|numbers in the system)(?: records?)?(.*)$/i, (m, x, rest) => `reconcile physical stock with ${/sap|excel|wms/i.test(x) ? x.toUpperCase().replace('EXCEL', 'Excel') : /warehouse/i.test(x) ? 'warehouse system' : /list/i.test(x) ? 'stock list' : 'system'} records${rest}`, 'Inventory control'],
    [/^(?:check|control|count|go through|look at) (?!the (?:quality|number))(.*?\d[\d–-]*\+? .*?(?:locations?|places|shelves|spots|positions).*?) (?:with|against|in) (?:the )?(?:system|computer|sap|wms)(.*)$/i, (m, x, rest) => `reconcile stock at ${x.replace(/\b(?:places|spots|positions)\b/i, 'storage locations').replace(/\bevery (shift|day)$/i, 'per $1')} with system records${rest}`, 'Inventory control'],
    [/^(?:tell|report|write|say|note|send|flag) (?:the |any |all )?(?:differences?|mistakes in (?:the )?stock|wrong (?:numbers|stock)|missing (?:items|goods|stock))(.*)$/i, (m, rest) => `report variances${rest}`, 'Inventory control'],
    [/^(?:send|give|write|post) (?:the |my |our )?(updates?|news|status|messages?|information) to (?:the |my |our )?(team leads?|team leaders?|supervisors?|managers?|management|boss|team|colleagues)(.*)$/i, (m, x, who, rest) => `provide status updates to ${/^(management|colleagues)$/i.test(who) ? '' : 'the '}${who.toLowerCase().replace('boss', 'supervisor').replace('leader', 'lead')}${rest}`, 'Reporting'],
    [/^(?:suggest|propose|recommend|come up with|have the idea (?:of|for)|think of) (?:a |an )?(?:new|better|different) (layout|process|way|system|order|structure|schedule|plan)(.*)$/i, (m, x, rest) => `propose a revised ${x.toLowerCase()}${rest}`, 'Process improvement'],
    [/^(?:keep|hold) (?:the |all |our )?(.*?(?:records?|files?|lists?|documents?|data|tables?|calendar|website)) (?:up to date|updated|current|in order|correct)(.*)$/i, (m, x, rest) => `maintain ${x}${rest}`, 'Records management'],
    [/^(?:look at|check|watch|follow|track) (?:the |our )?(sales|kpis?|numbers|targets|performance|figures)(?: and (?:the )?(kpis?|sales|targets|numbers|performance))?(.*)$/i, (m, a, b, rest) => `monitor ${[a, b].filter(Boolean).map(x => /kpi/i.test(x) ? 'KPIs' : x.toLowerCase()).join(' and ')}${rest}`, 'Performance reporting'],
    [/^(?:check|control|look at|verify) (?:the )?(?:id|identity|passport)s?(?: cards?| documents?| papers?| files?)?(.*)$/i, (m, rest) => `verify identity documents${rest}`, 'Administration'],
    [/^(?:open|make|create) ((?:up to |about )?\d+ )?(?:new )?(?:bank )?accounts?(.*)$/i, (m, n = '', rest) => `process ${n || ''}account openings${rest}`, 'Administration'],
    [/^(?:fill in|fill out|handle|do|work on) (?:the )?((?:up to |about )?\d+ )?(?:new )?(applications|forms|paperwork)(.*)$/i, (m, n = '', x, rest) => `process ${n || ''}${x.toLowerCase()}${rest}`, 'Administration'],
    [/^(?:divide|share|split|give out|distribute|organise|plan) (?:the )?(?:work|tasks|jobs)(?: (?:between|among|to|in) (?:the |my )?(team|staff|colleagues|people|employees))?(.*)$/i, (m, who, rest) => `coordinate task allocation${who ? ' within the team' : ''}${rest}`, 'Team coordination'],
    [/^(?:(?:take part in|join|help with) (?:the )?(?:user )?|do (?:the )?user )interviews(.*)$/i, (m, rest) => `take part in user interviews${rest}`, 'User research'],
    [/^(?:do|make) ((?:regular |daily |weekly )?(?:home visits|checks|inspections|tests|interviews|surveys|site visits|experiments|measurements)\b.*)$/i, (m, x) => `carry out ${x}`, ''],
    [/^write (?:everything|it|all|this|that) down(.*)$/i, (m, rest) => `document it${rest}`, 'Documentation'],
    [/^(?:write|note) down (?:everything|it|all|this|that)(.*)$/i, (m, rest) => `document it${rest}`, 'Documentation'],
    [/^(?:check|control|look at|inspect|test) (?:the )?quality of (.+)$/i, (m, x) => `inspect ${x} for quality`, 'Quality control'],
    [/^(?:tell|inform|talk to|explain to) (?:the |our )?(customers|clients|guests|people) about (?:our |the )?(products?|services?|offers?|menu|prices|new products)(.*)$/i, (m, who, x, rest) => `advise ${persons(who, 'customers')} on ${/menu/.test(x) ? 'the menu' : x.toLowerCase()}${rest}`, 'Customer advice'],
    [/^(?:have|give|make|bring|share|suggest|propose|come up with) (?:some |many |new |good |a few |my |the )*(?:ideas?|suggestions?|ways|proposals?) (?:how )?(?:to|for) (?:make|making|do|doing|get|getting) (?:the |our )?(.+?) (faster|better|easier|cheaper|quicker|safer|more efficient)(.*)$/i, (m, x, how, rest) => `propose ways to ${{ faster: 'speed up', quicker: 'speed up', easier: 'simplify', cheaper: 'cut the cost of' }[how.toLowerCase()] || 'improve'} ${/^(work|job|everything|things)$/i.test(x) ? 'daily work' : 'the ' + x}${rest}`, 'Process improvement'],
    [new RegExp(`^(?:tell|inform|call|let|report to|say to|notify|write to|contact) ${PEOPLE}(?: know)? (?:if|when|whenever|that|about it when|about it if|as soon as) (?:${WRONG}|there (?:was|were|is|are) (?:a |any )?(?:problems?|mistakes?|errors?|faults?))(.*)$`, 'i'), (m, who, rest) => `report ${/missing|empty|low|out\b/i.test(m) ? 'shortages' : /broken|damaged/i.test(m) ? /mechanic|technician/i.test(who) ? 'faults' : 'damage' : /stock|goods|items|products/i.test(m) ? 'discrepancies' : 'problems'} to ${the(who)}${rest}`, 'Reporting'],
    [/^(?:tell|inform|report to|say to) (?:my |the )?(boss|manager|supervisor|team leads?|management) (?:about|what|how) (.+)$/i, (m, who, x) => /^(everything|what happened|it)$/i.test(x) || /^(what|how)/i.test(m.split(who)[1]) ? `keep ${the(who)} informed` : `report ${x} to ${the(who)}`, 'Reporting'],
    [/^(?:check|look|see|control|make sure|ensure) (?:if|whether|that )?\s*(?:the |all )?(goods|products|items|parcels|packages|food|parts|boxes) (?:were|are|was|is) (?:damaged|broken|ok|okay|good|fresh|correct|right|complete|not damaged|not broken|in good condition)(.*)$/i, (m, x, rest) => `inspect ${/arriv|came|deliver/i.test(rest) ? 'incoming ' : ''}${x} for ${/fresh|food/i.test(m) ? 'freshness' : /complete|correct|right/i.test(m) ? 'completeness' : 'damage'}${/arriv|came|deliver/i.test(rest) ? '' : rest}`, 'Quality control'],
    [/^(?:make sure|ensure|see to it|keep|take care)(?: that)? (?:everything|the (?:shop|store|kitchen|place|office|workplace|area|room|rooms|restaurant)|it|all) (?:was |is |were |are |stays? |stayed )?(?:always )?(?:clean|tidy|clean and tidy|in order)(.*)$/i, (m, rest) => `keep the ${(m.match(/shop|store|kitchen|office|workplace|area|rooms?|restaurant/i) || ['workplace'])[0].toLowerCase()} clean and tidy${rest}`, 'Hygiene'],
    [/^(?:make sure|ensure)(?: that)? (?:the )?(customers|guests|clients|patients|people|everyone|everybody) (?:was|were|are|is|be|feel|felt) (?:always )?(?:happy|satisfied|ok|okay|good|well|comfortable)(.*)$/i, (m, who, rest) => `look after ${/every/i.test(who) ? 'guests' : who.toLowerCase()} and respond to their needs${rest}`, 'Customer service'],
    [/^(?:make sure|ensure|see to it|take care)(?: that)? (?:the |all |our )?(orders|goods|deliveries|parcels|products|projects|work|tasks|everything|reports|invoices) (?:was|were|are|is|arrive|arrived|leave|left|get|got|be) (?:always )?(?:ready |sent |delivered |finished |done |shipped |paid |out )?(?:on time|in time|punctual)(.*)$/i, (m, x, rest) => `${/deliver|arriv/i.test(m) ? 'deliver' : /paid/i.test(m) ? 'pay' : /sent|ship|left|leave|out/i.test(m) ? 'send out' : 'complete'} ${/everything/i.test(x) ? 'work' : (/ all /i.test(m) ? 'all ' : '') + x.toLowerCase()} on time${rest}`, 'Reliability'],
    [/^(?:make sure|ensure)(?: that)? (?:everyone|everybody|all|the (?:staff|team|employees|workers|people)) (?:follows?|followed|respects?|respected|keeps?|kept|wears?|wore|knows?|knew) (?:the |all |to )?(.*?rules?|.*?equipment|.*?gear|what to do)(.*)$/i, (m, x, rest) => /what to do/i.test(x) ? `brief the team before each shift${rest}` : `enforce ${/gear|equipment/i.test(x) ? 'the use of ' : ''}${x}${rest}`, 'Safety'],
    [/^(?:show|teach|explain to|explain|train|help) (?:the |my |our )?((?:\d+ |many |several )?(?:new )?(?:people|employees|colleagues|workers|staff|ones|guys|team members|starters|students|trainees|interns|members)) (?:how to do (?:the|their) (?:job|work)|the (?:job|work)|how (?:everything|it|things) works?|what to do|around|to do (?:the|their) (?:job|work)|with (?:the|their) (?:job|work))(.*)$/i, (m, who, rest) => `${/new|starter/i.test(who) ? 'onboard and train' : 'train'} ${persons(who)}${rest}`, 'Staff training'],
    [/^(?:explain|show) (?:to )?(?:the |my |our )?(patients|customers|clients|guests|parents|students|users|people|children) how (?:to|they (?:can|should|could)) (.+)$/i, (m, who, x) => `advise ${who.toLowerCase()} on how to ${x}`, 'Advice'],
    [/^(?:show|teach|explain to|train|help) (?:the |my |our )?(.*?(?:people|employees|colleagues|workers|staff|members|users|customers|clients|students|trainees)) (?:how to (?:use|work with|handle|operate)|to use|in using|how) (.+?)(?: works?)?$/i, (m, who, what) => `train ${persons(who)} ${/^(?:show|teach|train|help|explain to) .*?how to (use|work with)/i.test(m) || /using|to use/i.test(m) ? 'in the use of' : 'on'} ${what}`, 'Staff training'],
    [/^(?:help|assist|support) (?:the |our )?(people|customers|clients|guests|visitors|shoppers|buyers|users) (?:to )?(?:find|choose|pick|select|get) (?:the |their |a |what )?(?:right |best )?(.+)$/i, (m, who, x) => /^(?:they|you) (?:want|need|look)/i.test(x) ? `help ${persons(who, 'customers')} find what they need` : `help ${persons(who, 'customers')} find ${/size|product|item|shoe|dress|clothes/i.test(x) ? 'the right ' + x.replace(/^(right|best) /i, '') : (m.match(/(the|their|a) (?=(?:right |best )?\S+$)/i) || ['the '])[0] + x}`, 'Customer advice'],
    [/^(?:look for|find|search for|search|check for) (?:the )?(mistakes|errors|problems|differences) in (.+?) and (?:correct(?:ed)?|fix(?:ed)?|repair(?:ed)?|solved?) (?:them|it|these)(.*)$/i, (m, x, where, rest) => `find and correct ${x.toLowerCase()} in ${where}${rest}`, 'Accuracy', true],
    [/^(?:make|get) (?:the )?(.+?) ready(.*)$/i, (m, x, rest) => `${/tables?|room|venue|hall/i.test(x) ? 'set up' : 'prepare'} the ${x}${rest}`, 'Preparation'],
    [/^(?:get|negotiate|ask for|achieve) (?:a |the )?(?:lower|better|cheaper|good|best) (prices?|conditions|offers?|terms)(.*)$/i, (m, x, rest) => `negotiate better ${/s$/.test(x) ? x : x + 's'}${rest}`, 'Negotiation'],
    [/^(?:talk|speak|chat) (?:to|with) (?:the |our )?(customers|clients|people|guests) (?:on the phone|by phone|by telephone|over the phone)(.*)$/i, (m, who, rest) => `handle ${persons(who, 'customers').replace(/s$/, '')} enquiries by phone${rest}`, 'Phone support'],
    [/^(?:work|help|be|stand|sit) (?:at|on|in|behind) the (reception|front desk|info desk|information desk|help desk|counter|bar|cash desk|checkout|till|register)(.*)$/i, (m, x, rest) => /cash|checkout|till|register/i.test(x) ? `operate the till${rest}` : /bar/i.test(x) ? `serve guests at the bar${rest}` : /counter/i.test(x) ? `serve customers at the counter${rest}` : `staff the ${x.toLowerCase()}${rest}`, 'Front desk'],
    [/^work with (?:the )?(customers|clients|guests|people)(.*)$/i, (m, who, rest) => `serve ${persons(who, 'customers')}${rest}`, 'Customer service'],
    [/^(?:try to )?(?:calm|calm down) (?:the |angry |upset |difficult )*(customers|clients|guests|patients|people|them)(?: down)?(.*)$/i, (m, who, rest) => `de-escalate difficult ${/them/i.test(who) ? 'conversations' : 'situations with ' + persons(who, 'customers')}${rest}`, 'Conflict resolution'],
    [/^(?:handle|take|answer|get) (?:the )?(phone |telephone )?(calls|complaints|emails|questions) from (?:angry|upset|unhappy|difficult) (customers|clients|guests|people)(.*)$/i, (m, a, x, who, rest) => `handle ${/calls/i.test(x) ? 'difficult ' + persons(who, 'customers').replace(/s$/, '') + ' calls' : 'complaints from ' + persons(who, 'customers')}${rest}`, 'Complaint management'],
    [/^(?:make|do) (?:the )?(?:shop|store|website|homepage|site|system|app|process|page) (?:run |work )?(faster|better|easier|simpler|quicker|nicer)(.*)$/i, (m, how, rest) => `${/fast|quick/i.test(how) ? 'speed up' : /eas|simpl/i.test(how) ? 'simplify' : 'improve'} the ${m.match(/shop|store|website|homepage|site|system|app|process|page/i)[0].toLowerCase()}${rest}`, 'Improvement'],
    [/^(?:do|make|run) (?:the )?(shopping|errands)(.*)$/i, (m, x, rest) => `run ${/errand/i.test(x) ? 'errands' : 'the shopping'}${rest}`, 'Support'],
    [/^(?:have|keep) (?:an eye|a look) on (.+)$/i, (m, x) => `monitor ${x}`, 'Monitoring'],
    [/^keep (?:the )?(children|kids|patients|guests|people|workers) safe(.*)$/i, (m, who, rest) => `supervise ${persons(who)} and ensure their safety${rest}`, 'Safety'],
    [/^(?:solve|fix|settle|handle|resolve) (?:the )?(?:problems|conflicts|fights|arguments|disputes|trouble) (?:between|among|in|inside|within) (.+)$/i, (m, x) => `mediate conflicts ${/^(the |my |our )?team$/i.test(x) ? 'within the team' : 'between ' + x}`, 'Conflict resolution'],
    [/^order (?:new |more )?(.+?) (?:when|if|whenever|before) (?:it|they|we|there|something|stock) .*?(?:low|out|empty|missing|little|not enough|left)(.*)$/i, (m, x, rest) => `reorder ${x} in good time${rest}`, 'Purchasing'],
    [/^(?:replace|cover for|stand in for|do the work of|help out for) (?:my |the )?(.+?) (?:when|if|while) (?:she|he|they|someone) (?:was|were|is|are|be) (?:sick|ill|away|on holiday|absent|not there|on vacation)(.*)$/i, (m, who, rest) => `stand in for the ${who} during absences${rest}`, 'Leadership cover'],
    [/^find (?:new )?(customers|clients|companies|leads|partners) by (?:calling|phoning) (?:them|companies|people|businesses)(.*)$/i, (m, who, rest) => `win new ${who.toLowerCase()} through cold calling${rest}`, 'Customer acquisition'],
    [/^(?:write down|note|note down|write|put|enter|type|save) (?:the |all )?(.+?) (?:in|into|to) (?:the |a |an )?(computer|system|excel(?: (?:table|sheet|file|list))?|sap|spreadsheet|table|list|database)(.*)$/i, (m, x, where, rest) => /^(it|them|everything|code|texts?|emails?)$|report|list|presentation|letter|overview|email|plan|article|program/i.test(x) ? null : `record ${x} in ${/computer|system/i.test(where) ? 'the system' : /excel/i.test(where) ? 'Excel' : /sap/i.test(where) ? 'SAP' : 'a ' + where.toLowerCase()}${rest}`, 'Data entry'],
    [/^work (?:very )?(?:well )?(?:under|with) (?:a lot of |high )?(?:pressure|stress)(.*)$/i, (m, rest) => `work reliably under time pressure${rest}`, 'Resilience']
  ];
  const the = w => { w = w.toLowerCase().replace('boss', 'supervisor').replace(/team leader/, 'team lead'); return /management/.test(w) ? w : 'the ' + w; };
  const persons = (w, d = '') => { w = w.toLowerCase().replace(/^(?:my|the|our) /, ''); return /^people$/.test(w) ? d || 'people' : w.replace(/new (?:people|ones|guys|colleagues|workers|team members|starters|staff)$/, 'new employees').replace(/\bstarters$/, 'new employees').replace(/\bkids\b/, 'children'); };

  // ---------- plain words that have a better one at work ----------
  const NOUN = [[/\b(?:the |my )?old people\b/g, 'elderly people'], [/\bthe (?=(?:lunch|dinner|breakfast)\b)/g, ''], [/\bkids\b/g, 'children'], [/\b(?:the |my )?boss\b/g, 'the supervisor'], [/\b(?:stuff|things)\b/g, 'items'], [/\bnew (?:people|guys|ones)\b/g, 'new employees'], [/\bfor (?:everybody|everyone|all of us|all the people)\b/g, 'for the whole team'], [/\bduring (?:corona|covid|the corona time)\b/gi, 'during the pandemic'], [/\bco-?workers\b/g, 'colleagues'], [/\b(?:our|my) (?=(?:team|company|shop|store|office|department|website|products?|services?|clients?|customers?|student|school|university|club|event|project|budget|apprenticeships?|biggest|largest|suppliers|warehouse|kitchen|station|app|newsletter)\b)/g, 'the '], [/\bpapers\b/g, 'documents'], [/\b(an? |the )?excel (?:table|sheet|file|list)(s?)\b/gi, (m, a, s) => a ? (/the/i.test(a) ? 'the' : 'an') + ' Excel spreadsheet' + s : 'Excel spreadsheet' + (s || 's')], [/\bshows the budget and what (?:was|we|they) (?:spent|really spent|have spent)\b/g, 'compares the budget with actual spending'], [/\bcounting (?:the )?stock\b/g, 'stock counts'], [/\bchecking (?:the )?(?:best[- ]before |expiry |use[- ]by )?dates?(?: (?:of|on) (?:the )?(?:food|products?|goods|items))?\b/g, 'shelf-life checks'], [/\bmonth end closing\b/g, 'month-end closing'], [/\binfos?\b/g, 'information'], [/\bphotos? for (?:instagram|facebook)\b/gi, m => m], [/\bphones?\b(?= calls?)/g, 'phone'], [/\b(excel|sap|instagram|facebook|tiktok|linkedin|german|english|photoshop|powerpoint|python|java|canva|trello)\b/g, m => ({ sap: 'SAP', tiktok: 'TikTok', linkedin: 'LinkedIn', powerpoint: 'PowerPoint' })[m] || cap(m)]];
  const TAIL = [[/\b(?:on|over|by|via|through) the (?:tele)?phone\b/gi, 'by phone'], [/\b(?:on|with|in) the computer\b/gi, 'on the computer'], [/\bevery single day\b/gi, 'every day'], [/\beach and every\b/gi, 'every'], [/\ba lot of\b/gi, 'many'], [/\blots of\b/gi, 'many'], [/(?<!\b(?:the|a|at|to|each|every) )\btill\b(?= \d| the end| night)/gi, 'until'], [/\bwhen (?:it|we|the shop|the store|the restaurant) (?:was|were|is|are|got|had) (?:very |really |too )?busy\b/gi, 'at busy times'], [/\bwent down (?=\d)/gi, 'fell by '], [/\bwent up (?=\d)/gi, 'rose by '], [/\bwent down\b/gi, 'fell'], [/\bwent up\b/gi, 'rose'], [/,? (?:and|so) (?:it|this|that) made us (\d[\d.,]*\s?%) (faster|quicker)\b/gi, ', making the team $1 faster'], [/,? (?:and|so) (?:it|this|that) saved (?:us )?(?=(?:about |around |up to )?[€$£\d])/gi, ', saving '], [/\bso (?:that )?(?:everyone|everybody|all people) (?:can|could) find (?:them|it)(?: easily| fast| quickly)?\b/gi, 'for easy access'], [/\bso (?:that )?(?:everyone|everybody|we all) (?:does|do|did) (?:the |it |all )?(.+?)?\s?(?:in )?the same way\b/gi, (m, x) => `to keep ${/calculat/i.test(x || '') ? 'calculations' : 'the work'} consistent`], [/\band so on\b|\betc\.?/gi, ''], [/\bto make sure(?: that)?\b/gi, 'to ensure'], [/\bso (?:that )?(?:they|customers|people|guests|patients) (?:were|are|was) (?:happy|satisfied)\b/gi, 'to keep satisfaction high'], [/\bwith my (?:own )?hands\b/gi, 'by hand'], [/\bmy (?=team|colleagues|manager|supervisor|department|company|shift)/gi, 'the '], [/\bso (?:that )?more (people|customers) bought (?:something|more|things)\b/gi, 'to increase sales'], [/\bso (?:that )?(?:nobody|no one) (?:had|has|have) to wait\b/gi, 'to avoid waiting times'], [/\bbefore the guests (?:came|come|arrived?)\b/gi, 'before guests arrived'], [/\bin the (?:morning|evening) and (?:close|closed) it\b/gi, m => m]];
  const up = (t, l) => l.reduce((s, [a, b]) => s.replace(a, b), t).replace(/\bthe the\b/g, 'the').replace(/\s+/g, ' ').trim();
  // Verbs for when no rule fits. Only true equals, and only where the register is too casual.
  const CASUAL = { make: ['create', /^(?:an? |the |some )?(?:(?:online|new|digital|short|small|big|own|simple|first|monthly|weekly) )*(?:courses?|guides?|manuals?|logos?|brochures?|posters?|flyers?|catalogues?|campaigns?|concepts?|templates?|forms?|games?|maps?|models?|exhibitions?|blogs?|magazines?|calendars?|surveys?|questionnaires?|exam questions|questions|exercises|worksheets?|databases?|prototypes?|profiles?|advertisements?|ads?)\b/i], do: ['carry out', /^(?:the |a |an |some |all )?(?:[a-z]+ )?(?:checks?|repairs?|maintenance|cleaning|analys[ie]s|calculations?|measurements?|deliveries|installations?|tasks|duties|activities)\b/i], get: ['obtain', /^(?:a |the )?(permission|approval|licen|certificate|offer|quote|feedback|information|data)/i], give: ['provide', /^(?:the |a )?(first aid|support|advice|feedback|information|help|training|assistance|service)/i], ask: ['consult', /^(experts?|specialists?)/i], start: ['launch', /project|campaign|shop|service|product|club|programme/i], think: null, fix: ['repair', /./], show: ['present', /^(?!.*(?:apartment|flat|house|room|propert|around|how))/i], look: null, tell: ['inform', /./], 'find out': ['identify', /./], check: ['check', /./], help: ['support', /./], buy: ['purchase', /./], 'come up with': ['develop', /./], 'set up': ['set up', /./], choose: ['select', /./], need: null, keep: ['maintain', /record|list|file|contact|standard|quality|relation/i] };

  // ---------- reading one clause ----------
  const EDGE = /\s+(?=(?:with|for|at|in|into|on|by|from|to|via|using|through|during|after|before|every|each|per|when|whenever|if|while|because|so|which|that|who|daily|weekly|monthly|yearly|regularly|within|across|under|including|such|as|without|until|twice|once|and|between|around the|together|alone|a (?:day|week|month|year|shift)|own)\b)|(?=,)/i;
  const NUMW = '(?:(?:about|around|up to|over|more than|nearly|almost|approx\\.?|at least)\\s+)?(?:[€$£]\\s?)?(?:\\d[\\d.,]*(?:\\s?[-–]\\s?\\d[\\d.,]*)?\\+?(?:\\s?(?:%|k|€))?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|fifty|hundreds of|many|several)';
  const EMPTY = /^(?:the|a|an|all|all the|all of the|my|our|their|some|some of the|any|different|various|other|own|whole|the whole|the other|all kinds of|certain|normal|new)$/i;
  function clause(c) {                                       // c is in base form: "count 60 boxes per shift"
    c = c.trim(); const l = c.toLowerCase(), v = VERBS.find(x => l.startsWith(x + ' ') || l === x) || (l.match(/^[a-z-]+/) || [''])[0]; let rest = c.slice(v.length).trim();
    const split = rest.match(/^(clean|calm|happy|safe)\b/) ? '' : v; const cut = rest ? rest.search(EDGE) : -1, np = cut === 0 ? '' : cut < 0 ? rest : rest.slice(0, cut), tail = cut < 0 ? '' : rest.slice(cut === 0 ? 0 : cut);
    let n = np; const det = (n.match(/^(?:all (?:of )?the|the|a|an|my|our|their|some|all|any)\s+/i) || [''])[0]; n = n.slice(det.length); const num = (n.match(new RegExp('^' + NUMW + '\\s+', 'i')) || [''])[0]; n = n.slice(num.length);
    const head = n.split(/ of /i)[0], w = head.toLowerCase().split(' '); return { v, np, det, num: num.trim(), body: n, head: w.at(-1), two: w.slice(-2).join(' '), full: head.toLowerCase(), adj: w.slice(0, -1).filter(x => !EMPTY.test(x)).join(' '), of: / of /i.test(n), tail: tail.trim(), split };
  }
  function say(k) {                                          // one clause in professional words, or null
    const l = byVerb.get(k.v) || []; let best = null, top = 0;
    for (const r of l) { const s = r.o[0] === '*' ? .5 : r.o.includes(k.full) ? 4 : r.o.includes(k.two) ? 3 : r.o.includes(k.head) ? 2 : 0; if (s > top && !(s === .5 && !k.np)) { top = s; best = r; } }
    if (!best) return null; const detail = !!(k.num || k.adj || k.of), obj = `${k.det && !/^(all|some|my|our|any)/i.test(k.det) && !k.num ? k.det.toLowerCase() : k.num ? k.num + ' ' : ''}${k.body}`;
    let p = best.p.replace('~', k.v); if (!p.includes('#') && detail) return null; p = p.replace(/\{([^}]*)\}/g, detail ? '$1' : '').replace('#', obj);
    // "check in 12 guests", "sort parcels": same verb is fine, but then nothing was gained
    return { text: `${p}${k.tail ? (/^,/.test(k.tail) ? '' : ' ') + k.tail : ''}`, theme: best.t };
  }
  // A pattern that ends in the middle of a word or before another noun has misread the sentence ("the work" in "the work clothes")
  const NEXT = /^(?:$|[,;.]|\s+(?:in|on|at|for|with|without|by|from|to|of|per|via|during|after|before|between|within|across|over|under|into|onto|through|about|using|and|or|but|every|each|daily|weekly|monthly|regularly|when|while|if|so|that|which|who|as|twice|once|together|alone|up|out|online|myself|there|\d|a (?:day|week|month|year|shift)|because|until|against|around)\b)/i;
  const fits = (re, m) => !/\(\.\*\)\$$/.test(re.source) || NEXT.test(m.at(-1) || '');
  const base = t => t.replace(/^[a-z]+/i, w => { const v = V.get(w.toLowerCase()); return v || w.toLowerCase(); });

  // Splits "counted the stock and told the team lead ..." where a new verb of the same kind starts
  function clauses(t) {
    const f = (t.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v0 = V.get(f), same = v0 && past(v0) === v0, pastForm = v0 && f === past(v0) && f !== v0, out = []; let at = 0;
    for (const m of t.matchAll(/(,\s+(?:and\s+)?|\s+and\s+(?:then\s+|also\s+)?)([a-z]+)\b(?=\s+\S|$)/gi)) {
      const w = m[2].toLowerCase(), v = V.get(w); if (!v || /ing$/.test(w)) continue; const ok = same ? w === past(v) && w !== v || w === v && Improve.AFTER.test(t.slice(m.index + m[1].length)) : pastForm ? w === past(v) && (w !== v || Improve.AFTER.test(t.slice(m.index + m[1].length))) : w === v && (!Improve.BOTH.test(w) || Improve.AFTER.test(t.slice(m.index + m[1].length)));
      if (/^(?:analys[ie]s|reviews?|metrics|quality|coverage|maintenance|management|inspections?)\b/i.test(t.slice(m.index + m[0].length).trim())) continue;
      if (!ok || t.slice(at, m.index).trim().split(' ').length < 2) continue; out.push(t.slice(at, m.index)); at = m.index + m[0].length - m[2].length;
    }
    out.push(t.slice(at)); return out;
  }
  const conjugate = (p, now) => { const go = x => x.replace(/^([a-z-]+)/i, w => { const l = w.toLowerCase(); return now ? l : l.includes('-') ? past1(l) : past(l); }); const two = p.match(/^([a-z-]+) and ([a-z]+) (?=\S)/i); if (two && V.get(two[2]) === two[2]) return `${go(two[1])} and ${go(two[2])} ${p.slice(two[0].length)}`; const n = p.match(/^(.+?) and (respond|ensure) (?=to|their)/); return n ? `${go(n[1])} and ${go(n[2])} ${p.slice(n[0].length)}` : go(p); };
  const past1 = l => l === 'de-escalate' ? 'de-escalated' : past(l), ingOf = p => p.replace(/^([a-z-]+)(?: and ([a-z]+)(?= \S))?/i, (m, a, b) => ing(a) + (b && V.get(b) === b ? ' and ' + ing(b) : b ? ' and ' + b : ''));

  const facts = t => [...(t.match(/\d[\d.,]*\d|\d/g) || []), ...(t.replace(/^\W*\w+/, '').match(/(?<![.!?] )\b[A-Z][A-Za-z+#.]{2,}\b/g) || [])].map(x => x.toLowerCase());
  const keep = (a, b) => { const s = b.toLowerCase(); return facts(a).every(x => s.includes(x)); };

  // Already the words of the trade: such a clause stays as it is
  const FINE = /^(organise|organize|lead|manage|prepare|coordinate|resolve|train|develop|plan|analyse|analyze|process|inspect|schedule|assist|support|handle|maintain|operate|deliver|install|negotiate|present|record|monitor|create|publish|respond|build|advise|serve|balance|replenish|clean|sort|repair|test|teach|design|recruit|gather|issue|verify)$/;
  // The main door: text in the person's own words, already tidied to start with a verb
  // "was the leader of 8 people" says the same as "led 8 people"
  const before = t => t.replace(/^(?:i )?(?:was|were|am|is|be) (?:the |a |an )?(?:team )?(?:leader|lead|head|boss|supervisor|manager|captain) (?:of|for) (?=(?:about |up to )?(?:\d|a |the |two|three|four|five|six|seven|eight|nine|ten|twelve))/i, 'led ').replace(/^(?:i )?(?:was|were|am) (?:the )?(?:one|person) (?:who|that) /i, '');
  function professional(tidy, { now = false } = {}) {
    if (now) { const w = (tidy.match(/^[a-z]+/i) || [''])[0].toLowerCase(), v = V.get(w); if (v && w !== v && w === past(v)) now = false; }   // a finished achievement stays in the past
    let t = up(tidy.replace(/\s+/g, ' ').trim(), TAIL), themes = [], changed = false;
    const helped = /^(?:help|helped) (?=(?:to )?([a-z]+)\b)/i.exec(t), inner = helped && t.slice(helped[0].length).replace(/^to /i, ''), iv = inner && (inner.match(/^[a-z]+/i) || [''])[0].toLowerCase(), aid = !!inner && V.get(iv) === iv && !/^(staff|people)$/.test(iv) && /^\S+ (?!with\b|in\b|on\b|at\b)\S/.test(inner);
    const tb = base(t).replace(/(,\s+(?:and\s+)?|\s+and\s+)([a-z]+)\b/gi, (m, a, w) => { const v = V.get(w.toLowerCase()); return v && w.toLowerCase() === past(v) && w !== v ? a + v : m; }), whole = IDEAS.find(x => x[3] && x[0].test(tb)), list = aid ? [inner] : whole ? [tb] : clauses(t);
    const said = list.map((c, i) => {
      const b = base(c.replace(/[.;,\s]+$/, ''));
      for (const [re, f, theme] of IDEAS) { const m = b.match(re); if (m && fits(re, m)) { const x = b.replace(re, f); if (x && x !== 'null') { themes.push(theme); changed = true; return x; } } }
      if (/^[a-z]+(?:, [a-z]+)* and [a-z]+ /i.test(b) && !/^open and close/.test(b)) { themes.push(themeOf(b)); return b; }   // "planned and organised events"
      // "help them pass the exam": helping somebody do something, not "support them pass"
      const hv = b.match(/^(?:help|let) (?:the |our |my )?(?:[a-z\d]+ ){1,3}?(?:to )?([a-z]+)\b/i); if (hv && b.split(' ').some((w, i) => i > 1 && V.get(w) === w && !Improve.BOTH.test(w) && /^(?:them|him|her|me|us|people|customers|clients|guests|patients|colleagues|children|students|users|employees|visitors|parents|residents|friends|others)$/i.test(b.split(' ')[i - 1]))) return b;
      const k = clause(b), s = say(k); if (s && FINE.test(k.v)) { themes.push(s.theme); return b; }
      if (s) { themes.push(s.theme); if (s.text.toLowerCase() !== b.toLowerCase()) changed = true; return s.text; }
      const g = CASUAL[k.v]; if (g && k.np && g[1].test(k.np)) { if (g[0] !== k.v) changed = true; return b.replace(new RegExp('^' + k.v, 'i'), g[0]); }
      return b;
    }).map(x => up(x, NOUN));
    // "analyse customer data and identify why they leave": say who "they" are
    const whoIs = (said[0].match(/\b(customer|client|user|patient|student|guest|employee)s?\b/i) || [])[1]; if (whoIs) for (let i = 1; i < said.length; i++) said[i] = said[i].replace(/\b(why|what|how|where|when) they\b/i, `$1 ${whoIs.toLowerCase()}s`);
    // "serve and advise customers" twice, or the same start twice, reads badly
    const parts = said.filter((x, i) => said.findIndex(y => y.toLowerCase() === x.toLowerCase()) === i);
    let out = aid ? `${now ? 'help' : 'helped'} ${parts[0].replace(/^(carry out|keep) /, m => m)}` : parts.map(x => whole && !now ? conjugate(x, now).replace(/(, (?:and )?| and )([a-z]+)\b(?= )/g, (m, a, w) => V.get(w) === w && (!Improve.BOTH.test(w) || /^(?:help|work|show|support|offer|answer|plan|clean|visit)$/.test(w)) ? a + past(w) : m) : conjugate(x, now)).reduce((s, x, i, l) => s + (i ? (i === l.length - 1 ? ' and ' : ', ') : '') + x, '');
    out = out.replace(/\bthe (team lead|supervisor|manager)( .*)?, (.+) the \1\b/i, '$&').replace(/\s+([,.])/g, '$1').replace(/\s+/g, ' ').trim();
    out = out.replace(/^(Advis\w+|advis\w+) (\w+) on (products|services|offers) and (sold|sell) them\b/, '$1 $2 and $4 $3');
    const last = out.match(/\bevery day$/i); if (last && !/ and /.test(out)) out = out.replace(/every day$/i, 'daily');
    return { text: cap(out), theme: themes[0] || themeOf(tidy), last: themes.length > 1 ? themes.at(-1) || themeOf(parts.at(-1)) : themes[0] || themeOf(tidy), changed: cap(out).replace(/[,.]/g, '') !== cap(tidy).replace(/[,.]/g, ''), ok: keep(tidy, out) };
  }

  // ---------- what the point is about ----------
  const TOPIC = [[/complain|return(?:ed|s)?\b.*(?:customer|case)/i, 'Complaint management'], [/stock|inventory|storage location/i, 'Inventory control'], [/application|client file|identification|paperwork/i, 'Administration'], [/kpi|report|dashboard|statistic/i, 'Performance reporting'], [/stock|inventory|shelf|storage/i, 'Inventory control'], [/recruit|interview.*candidate|hire/i, 'Recruitment'], [/train|onboard|teach.*colleague/i, 'Staff training'], [/\bteam\b.*\d|\bled\b|\blead\b|supervis/i, 'Team leadership'], [/budget|cost|saving|expense/i, 'Cost control'], [/\bprocess(?:es)?\b(?! (?:up|about|\d|orders|invoices|payments))|layout|workflow|delay|faster|step\b/i, 'Process optimisation'], [/customer|client/i, 'Customer service'], [/guest|visitor/i, 'Guest service'], [/document|file|record|archive|application/i, 'Administration'], [/patient|resident/i, 'Patient care'], [/invoice|account|payment|tax|booking/i, 'Accounts'], [/event|conference|workshop/i, 'Event management'], [/campaign|marketing|advert/i, 'Marketing'], [/post|content|video|newsletter|social/i, 'Content creation'], [/data entry|entered|records?\b.*(?:system|excel|sap)/i, 'Data entry'], [/website|app\b|code|software|api|database|bug/i, 'Software development'], [/data|analys/i, 'Data analysis'], [/supplier|purchas|procure|vendor/i, 'Supplier management'], [/sale|sold|sell|revenue|deal/i, 'Sales'], [/deliver|route|driv|transport|parcel|shipment/i, 'Logistics'], [/machine|repair|maint|install/i, 'Maintenance'], [/quality|inspect|test|check/i, 'Quality control'], [/clean|hygiene/i, 'Hygiene'], [/pupil|student|lesson|class/i, 'Teaching'], [/child/i, 'Childcare'], [/meeting|calendar|appointment|schedul|shift plan|\brota\b/i, 'Scheduling'], [/project/i, 'Project management'], [/present|pitch/i, 'Presentation'], [/research|survey|interview/i, 'Research'], [/design|logo|brand/i, 'Design'], [/department|coordinat|collaborat|with (?:other )?teams/i, 'Coordination'], [/cook|meal|dish|kitchen|food/i, 'Food preparation'], [/safety|secur/i, 'Safety']];
  const themeOf = t => /\b(?:satisfaction|star rating|guest rating|reviews? score)\b|\bstars?\b.*\b(?:customers|guests|users)\b/i.test(t) && !/^\w+ed? (?:research|studies)/i.test(t) ? 'Customer satisfaction' : (TOPIC.find(x => x[0].test(t)) || [0, ''])[1];
  // The number and the result an employer would ask for on this theme
  const ASK = { 'Inventory control': ['across [number] storage locations per shift', 'cutting stock differences by [number]%'], 'Quality control': ['about [number] items per shift', 'cutting faults by [number]%'], 'Cash handling': ['for about [number] customers a day', 'with till differences below [amount]'], Accounts: ['about [number] a month', 'cutting errors by [number]%'], Documentation: ['about [number] a week', 'cutting errors by [number]%'], Maintenance: ['about [number] a month', 'cutting downtime by [number]%'], Merchandising: ['for [number] departments', 'raising sales by [number]%'], Purchasing: ['worth [amount] a month', 'saving [amount] a year'], Deliveries: ['about [number] stops a day', 'with [number]% on time'], Logistics: ['about [number] per shift', 'with [number]% leaving on time'], 'Order fulfilment': ['about [number] orders per shift', 'keeping mistakes below [number]%'], 'Customer service': ['about [number] a day', 'raising satisfaction to [number]%'], 'Customer advice': ['about [number] a day', 'raising sales by [number]%'], 'Customer communication': ['about [number] a day', 'cutting waiting time to [number] minutes'], 'Guest service': ['about [number] per shift', 'with an average rating of [number]'], Reception: ['about [number] a day', 'cutting waiting time to [number] minutes'], 'Phone support': ['about [number] a day', 'solving [number]% on the first call'], Correspondence: ['about [number] a day', 'with replies within [number] hours'], 'Complaint management': ['about [number] a month', 'reducing repeat complaints by [number]%'], 'Conflict resolution': ['about [number] a month', 'settling [number]% without escalation'], Sales: ['worth [amount] a month', 'reaching [number]% of the target'], 'Customer acquisition': ['[number] in [period]', 'adding [amount] in yearly sales'], 'Supplier management': ['with [number] suppliers', 'saving [amount] a year'], Negotiation: ['with [number] suppliers', 'saving [amount] a year'], 'Food preparation': ['for up to [number] guests a day', 'cutting food waste by [number]%'], 'Table service': ['at [number] tables per shift', 'raising sales by [number]%'], Cleaning: ['covering [number] rooms per shift', 'passing [number] inspections'], Housekeeping: ['in [number] rooms per shift', 'raising room ratings to [number]'], Hygiene: ['in [number] areas', 'passing [number] inspections'], 'Personal care': ['for [number] residents per shift', ''], 'Patient care': ['up to [number] per shift', 'cutting waiting times by [number] minutes'], Childcare: ['in groups of [number]', ''], Teaching: ['for [number] learners', 'raising results by [number]%'], 'Staff training': ['[number] people in total', 'cutting training time from [number] to [number] weeks'], 'Team leadership': ['with [number] people', 'raising output by [number]%'], 'Shift planning': ['for [number] employees', 'cutting overtime by [number]%'], Reporting: ['every [week or month]', 'so that [decision it made possible]'], 'Performance reporting': ['for [number] teams', 'so that [decision it made possible]'], 'Data entry': ['about [number] entries a day', 'with [number]% accuracy'], 'Records management': ['covering [number] files', 'cutting search time by [number]%'], 'Data analysis': ['from [number] sources', 'saving [amount or hours]'], 'Web development': ['used by [number] people a month', 'cutting load time by [number]%'], 'Software development': ['used by [number] people', 'saving [number] hours a week'], 'IT support': ['for [number] users', 'solving [number]% on the first visit'], 'Content creation': ['[number] a week', 'reaching [number] people'], 'Social media': ['with [number] followers', 'raising reach by [number]%'], 'Event planning': ['for up to [number] guests', 'within a budget of [amount]'], 'Event management': ['for up to [number] guests', 'within a budget of [amount]'], 'Project management': ['with a team of [number]', 'finishing [number] weeks early'], 'Process improvement': ['in a team of [number]', 'cutting [time or costs] by [number]%'], 'Process optimisation': ['in a team of [number]', 'cutting [time or costs] by [number]%'], 'Machine operation': ['producing [number] parts per shift', 'cutting scrap by [number]%'], Production: ['about [number] per shift', 'cutting faults by [number]%'], Installation: ['at [number] sites', 'with [number]% right first time'], Scheduling: ['about [number] a week', 'cutting missed appointments by [number]%'], Recruitment: ['for [number] positions', 'cutting time to hire to [number] days'], 'Store operations': ['on [number] days a week', ''], 'Operations management': ['with [number] employees', 'raising sales by [number]%'], 'Guided tours': ['for groups of up to [number]', 'with an average rating of [number]'], Marketing: ['reaching [number] people', 'bringing in [number] new enquiries'], Administration: ['about [number] a week', 'cutting processing time by [number]%'], 'Cost control': ['worth [amount] a year', 'saving [amount]'], Coordination: ['between [number] teams', 'cutting delays by [number]%'], 'User research': ['with [number] people', 'which led to [change you made]'], Research: ['from [number] sources', 'which led to [decision]'], Driving: ['about [number] km a week', 'with [number] years without an accident'] };

  // One fact can stand under several honest headings. Which one is best depends on the ad.
  const FAMILY = [
    [/inventory|stock/i, ['Inventory control', 'Inventory management', 'Stock control', 'Deviation analysis', 'Variance analysis', 'Data analysis', 'Quality checks', 'Data accuracy']],
    [/process|improvement|optimi[sz]ation/i, ['Process optimisation', 'Process improvement', 'Continuous improvement', 'Process management', 'Process design', 'Operational excellence']],
    [/report|kpi|performance/i, ['Performance reporting', 'KPI reporting', 'Management reporting', 'KPI monitoring', 'Performance management', 'Performance analysis', 'Data analysis']],
    [/operations|team lead|leadership|team coord|shift plan|work alloc/i, ['Team leadership', 'Operations management', 'Team coordination', 'Resource planning', 'Shift planning', 'Daily operations', 'People management']],
    [/complaint|customer|client|guest/i, ['Customer service', 'Complaint management', 'Customer experience', 'Client relations', 'Customer support', 'Problem solving', 'Service quality']],
    [/coordination|interface|collab|stakeholder|cross|supplier/i, ['Cross-team collaboration', 'Interface coordination', 'Stakeholder management', 'Stakeholder communication', 'Project coordination', 'Supplier management']],
    [/admin|application|identity|compliance/i, ['Administration', 'Financial controls', 'Compliance checks', 'Document management', 'Client onboarding', 'Quality checks']],
    [/record|document|data entry|filing/i, ['Records management', 'Documentation', 'Document management', 'Data management', 'Data maintenance', 'Data entry']],
    [/quality|test|inspection/i, ['Quality control', 'Quality assurance', 'Quality checks', 'Quality management', 'Testing']],
    [/event/i, ['Event management', 'Event planning', 'Event organisation', 'Event coordination', 'Project coordination']],
    [/communicat|content|social|marketing|corresp/i, ['Content creation', 'Content management', 'Marketing communication', 'Website content', 'Corporate communication']],
    [/research|interview|analysis|insight/i, ['User research', 'Market research', 'Data analysis', 'Strategic analysis', 'Stakeholder insights']],
    [/present|pitch/i, ['Management presentations', 'Meetings and presentations']],
    [/concept|design|development/i, ['Concept development', 'Process design', 'Product development', 'Digital content', 'UX design']],
    [/train|onboard/i, ['Staff training', 'Onboarding', 'Employee training', 'Coaching', 'Knowledge transfer']],
    [/account|invoice|cost|budget|purchas/i, ['Accounts', 'Financial controls', 'Cost control', 'Budget control', 'Financial reporting', 'Procurement']],
    [/project|event plan/i, ['Project management', 'Project coordination', 'Project support', 'Project planning']]
  ];
  // The heading from the same family that the ad itself uses, or '' when the present one is fine
  function headingFor(lead, body, adLines) {
    const low = adLines.map(l => l.toLowerCase()), st = w => w.toLowerCase().replace(/(?:ies|y)$/, 'i').replace(/(?:ments?|ing|ions?|ing|es|s|e)$/, ''), score = h => { const w = h.toLowerCase().split(/[ -]/).filter(x => x.length > 3 && !/^(and|management|control|tasks|coordination)$/.test(x)), all = h.toLowerCase().split(/[ -]/).filter(x => x.length > 2); if (low.some(l => l.includes(h.toLowerCase()))) return 5; const hit = l => { const t = l.split(/[^a-z]+/).map(st); return all.every(x => t.some(y => y.length > 3 && (y.startsWith(st(x)) || st(x).startsWith(y)))); }; return low.some(hit) ? 3 : w.length === 1 && low.some(l => l.split(/[^a-z]+/).map(st).includes(st(w[0]))) ? 1 : 0; };
    const fam = FAMILY.filter(f => f[0].test(lead)).flatMap(f => f[1]); if (!fam.length) return ''; const now = score(lead), b = body.toLowerCase();
    const okay = h => !/financial|budget|cost|procure/i.test(h) || /bank|financ|invoice|payment|account|budget|cost|cheque|credit|purchas/i.test(b), best = fam.filter(h => h.toLowerCase() !== lead.toLowerCase() && okay(h)).map(h => [h, score(h)]).sort((x, y) => y[1] - x[1])[0];
    return best && best[1] >= 3 && best[1] > now ? best[0] : '';
  }

  // ---------- sounding like a person ----------
  // Words that give away machine-written text, and what a person would say
  const STIFF = [[/\bspearhead(ed|ing|s)?\b/gi, 'lead'], [/\bleverag(e|ed|ing|es)\b/gi, 'use'], [/\borchestrat(e|ed|ing|es)\b/gi, 'coordinate'], [/\bfoster(ed|ing|s)?\b(?! (?:famil|child|care|home|parent|kid))/gi, 'build'], [/\bharness(ed|ing|es)?\b/gi, 'use'], [/\bchampion(ed|ing|s)?\b/gi, 'promote'], [/\bempower(ed|ing|s)?\b/gi, 'support'], [/\butili[sz](e|ed|ing|es)\b/gi, 'use'], [/\bendeavou?r(ed|ing|s)?\b/gi, 'try']];
  const STIFFW = [[/\b(?:a )?proven track record (?:of|in)\b/gi, 'experience in'], [/\b(?:was |were )?instrumental in (\w+ing)\b/gi, (m, g) => 'helped ' + (V.get(g.toLowerCase()) || g)], [/\bplayed a (?:key|pivotal|crucial|vital|central) role in (\w+ing)\b/gi, (m, g) => 'helped ' + (V.get(g.toLowerCase()) || g)], [/\bplayed a (?:key|pivotal|crucial|vital|central) role in\b/gi, 'worked on'], [/\bcutting[- ]edge\b|\bstate[- ]of[- ]the[- ]art\b/gi, 'modern'], [/\bseamless(ly)?\b/gi, 'smooth$1'], [/\bmeticulous(ly)?\b/gi, 'careful$1'], [/\bcomprehensive\b/gi, 'full'], [/\brobust\b/gi, 'reliable'], [/\binnovative\b/gi, 'new'], [/\badept at\b/gi, 'skilled in'], [/,?\s*(?:thereby |thus )?(?:ensuring|driving|fostering|showcasing|demonstrating|highlighting|underscoring) (?:optimal|seamless|operational|continuous|overall|strong|a commitment|excellence|sustained|maximum|peak)[^,.]*$/gi, ''], [/\bin today's fast-paced [^,.]*,?\s*/gi, ''], [/\ba (?:diverse|wide|broad) (?:range|array) of\b/gi, 'many'], [/\b(?:highly|extremely|incredibly) (?=motivated|skilled|effective|efficient|successful|experienced)/gi, ''], [/\bstakeholders across the organi[sz]ation\b/gi, 'other departments'], [/\bsynerg(?:y|ies)\b/gi, 'cooperation'], [/\bactionable insights\b/gi, 'clear findings'], [/\bkey takeaways\b/gi, 'main points'], [/\bpassionate about\b/gi, 'interested in'], [/\bdelv(?:e|ed|ing) into\b/gi, 'study']];
  function human(t) {
    for (const [re, v] of STIFF) t = t.replace(re, (m, e = '') => { const x = /ed$/i.test(m) ? past(v) : /ing$/i.test(m) ? ing(v) : /s$/i.test(m) && !/ss$/i.test(m) ? v + 's' : v; return /^[A-Z]/.test(m) ? cap(x) : x; });
    for (const [re, v] of STIFFW) t = t.replace(re, (...a) => { const at = a.at(-2), all = a.at(-1); return at > 0 && /^[A-Z][a-z]/.test(a[0].trim()) && !/[.!?:]\s*$/.test(all.slice(0, at)) ? a[0] : typeof v === 'function' ? v(...a) : v.replace('$1', a[1] ?? ''); }); return t.replace(/\s+/g, ' ').replace(/\s+([,.])/g, '$1').trim();
  }

  // What was understood, shown to the person in a few words
  function read(t) {
    const out = [], g = (re, f = x => x) => { const m = t.match(re); if (m) out.push(f(m[0].trim())); };
    g(new RegExp(`(?:about |around |up to |over |more than |approx\\. )?(?:[€$£]\\s?)?\\d[\\d.,]*(?:\\s?[-–]\\s?\\d+)?\\+?\\s?(?:%|(?!%)[a-z]+(?: (?!per|a|an|in|at|with|for|and|by|to|every|each|on)[a-z]+)?)?`, 'i')); g(/\b(?:every|each|per) (?:day|week|month|year|shift|morning|evening|quarter|night)\b|\b(?:daily|weekly|monthly|regularly|once a (?:day|week|month|year)|twice a (?:day|week|month))\b|\ba (?:day|week|month|year)\b/i); g(/\b(?:Excel|SAP|PowerPoint|Word|Outlook|Slack|Microsoft Teams|Trello|Jira|Miro|Canva|Photoshop|Figma|Python|SQL|DATEV|Salesforce|Instagram|Facebook)\b/);
    g(/\b(?:by \w+ing|cutting|raising|reducing|saving|halving|which (?:cut|halved|raised|reduced|led))\b.*$/i, x => x.length > 46 ? x.slice(0, 44) + '…' : x); return [...new Set(out)];
  }
  const LEAD = /^\s*\**(?!(?:my |main |key |daily )*(?:duties|tasks|responsibilities|activities|job|role)\b)([\p{Lu}][^:*.|]{2,42}):\**\s+(?=\S)/u, split = t => { const m = t.match(LEAD); return m && !/^\**(?:my |main |key |daily |other )*(?:duties|tasks|responsibilities|activities|job|role)\b/i.test(t) ? { lead: m[1].trim(), text: t.slice(m[0].length) } : { lead: '', text: t }; };
  return { conjugate, before, headingFor, professional, themeOf, ASK, human, read, split, RULES, IDEAS };
})();
