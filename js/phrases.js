// Fixed phrases: what people say > what belongs on a resume. Written by hand, no AI.
// (a|b) = one of these, (a|b|) = may be missing, * = any words, kept as they are. Verbs in the basic form; ^ marks a second verb.
const PHRASES = `
(do|make|carry out|handle|take care of|be responsible for|be in charge of) design of *>design *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) translation of *>translate *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) repair of *>repair *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) cleaning of *>clean *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) planning of *>plan *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) installation of *>install *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) organisation of *>organise *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) inspection of *>inspect *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) testing of *>test *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) analysis of *>analyse *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) control of *>monitor *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) checking of *>check *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) training of *>train *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) packing of *>pack *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) sorting of *>sort *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) delivery of *>deliver *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) calculation of *>calculate *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) evaluation of *>evaluate *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) assembly of *>assemble *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) measurement of *>measure *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) coordination of *>coordinate *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) maintenance of *>maintain *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) preparation of *>prepare *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) ordering of *>order *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) loading of *>load *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) unloading of *>unload *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) editing of *>edit *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) development of *>develop *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) supervision of *>supervise *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) management of *>manage *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) registration of *>register *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) monitoring of *>monitor *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) documentation of *>document *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) selection of *>select *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) review of *>review *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) comparison of *>compare *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) optimisation of *>optimise *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) painting of *>paint *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) construction of *>build *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) programming of *>program *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) collection of *>collect *
(do|make|carry out|handle|take care of|be responsible for|be in charge of) distribution of *>distribute *
answer (phone|telephone|call|phone call|the calls)>answer phone calls
(pick up|take|get) (phone|telephone|call|phone call)>answer phone calls
be on (phone|telephone) with customer (all day|whole day|)>handle customer calls
(put|pass|send) (call|calls|caller|callers) (through|on) to *>transfer calls to *
(put|pass|send) (call|calls|caller) to (right|correct) (person|department|colleague|people)>transfer calls to the right contact
(connect|forward) (call|caller) to (right|correct) (person|department)>transfer calls to the right contact
(open|read|sort) (mail|post) and (give|bring|hand) it to (right|correct) (person|people|department)>sort and ^distribute incoming mail
(open|do|take care of|look after|handle) (mail|post|incoming mail|daily mail)>process incoming mail
(bring|take|carry) (mail|letters|post) to post office>handle outgoing mail
(write|send) (email|emails|e-mails) to *>write emails to *
(answer|reply to|write back to) (email|emails|e-mails|mails) from *>respond to emails from *
(write|answer|do|handle|deal with) (all|) (email|emails|e-mail|mails)>handle email correspondence
write (back to|reply to) (customer|client|guest) (by email|per email|on email)>answer customer enquiries by email
(copy|make copies of) and scan *>copy and ^scan *
(make|do) (copy|photocopy|photocopies)>copy documents
(keep|have) (office|desk|paperwork|papers) (in order|tidy|organised)>keep the office organised
(keep|hold) (everything|things|all) (in order|organised|running)>keep daily operations running smoothly
(take care|make sure|look|see) that (office things|all things|office|everything in the office) (work|works|run|runs|worked|ran)>keep the office running smoothly
(make|take care) sure (that|) (everything|all|things) (run|work|go|runs|works|goes) (well|smooth|smoothly|good|fine|right)>keep daily operations running smoothly
(do|handle|take care of) (all|) (paperwork|paper work|office stuff|office things|office work)>handle administrative work
(do|handle|take care of|look after) (admin|administration|admin stuff|admin things)>handle administration
(do|help with) (all kind of|all kinds of|different|various|many|) (office task|office job|small office job)>complete a range of office tasks
(keep|do|run|look after|take care of) (calendar|calendars|diary|schedule) of *>manage the $2 of *
(keep|hold|manage|run) (calendar|diary|agenda) (of|for) (boss|manager|director|ceo|management)>manage the manager's calendar
(plan|book|organise|do|arrange) (travel|trip|trips|travels|flight and hotel|flights and hotels) (of|for) (boss|manager|director|management|colleague|team)>arrange business travel for the $4
(plan|organise|sort out) (day|week|appointments) (of|for) (boss|manager|director)>coordinate the %4's schedule
(write|take|do|make) (note|notes|minutes|protocol|protocols) (in|at|of|during|from) (meeting|meetings|team meetings|every meeting)>take meeting minutes
(write|take|do) (minutes|protocol|protocols)>take meeting minutes
(remind|tell) (people|everybody|everyone|colleagues|team) (about|of) (deadline|deadlines|date|dates)>remind colleagues of upcoming deadlines
(order|buy|get) (paper|pens|office stuff|office things|stuff for office|things for office)>order office supplies
(welcome|greet|say hello to|receive|meet) (visitor|guest|client|customer) (at|in) (reception|door|entrance|front desk|office)>welcome visitors at reception
(sit|work|be) (at|on|in) (reception|front desk|info desk)>staff the front desk
(run|do|hold|take care of) (reception|front desk) (alone|by myself|on my own)>run the front desk independently
(give|hand) (out|) (visitor badge|badge|name tag|name badge|name tags|badges) (to visitor|to guest|to visitors|to guests|)>issue visitor badges
(hang|put) (up|) (coat|coats|jacket|jackets) (of guests|of visitors|)>run the cloakroom
(say|give|tell) (people|visitor|visitors|guests|customers) (where to go|the way|way|direction|directions)>direct visitors
(show|give) (people|visitor|visitors|guests|customers) (the way|way|direction|directions)>direct visitors
(type|write) (letter|letters) for (boss|manager|lawyer|doctor|director|management)>prepare correspondence for the $3
(type|put|enter) * (in|into) (computer|system|excel|database|programme|program|sap|crm|software|list|excel list|excel sheet|spreadsheet)>enter * in the $3
(delete|remove|take out|clean out) (double|duplicate|old|wrong) (entry|entries|data|contact|contacts|address|addresses|records)>remove $2 $3
(look|search|check) for (mistake|mistakes|error|errors|typo|typos)>check for errors
(find|see|notice|spot) (mistakes|errors) (in|of) *>identify errors in *
(find|see|notice|spot) (mistake|error) (in|of) *>identify an error in *
(find|see|notice|spot) and (fix|correct|repair) (mistake|mistakes|error|errors)>identify and ^correct errors
(fix|correct|change) (wrong|false|bad) (data|entry|entries|number|numbers|address|addresses)>correct $2 $3
(bring|keep) (data|list|lists|records|files|database|website|price|prices) (up to date|updated|current|actual)>keep $2 up to date
(make|do) (list|lists|table|tables) (in|with|on) (excel|google sheets|word)>create $2 in $4
(clock|check|sign) (people|worker|workers|employee|employees|staff) in and out>record working hours
(clock|check) (people|worker|workers|employee|employees|staff) in>record working hours
(write|note|put) down (working hour|working hours|hours|working time|work hours)>record working hours
(write|note|put) down (everything|all|what happened|what happen|all things) (in|into) (book|log|logbook|report|system|list)>keep records of all activities in the $4
(write|note|put) down (everything|all|what happened|what happen|all things)>keep records of all activities
(write|note|put) down (order|orders) (of|from) (customer|customers|guest|guests)>take customer orders
(write|note|put) down (who|what) (come|comes|came|go|goes|went) (in and out|in|out)>log arrivals and departures
(learn|know|get to know) how to (use|work with|operate) *>learn to use *
(learn|teach myself|teach me) * (by myself|alone|on my own|myself)>teach myself *
(speak|talk) (3|three|4|four|2|two|5|five) (languages|language) (with|to) (customer|customers|guest|guests|client|clients|patients)>serve $5 in $2 languages
(translate|interpret) (for|between) *>interpret for *
(help|support) (boss|manager|director) (with|in) *>support the manager with *
(help|support) (boss|manager|director)>support the manager
(help|support) (colleague|colleagues|coworker|coworkers|team|other|others|everybody|everyone) (when|if) (it was busy|there was a lot to do|they had too much work|they needed help|they need help|needed|busy|it is busy)>support colleagues at busy times
(help|jump in|step in|fill in|come in) (when|if) (somebody|someone|colleague|people|others|somebody else) (was sick|is sick|were sick|was ill|is ill|was missing|was not there|called in sick|was absent)>cover for absent colleagues
(take|do|cover) (shift|shifts|work|job) of (sick|absent|ill) (colleague|colleagues|people|workers)>cover shifts for absent colleagues
(do|take|work) (extra|more|additional) (shift|shifts|hours|work) (when|if) *>take on extra shifts when *
(do|have|work) (night shift|night shifts|nights)>work night shifts
(do|have|work) (early|late) (shift|shifts)>work $2 shifts
(work|do) (on|at|) (saturday|saturdays|sunday|sundays|weekend|weekends|holiday|holidays)>work weekends and holidays
(work|do) (in|) (shift|shifts|three shifts|3 shifts|two shifts|2 shifts)>work rotating shifts
(work|do things) (under|with|in) (stress|pressure|time pressure|much stress|a lot of stress|high stress)>work reliably under time pressure
(stay|keep|remain) (calm|cool|relaxed|friendly) (when|if|in|under|with) *>stay $2 $3 *
(come|be|arrive) (always|) (on time|punctual|in time)>maintain excellent punctuality
be never (late|sick|absent|ill)>maintain an excellent attendance record
(have|be) no sick days>maintain an excellent attendance record
(work|do my work|do my job|do things) (alone|on my own|by myself|independent|independently|without help)>work independently
(work|do|solve) (together|) (in|with|as) (team|a team) of *>work in a team of *
(work|do) (good|well|great) (in|with) (team|other people|others|colleagues)>work closely with colleagues
(be|act) (contact person|contact|person to ask|go to person|go-to person) for *>act as the point of contact for *
be (first|only|main) (contact person|contact|person) for *>act as the $1 point of contact for *
be (responsible|in charge) (for|of) (whole|entire|complete|full) *>have full responsibility for the *
be (responsible|in charge) (for|of) (cleaning|hygiene|cleanness|cleanliness)>maintain hygiene and cleanliness
be (responsible|in charge) (for|of) (keys|key|opening and closing|open and close|opening)>open and ^close the premises as a keyholder
(open|open up) and (close|close up) (shop|store|cafe|restaurant|bar|office|salon|gym|library|practice|pharmacy|kiosk|branch|studio)>open and ^close the $3
(open|unlock) (shop|store|cafe|restaurant|bar|office|salon|gym) (in morning|every morning|at morning)>open the $2 $3
(close|lock) (shop|store|cafe|restaurant|bar|office|salon|gym) (in evening|every evening|at night|every night)>close the $2 $3
(show|teach|explain) (new people|new ones|new colleague|new colleagues|new worker|new workers|new employee|new employees|new staff|newcomers|new guys) (everything|the job|the work|work|job|how it works|how things work|what to do|how to do it|how to work)>train new employees
(show|teach|explain) (new people|new ones|new colleague|new colleagues|new worker|new workers|new employee|new employees|new staff|newcomers) (how to|how they) (use|work with|operate|handle) *>train new employees to use *
(show|teach|train) (new people|new ones|new colleague|new colleagues|new worker|new workers|new employee|new employees|new staff|newcomers)>train new employees
(show|teach) (student|students|intern|interns|trainee|trainees|apprentice|apprentices) (everything|the job|the work|work|job|how it works|how things work|what to do)>train $2
(give|tell|say) (people|workers|staff|team|everybody|everyone|colleagues|employees) (what to do|what they have to do|their work|their job|their jobs|their tasks|their task|work|tasks|jobs)>assign tasks to the team
(split|share|divide|give out) (work|task|tasks|job|jobs) (between|among|in|to|with|) (people|team|workers|staff|everybody|employees|colleagues|)>allocate tasks across the team
(make|do|write|plan|organise) (shift plan|shift plans|work plan|rota|roster|duty roster|schedule) for *>plan shifts for *
(say|give) (yes|ok|okay|green light|go) (to|for) (holiday|holidays|vacation|leave|day off|days off)>approve leave requests
(check|see|control|look) (if|that|whether) (everybody|everyone|people|workers|staff|they|team) (work|works|worked|do|does|did|is working|are working|be working) (good|well|right|correct|correctly|properly|their job)>monitor the team's performance
(check|see|control|look) (if|that|whether) (work|job|everything|all) (is|was|are|were) (done|finished|ok|okay|good|right|correct|fine|well done|complete|completed)>check the quality of completed work
(check|see|control|look) (if|that|whether) (machine|machines|equipment|everything|line) (run|runs|work|works|is running|is working|are running) (good|well|right|ok|okay|correctly|properly|fine|)>monitor equipment to keep it running
(check|see|control|look) (if|that|whether) (good|goods|delivery|order|parcel|box) (is|are|was|were) (complete|all there|correct|right|ok|okay|full)>check $3 for completeness
(check|see|control|look) (if|that|whether) (something|anything|things|part|parts|goods|product|products) (is|are|was|were) (broken|damaged|missing|wrong|bad)>inspect goods for damage and missing items
(check|see|control|look) (if|that|whether) (door|doors|window|windows|gate|gates) (is|are|was|were) (closed|locked|shut)>check that doors and windows are secure
(check|see|control|look) (who|which people) (come|comes|came|go|goes|went|enter|enters|entered) (in|into|out|inside|in and out|) (building|house|company|club|office|site|area|)>control access to the building
(check|see|control) (id|ids|id card|id cards|passport|passports|age) (of guests|of visitors|of people|of customers|)>check identification
(check|ask for|control) (age|id) when (people|customer|customers|somebody|someone) (buy|buys|bought) (alcohol|cigarettes|tobacco|beer)>check customers' age when selling restricted products
(give|bring|take) (back|) (broken|damaged|wrong|bad) (good|goods|part|parts|product|products) back>return defective goods
(put|set|take|sort) (broken|bad|defective|damaged|faulty) (one|ones|part|parts|product|products|piece|pieces|goods) (aside|away|out|to side|apart)>separate defective items
(throw|take|sort|put) (away|out|aside) (bad|broken|defective|damaged|faulty|wrong) (one|ones)>remove the defective ones
(throw|take|sort) (away|out) (bad|broken|defective|damaged|old|expired) *>remove $3 *
(work|be) (fast|quick|quickly) and (clean|good|careful|carefully|correct|precise|exact)>work quickly and accurately
(do|finish) (work|job|everything|all|my tasks|tasks) (in time|on time|before deadline|fast|always on time)>complete all tasks on time
(finish|complete|bring) (project|projects|work) (before deadline|earlier than planned|ahead of time|early)>complete $2 ahead of schedule
(make|take care) sure (that|) (we|they|project|team|work) (finish|finishes|finished|is finished|are finished|was finished|be) (on time|in time)>keep projects on schedule
(make|take care) sure (that|) (we|they|everybody|project) (stay|stays|stayed|keep|kept|be|are|were) (in|within|under) budget>keep projects within budget
(make|take care) sure (that|) (nobody|no one|no person) (get hurt|gets hurt|got hurt|is hurt|is in danger|was in danger|hurt themselves|has accident)>ensure everyone's safety
(make|take care) sure (that|) (everybody|everyone|people|workers|they|staff) (wear|wears|wore|use|uses|used) (helmet|helmets|mask|masks|gloves|safety shoes|safety gear|protection)>ensure staff wear protective equipment
(make|take care) sure (that|) (everybody|everyone|people|workers|they|staff|all) (follow|follows|followed|respect|keep|kept) (rule|rules|safety rules|safety rule|safety|hygiene rules)>ensure compliance with $5
(look|watch|see|take care) (that|if|) (nobody|no one) (steal|steals|stole|stolen|take|takes) (something|things|anything|goods|stuff)>prevent theft
(look|watch|see) that (nobody|no one) (is in danger|get hurt|gets hurt|was in danger|falls|drown|drowns)>ensure everyone's safety
(look|see|take care) that (quality|the quality) (is|was|stay|stays) (good|right|ok|high|okay|fine|well|perfect)>ensure consistent quality
(look|see|take care) that (food|goods|products|shelves|shelf|everything|stock) (is|was|are|were) (fresh|full|filled|in order|complete|there)>keep $2 $4
(look|see|take care) that (customer|customers|guest|guests|client|clients|patient|patients|people|everybody) (is|are|was|were|feel|feels) (happy|satisfied|fine|good|well|comfortable)>ensure %2 satisfaction
(make|keep) (customer|customers|guest|guests|client|clients|people) (happy|satisfied|glad)>ensure %2 satisfaction
(help|serve|advise) (customer|customers|guest|guests) (find|to find|in finding|choose|to choose) (right|good|best|perfect|matching|suitable) *>help customers find the right *
(help|serve|advise) (customer|customers|guest|guests) (find|to find|choose|to choose) (what they need|what they want|what they look for|what they are looking for|product|products|something)>help customers find the right products
(help|serve) (customer|customers|guest|guests|people|client|clients) (with|when they have|when they had) (question|questions|problem|problems)>resolve %2 questions and problems
(help|serve) (customer|customers|people|client|clients) (on|by|over|at|via) (phone|telephone|chat|email|counter|till|checkout)>assist $2 by $4
(ask|find out) (customer|customers|client|clients|guest|guests) what (they|he) (want|wants|wanted|need|needs|needed|like|likes)>identify customer needs
(find out|understand|know) what (customer|customers|client|clients|guest|guests|people) (want|wants|wanted|need|needs|needed|like|likes)>identify customer needs
(listen|listen to) (customer|customers|client|clients|guest|guests|people) (and|to) (find|look for|give|solve) (solution|solutions|answer|answers|problem|problems)>listen to customers and ^find solutions
(calm|calm down|talk to|deal with|handle|talk with) (angry|upset|difficult|unhappy|mad|annoyed|rude) (customer|customers|guest|guests|client|clients|people|patients|caller|callers)>de-escalate situations with $2 $3
(deal|handle|work) (with|) (when|if) (customer|customers|guest|guests|people) (complain|complains|complained|was angry|were angry|be angry|is angry|are angry)>resolve customer complaints
(say|tell) sorry (to|) (customer|customers|guest|guests) (and|when) *>resolve customer complaints
(write|reply) (back|) to (customer|customers|client|clients|guest|guests) (by email|per email|on email|via email)>answer %3 enquiries by email
(make|do) (bed|beds)>make beds
(call|ring|phone) (customer|customers|client|clients|people|patients) (back|again) (when|after|if|because) *>call $2 back $4 *
(call|ring|phone) (customer|customers|client|clients|people|patients) (back|again)>return %2 calls
(call|ring|phone) (customer|customers|client|clients|people|members|patients) who (do not pay|did not pay|don't pay|didn't pay|have not paid|had not paid|not paid|owe money)>follow up on overdue payments
(call|ring|phone|contact) (patient|patients|customer|customers|people|client|clients) who (forget|forgot|missed|did not come|didn't come|not come) (to come|their appointment|appointment|appointments|)>follow up on missed appointments
(remind|call) (patient|patients|customer|customers|client|clients|people) (about|of|to remind them of|before) (appointment|appointments|their appointment|their appointments|visit)>send appointment reminders to $2
(remind|tell) (customer|customers|client|clients|people) (to pay|about payment|about payments|about open bills|about bills|about invoice|about invoices)>follow up on overdue payments
(tell|let know|inform|give information to) (customer|customers|client|clients) (about|on|of) (progress|status|project status|the project|how it goes)>keep $2 informed about progress
(tell|let know|inform) (customer|customers|client|clients|guest|guests) (about|of) (new product|new products|offer|offers|discount|discounts|special offer|special offers|promotion|promotions)>inform $2 about offers and new products
(tell|explain|show) (customer|customers|client|clients|people) (how|how to) (to use|use|it works|it work|things work|product works|products work|the product works) *>explain to $2 how to use *
(tell|explain|show) (customer|customers|client|clients|people) how (it works|products work|product works|things work|to use it|to use them)>demonstrate products to $2
(show|present) (product|products|car|cars|flat|flats|house|houses|apartment|apartments|room|rooms) to (customer|customers|client|clients|buyers|people|guests|tenants)>present $2 to $3
(do|make|go on|give|have) test (drive|drives) (with|for|) (customer|customers|client|clients|buyers|people|)>conduct test drives $3 $4
(answer|help|be there) (when|if) (customer|customers|people|client|clients|guests|students|patients|users|visitors|parents|farmers) (have|had|has) (question|questions|a question)>answer questions from $3
(answer|reply) (when|if) (customer|customers|people|client|clients|somebody) (call|calls|called|write|writes|wrote|ask|asks|asked) (about|because of) *>answer customer enquiries about *
(answer|reply) (when|if) (customer|customers|people|client|clients|somebody) (call|calls|called|write|writes|wrote|ask|asks|asked)>answer customer enquiries
(answer|reply to|respond to) (question|questions) (of|from|by) (customer|customers|client|clients|guest|guests|people|visitors|patients|parents|students|employees|users|tenants) (about|on) *>answer %4 questions about *
(answer|reply to|respond to) (question|questions) (of|from|by) (customer|customers|client|clients|guest|guests|visitors|patients|parents|students|employees|users|tenants)>answer %4 questions
(sell|offer|recommend) (extra|more|additional|other|bigger|better|expensive) (product|products|things|stuff|item|items|service|services) (to customer|to customers|to guests|)>promote additional products and services
(sell|do) (over|on|by|via|through) (phone|telephone)>sell products by phone
(do|make) (cold call|cold calls|cold calling)>carry out cold calls to potential customers
(go|walk|drive) (from|) (door to door|house to house)>carry out door-to-door sales
(look for|search|search for) (new|more) (customer|customers|client|clients|member|members|buyers|business)>prospect for new $3
(find|get|bring|win) (new|more|many new|a lot of new) (customer|customers|client|clients|member|members|buyers|guests)>win new $3
(get|bring|win) (old|lost|former) (customer|customers|client|clients|members) back>win back former $3
(keep|have) (good|close|friendly|strong|great) (contact|relationship|relationships|relation|relations|connection) (with|to) *>build strong relationships with *
(stay|be|keep) in (contact|touch) with *>maintain contact with *
have (many|a lot of|lots of|) (regular customers|regular guests|regular clients)>serve many $2
(change|turn) (position|the position) of (patient|patients|resident|residents)>reposition $3
(stay|be|keep) (in|within|under) budget (on|in|with|for) *>keep * within budget
(build|get|make) (my|own|my own|) (customer base|client base|customers list|regular customers)>build a loyal customer base
(sell|bring in) most (in|of) (team|shop|branch|department|company)>rank as the top seller in the $3
be (best|number one|number 1|top) (seller|salesman|saleswoman|salesperson|in sales) *>rank as the top seller *
(write|make|open|create) (ticket|tickets|support ticket|support tickets) (for|about|when) *>log tickets $3 *
(write|make|open|create) (ticket|tickets|support ticket|support tickets)>log $2
(talk|speak|negotiate|discuss) (with|to|) (supplier|suppliers|dealer|dealers|seller|sellers|vendor|vendors|partners) (about|over|on|for) (price|prices|discount|discounts|better price|better prices|conditions|terms)>negotiate prices with $3
(get|make|negotiate) (better|good|lower|cheaper) (price|prices|deal|deals|conditions) (with|from|at) *>negotiate better prices with *
(get|make|negotiate) (better|lower|cheaper) (price|prices|deal|deals|conditions)>negotiate better prices
(find|look for|search|search for) (cheaper|better|new|good|other) (supplier|suppliers|dealer|vendors|partners)>source $2 $3
(compare|look at|check) (price|prices|offer|offers) (of|from) (different|various|several|many|other) (supplier|suppliers|companies|shops|vendors)>compare $2 from different suppliers
(buy|order|get) (everything|all|all things|things|stuff) (we need|that was needed|needed|we needed|they need)>handle all purchasing
(buy|order|get) (everything|all|all things|things|stuff) (the|that the|that|) (team|office|shop|kitchen|restaurant|school|company|department) (need|needs|needed)>handle all purchasing for the $4
(make|write|send) (offer|offers|quote|quotes) (for|to) (customer|customers|client|clients)>prepare quotations for $4
(write|make|do) (offer|offers|quote|quotes) and (contract|contracts)>prepare quotations and contracts
(write|make|send|do) (invoice|invoices|bill|bills) (when|after) (guest|guests|customer|customers|people) (leave|leaves|left|go|went|check out|checked out)>prepare guest invoices at check-out
(scan|put) (product|products|goods|items|things) (and|over the till and) (take|get|collect) (payment|payments|money|cash)>scan products and ^process payments
(take|get|collect) (payment|payments|money|cash) and (give|gave) (change|money back|change back)>process payments and ^give change
(work|be|sit|stand) (at|on|in) (till|cash register|checkout|cash desk|cash point|kasse)>operate the till
(do|run|have|handle|take care of|use) (till|cash register|checkout|cash desk|cash)>operate the till
(count|do|check|close|balance) (till|cash register|cash|money|cash desk) (at end of shift|at end of day|at the end of shift|at the end of the shift|at the end of the day|in evening|in the evening|every evening|every day|after shift|after closing)>balance the till $3
(count|do|check|close|balance) (till|cash register)>balance the till
(do|make|handle|take|take care of|deal with) (return and exchange|returns and exchanges|exchange and return|exchanges and returns|return|returns|exchange|exchanges|refund|refunds)>process returns and exchanges
(decide|set|make|choose|say) (price|prices) (of|for) *>set prices for *
(give|pass|hand) (phone|telephone|phone call|call) to *>transfer calls to *
(write|write down|note) what (i|we) (learn|learned|learnt|saw|see|find|found|found out) about *>record observations about *
(write|write down|note) (what|what work|the work) (i|we) (did|do|had done)>keep records of completed work
(put|write|stick) (price|prices|price tag|price tags) on *>price *
(change|put new) (price|prices|price tag|price tags)>update prices
(make|make up|do|decorate|change) (shop window|shop windows|window display|display window|displays|display)>design shop window displays
(make|keep) (shop|store|shelf|shelves|sales floor) (nice|beautiful|clean|tidy|look good|pretty|attractive)>keep the $2 clean and well presented
(put|place|set) (new|) (product|products|goods|item|items|things) (on|in|into|onto) (shelf|shelves|rack|racks)>stock shelves with $3
(fill|refill|fill up|stock|restock) (shelf|shelves|rack|racks) (with goods|with products|)>restock shelves
(take|pull|throw) (old|expired|bad) (product|products|food|goods|things|items) (out|off|away|from shelf|from shelves|off the shelf|off shelf)>remove expired products from the shelves
(check|look at|control) (expiry date|expiry dates|expiration date|expiration dates|best before date|best before dates|dates)>check expiry dates
(count|check) (goods|stock|products|items|things|everything) (at end of month|every month|once a month|once a year|at end of year|every year|at the end of the month|at the end of the year)>carry out stocktakes $3
(do|make|carry out|help with) (inventory|stocktake|stocktaking|stock count|inventur|inventory count|count of stock)>carry out stocktaking
(order|get|buy) (new|more|) (goods|stock|products|things|stuff) (when|if|before) (it is empty|empty|something is missing|something was missing|stock is low|stock was low|it runs out|it ran out|we run out|low|needed|finished)>reorder stock before it runs out
(see|look|check) (what|if something|if anything) (is|was) (missing|empty|needed|low) and order (it|new|more)>monitor stock levels and ^reorder in good time
(unload|empty) (truck|trucks|lorry|van|container|containers) (by hand|with forklift|with my hands|alone|)>unload $2 $3
(load|fill) (truck|trucks|lorry|van|container|containers) (by hand|with forklift|alone|)>load $2 $3
(load|unload) and (unload|load) (truck|trucks|lorry|lorries|van|vans|container|containers|goods)>load and ^unload $3
(put|set|place) (pallet|pallets|box|boxes|goods) (in|into|on|onto) (truck|van|container|lorry)>load $2 into the $4
(put|set|place) (pallet|pallets|box|boxes|goods) (in|into|on|onto) (shelf|rack|high rack)>store $2 on the $4
(put|place|store) (good|goods|box|boxes|parcel|parcels|pallet|pallets|thing|things) (in|on|at|into) (right|correct|their) (place|shelf|spot|position|location|container|box)>store $2 in the correct $5
(put|stick|glue|make) (label|labels|sticker|stickers|barcode|barcodes|tag|tags) on *>label *
(put|pack) (good|goods|product|products|item|items|things) (in|into) (box|boxes|carton|cartons|bag|bags|parcels)>pack $2 into $4
(wrap|put foil around|wrap foil around) (pallet|pallets)>wrap pallets for transport
(collect|pick|get|find) (good|goods|product|products|item|items|things) (for|from) (order|orders|customer orders|shelf|shelves) (with scanner|with list|with a scanner|)>pick orders
(make|do|put together|prepare|get ready|collect|pack|pick) (order|orders|package|packages|parcel|parcels) (for|of) (customer|customers|online shop|shipping|delivery|webshop)>prepare customer orders for dispatch
(get|have|make) (parcel|parcels|box|boxes|package|packages|order|orders|goods) ready (for|to) (shipping|delivery|transport|dispatch|send|ship|be sent)>prepare $2 for dispatch
(drive|use|work with|operate) (forklift|fork lift|stapler|pallet truck|reach truck|lift truck|electric pallet truck) (in warehouse|every day|daily|)>operate $2 $3
(keep|hold|make) (warehouse|storage|hall|aisle|aisles|workshop|garage) (clean|tidy|in order|clean and tidy|clean and safe)>keep the $2 clean and orderly
(move|carry|bring) (heavy|big|large) (thing|things|stuff|box|boxes|goods|furniture|load|loads|bags|items)>move heavy loads safely
(lift|carry) (heavy|big) (thing|things|stuff|box|boxes|goods|bags|items|load|loads) (up to|of|over|with) *>lift loads $4 *
(sign|write my name) (for|on) (delivery|deliveries|package|packages|goods)>sign for deliveries
(deliver|bring|drive|take) (package|packages|parcel|parcels|letter|letters|food|goods|order|orders|things|meals|pizza|pizzas) to (customer|customers|people|houses|homes|home of customers|door) (by bike|by car|with car|with bike|with bicycle|with van|by van|on time|)>deliver $2 to customers $4
(bring|deliver) (food|meal|meals|drinks|medicine) (home|to the home|to home) (to|of) (old|elderly|sick) (people|persons)>deliver $2 to $5 people at home
(drive|go|travel) to (customer|customers|client|clients|patient|patients) (every day|daily|)>visit $2 $3
(plan|find|choose|take) (best|shortest|fastest|good|quick) (route|way|road|routes)>plan the most efficient routes
(change|make new) (plan|route|schedule|plans|routes) (when|if|because) (driver|somebody|someone|people|colleague|truck|car) (was|were|is|are|be) (sick|ill|late|missing|broken|absent|not there)>reschedule at short notice to cover absences
(find|organise|get) (another|new|other|a different|different) (truck|driver|car|van|person|worker|colleague) (when|if|because) *>arrange a replacement $3 when *
(check|control|look at) (car|truck|bus|van|vehicle) (before|every morning|before start|before driving|before every trip|before each trip|daily|every day) *>carry out vehicle checks $3 *
(check|control|look at) (car|truck|bus|van|vehicle) (every morning|before start|before driving|daily|every day|before every trip|before each trip)>carry out vehicle checks $3
(drive|driving) (safe|safely|careful|carefully|without accident|without accidents|without any accident)>drive safely and without accidents
(bring|take|lead|walk) (guest|guests|customer|customers|visitor|visitors|people|clients|diners) to (table|tables|seat|seats|room|rooms|door|entrance|exit|meeting room|place|places)>escort $2 to the $3
(drive|bring|take) (people|passenger|passengers|guest|guests|clients|customers) (from|to) *>transport $2 $3 *
(help|carry) (passenger|passengers|guest|guests|people|tourists|customers) with (bag|bags|luggage|suitcase|suitcases|baggage)>assist $2 with luggage
(sell|check|control) (ticket|tickets) (in|on) (bus|train|tram)>$1 tickets on the $4
(write|keep|fill|fill in|do) (logbook|log book|driver log|driving log|tour book|driver's log)>keep the driver's log
(cook|make|prepare) (food|meal|meals|lunch|dinner|breakfast) (for|of) *>prepare $2 for *
(cook|make|prepare) (everything|all|food|meals) fresh>prepare fresh dishes
(cut|chop|wash|clean|peel|prepare|wash and cut|clean and cut|peel and cut) (vegetable|vegetables|salad|fruit|potatoes|meat|fish|onions|meat and vegetables|vegetables and meat|fruit and vegetables|vegetables and fruit)>$1 $2
(do|make|prepare) (mise en place|prep work)>complete food preparation
(do|make) (preparation|preparations|prep) (for|in|of) (kitchen|cook|chef)>complete food preparation
(help|support|assist) (cook|chef|cooks|kitchen|in kitchen|kitchen team) with *>assist the kitchen team with *
(help|support|assist) (cook|chef|cooks|kitchen|in kitchen|kitchen team) (to|) (prepare|make|do) *>assist the kitchen team with preparing *
(help|support|assist) (cook|chef|cooks|kitchen|in kitchen|kitchen team) (to|) (cook|cooking) *>assist the kitchen team with cooking *
(help|support|assist) (cook|chef|cooks|kitchen|in kitchen)>assist the kitchen team
(wash|do|clean) (dish|dishes|plates|pots|pots and pans|glasses)>wash $2
(put|set|lay) (table|tables) (nice|nicely|ready|for guests|for guest|for dinner|)>set tables
(put|set) (chair|chairs|table|tables|chairs and tables|tables and chairs) (up|out|in place|ready|)>set up $2
(clear|clean) (table|tables) (after guests|after guest|when guests left|)>clear tables
(carry|bring|take) (plate|plates|food|drink|drinks|food and drinks|meals) to (table|tables|guest|guests|customer|customers)>serve food and drinks to guests
(take|write|write down|get) (order|orders) (from|of|at) (guest|guests|customer|customers|table|tables)>take guest orders
(take|get) order and (bring|serve|carry) (food|drinks|food and drinks|meals|them)>take orders and ^serve food and drinks
(make|mix|prepare|do) (coffee|drinks|cocktails|coffee and tea|hot drinks|cold drinks|tea and coffee) (for|to) *>prepare $2 for *
(make|draw|do) (latte art|art on coffee|pictures on coffee)>create latte art
(clean|look after|take care of|wash) (coffee machine|espresso machine|machine|ice machine|fryer|oven|grill) (every day|every evening|daily|after work|after shift|every night|after closing)>clean the $2 $3
(put|bake|have) (fresh|new|) (roll|rolls|bread|breads|cake|cakes|pizza|pizzas|croissants) (in|into) oven>bake $2 $3
(try|think of|think about|make|come up with|create) (new|own) (recipe|recipes|dish|dishes|meal|meals|menu|drinks)>develop $2 $3
(work|cook|do things|do everything) (with|after|by|to) (haccp|hygiene rules|hygiene rule|hygiene)>work to HACCP hygiene standards
(check|control|write down|look at) (temperature|temperatures) (of|in) (fridge|fridges|freezer|freezers|food|cold room)>monitor $4 temperatures
(waste|throw away) (less|not much|little) (food|material|things|paper)>reduce $3 waste
(clean|wash) (kitchen|bar|restaurant|shop|store|office|salon|machine|room|rooms|tables) after (closing|work|shift|every shift|service|closing time|every guest|every customer|guests left|guest left|patient left|patients left|check out|check-out)>clean the $2 after $3
(clean|wash|disinfect) (bed|beds) after (patient|patients|guest|guests|resident|residents) (leave|leaves|left|go home|went home|go|went)>$1 beds between $3
(make|do) (bed|beds) and (change|changed) (towel|towels|sheet|sheets|bed linen|linen)>make beds and ^change $4
(change|put new|put fresh) (towel|towels|sheet|sheets|bed sheet|bed sheets|linen|bed linen)>change $2
(fill|refill|fill up|check) (minibar|mini bar|soap|toilet paper|paper towels|coffee|soap and paper)>restock the $2
(clean|do|make) (room|rooms|hotel room|hotel rooms) (for|before) (new|next|arriving) (guest|guests)>prepare rooms for arriving guests
(tell|say|let know|inform) (reception|front desk|supervisor) (which|what|when|if) (room|rooms) (is|are|was|were) (ready|clean|finished|done|free)>report room status to the reception
(give|bring) (back|) (lost|forgotten|found) (thing|things|item|items|stuff)>handle lost property
(take away|take out|bring out|bring down|empty|carry out) (trash|rubbish|garbage|waste|bin|bins|trash can|trash cans|waste bins)>empty bins and ^dispose of waste
(clean|wash|mop|wipe|sweep|hoover|vacuum) (floor|floors|stair|stairs|window|windows|toilet|toilets|bathroom|bathrooms|desk|desks|staircase)>$1 $2
(use|work with|handle) (chemical|chemicals|cleaning product|cleaning products|cleaning agent|cleaning agents|cleaning chemicals) (safe|safely|right|correct|correctly|in right way|)>use $2 safely
(give|hand) (key|keys|room key|room keys) to (guest|guests|customers|visitors|tenants)>issue keys to $3
(check in and out|check in and check out) (guest|guests|people|visitors|passengers)>check $2 in and out
(give|tell|show) (guest|guests|tourists|visitors) (tip|tips|information|info|infos) (about|for|on) (city|area|town|restaurants|sights|things to do|places)>give $2 local recommendations
(find|look for|give) (other|another|new) (room|rooms|solution) (when|if) (room was not ready|something was wrong|guest was unhappy|hotel was full|there was problem)>find solutions for guests at short notice
(wash|help wash|help to wash) (patient|patients|resident|residents|old people|elderly people|people)>assist $2 with personal hygiene
(help|support|assist) (patient|patients|resident|residents|old people|elderly people|people|seniors) (with|to|in) (wash|washing|shower|showering|body care|hygiene|bathing|bath)>assist $2 with personal hygiene
(help|support|assist) (patient|patients|resident|residents|old people|elderly people|people|seniors) (to|with|) (go to toilet|go to the toilet|toilet|use toilet|use the toilet|going to toilet)>assist $2 with using the toilet
(help|support|assist) (patient|patients|resident|residents|old people|elderly people|people|seniors) (stand up|to stand up|get up|to get up|walk|to walk|move|to move|with walking|with moving)>support $2 with mobility
(help|support|assist) (patient|patients|resident|residents|old people|elderly people|people|seniors) (eat|to eat|with food|with eating|with meals|eat and drink|to eat and drink)>assist $2 with meals
(feed|give food to|bring food to) (patient|patients|resident|residents|old people|elderly people)>assist $2 with meals
(bring|give|carry) (food|meal|meals|breakfast|lunch|dinner|drinks) to (room|rooms|guest rooms)>deliver $2 to $3
(bring|give|carry) (food|meal|meals|breakfast|lunch|dinner|drinks) to (patient|patients|resident|residents|patient rooms)>serve $2 to patients
(push|bring|take|drive) (patient|patients) (in wheelchair|in the wheelchair|with wheelchair|in bed|by wheelchair|) to (x-ray|surgery|operation|examination|examinations|therapy|treatment|other station|other department|ward|operating room) (in wheelchair|)>transport patients to $4 $3
(bring|take|carry) (blood|blood sample|blood samples|sample|samples|urine sample|urine samples) to (lab|laboratory)>deliver $2 to the laboratory
(take|get|draw) (blood|blood sample|blood samples) (from|of|) (patient|patients|)>take blood samples
(take|check|measure|control) (blood pressure|temperature|pulse|blood sugar|blood pressure and temperature|temperature and blood pressure|blood pressure and pulse|weight|vital signs) (of|from|) (patient|patients|resident|residents|)>monitor vital signs
(give|prepare) (medicine|medication|pills|tablets|drugs|medicines) (to|for|) (patient|patients|resident|residents|old people|people|) (like doctor says|after doctor's plan|by the doctors plan|as doctor said|like the doctor said|as prescribed|after plan)>administer medication as prescribed
(give) (medicine|medication|pills|tablets|drugs|medicines) (to|for) (patient|patients|resident|residents|old people)>administer medication to $4
(give) (medicine|medication|pills|tablets|drugs|medicines)>administer medication
(give) (injection|injections|insulin|shot|shots|infusion|infusions|insulin injections) (to patients|to residents|to patient|)>administer $2
(change|make new|put new|do) (bandage|bandages|dressing|dressings|wound dressing|wound dressings|plaster|catheter|catheters)>change $2
(clean|take care of|look after|treat|check) (wound|wounds|injury|injuries)>provide wound care
(tell|say to|let know|inform|call) (nurse|nurses|doctor|doctors|family|boss|supervisor|manager|parents) (when|if) (something|anything) (was|is|be) (wrong|not ok|bad|strange|not normal|different|changed)>report changes and concerns to the $2
(tell|say to|let know|inform|call) (nurse|nurses|doctor|doctors) (when|if) (patient|patients|resident|residents|somebody|someone) (feel|feels|felt|was|is|be|get|gets|got) (bad|sick|worse|unwell|not good|ill)>alert medical staff to changes in patients' condition
(talk|speak|sit|spend time|chat) (with|to) (old people|patient|patients|resident|residents|lonely people|elderly people) (when they are sad|when they were sad|when they feel lonely|when they are alone|so they are not alone|every day|)>provide emotional support to $3
(go) (for|) (walk|walks|outside|out|for walks) with (patient|patients|resident|residents|old people|elderly people|them|children|clients)>accompany $4 on walks
(go|do) (shopping|the shopping) with (patient|patients|resident|residents|old people|elderly people|them|clients)>accompany $3 on shopping trips
(go|drive|walk) with (patient|patients|resident|residents|old people|refugees|client|clients|elderly people) to (doctor|doctors|appointment|appointments|office|offices|authorities|hospital)>accompany $2 to appointments
(play|do) (game|games|music|activities|sport|sports|bingo|cards) with (old people|patient|patients|resident|residents|elderly people|children|kids)>organise activities for $3
(sing|play|draw|paint|craft|dance) and (sing|play|draw|paint|craft|dance|read) with (children|kids|child|old people|residents)>lead creative activities for $3
(sing|draw|paint|craft|dance|do crafts|make crafts|do handicraft) with (children|kids|child|old people|residents)>lead creative activities for $2
(do|make) (exercise|exercises|gymnastics|training) with (patient|patients|resident|residents|old people|clients|people|elderly people)>lead exercises with $3
(explain|tell|show) (patient|patients|family|families|relatives|parents|mother|mothers) (how|what) (to do|to do at home|they have to do|to do next|happens|happens next|will happen) (at home|next|)>explain care and next steps to $2
(get|have|make) (treatment room|operating room|room|instruments|tools|operation room) (ready|clean|clean and ready) (for|before) (doctor|treatment|operation|surgery|next patient|patients)>prepare the $2 for treatment
(give|hand|pass) (instrument|instruments|tool|tools) to (doctor|dentist|surgeon)>pass $2 to the $3
(clean|sterilise|wash|clean and sterilise|disinfect) (instrument|instruments|tool|tools|equipment|device|devices) (after use|after every patient|after treatment|for next patient)>$1 $2 after each use
(play|do things|spend time) with (kid|kids|child|children) (and|) (help) (them|) (to|with|) (eat|eating|dress|dressing|sleep|food|meals|get dressed)>supervise play and ^help children with $7
(play|do things|spend time) with (kid|kids|child|children)>lead play activities for children
(look after|watch|take care of) (sleeping|small|little|young|sick) (kid|kids|child|children|babies)>supervise $2 $3
(bring|take|pick up|drive|walk) (kid|kids|child|children) (to|from) (school|kindergarten|sport|sports|bed)>take $2 $3 $4
(prepare|make|do) (handicraft|handicrafts|crafts|craft|craft things|craft projects)>prepare craft activities
(help|support|assist) (kid|kids|child|children|student|students|pupil|pupils) (with|do|doing|make|to do) (homework|homeworks|their homework|school work)>help $2 with their homework
(help|support|assist) (weak|slow|bad|difficult|struggling) (student|students|pupil|pupils|kids|children) (after school|with maths|with reading|)>support struggling $3 $4
(make|write|prepare|create|do) (worksheet|worksheets|test|tests|exam|exams|quiz|quizzes|exercises) for (class|student|students|pupils|kids|children)>create $2 for $3
(check|correct|mark|grade|control|look at) (homework|homeworks|exam|exams|test|tests|essays|papers) (of students|of the students|of pupils|of kids|)>mark $2
(have|do|hold|make) (meeting|meetings|talk|talks|conversation|conversations) with (parent|parents|family|families)>hold meetings with parents
(talk|speak) (with|to) (parents and teachers|teachers and parents|parents and students|doctors and nurses|nurses and doctors|customers and suppliers|teachers and pupils) about *>discuss * with $3
(talk|speak) (with|to) (parent|parents) about (kid|kids|child|children|progress|problems|problems of the child|progress of the child|progress of their child|progress of their children|problems of their child|problems of their children|their child|their children|grades|behaviour|how the child is doing|development)>update parents on their children's progress
(prepare|get ready|make ready|train) (student|students|pupils|kids|people) for (exam|exams|test|tests|final exam|university|competition|competitions)>prepare $2 for $3
(explain|teach) (difficult|hard|complicated) (thing|things|topic|topics|stuff) (easy|simple|in easy way|in simple way|in easy words|in simple words|so everybody understands)>explain complex topics in simple terms
(teach|give lessons in|give lesson in) (german|english|french|spanish|maths|math|music|sport|sports|art|history|biology|physics|chemistry|guitar|piano) (to|for) *>teach $2 to *
(fix|repair|solve|sort out) (problem|problems|bug|bugs|error|errors|issue|issues) (on|in|with|of) *>resolve $2 $3 *
(fix|repair) (computer|computers|laptop|laptops|printer|printers|phone|phones) (of|for) (colleague|colleagues|employee|employees|customers|customer|people|staff|users)>resolve hardware problems for $4
(install|put|set up|put on) (software|programs|programme|programmes|windows|updates|apps) (on|for) (computer|computers|laptop|laptops|pc|pcs|new computers)>install $2 on $4
(set up|install|prepare|make ready) (computer|computers|laptop|laptops|pc|pcs|workplace|workplaces) for (new people|new employee|new employees|new colleague|new colleagues|new staff|employees|staff)>set up workstations for new employees
(give|make|create) (people|user|users|employee|employees|colleagues|staff|) (new|) (account|accounts|access|login|logins)>set up user accounts
(give|make|reset|change) (people|user|users|employee|employees|colleagues|staff|) (new|) (password|passwords)>reset user passwords
(make|do|run) (backup|backups|back up|back ups|copy of data|copies of data)>run regular data backups
(make|do|write|build) (website|websites|web page|web pages|homepage|online shop|web shop) (with|in) *>build $2 with *
(make|get) (website|websites|page|page load|pages|app|site|shop|program|system|load time|loading) (faster|load faster|quicker|run faster|work faster|run smooth)>improve the performance of the $2
(make|get) (website|app|page|site|shop|program) (easier|easier to use|simple|simpler|more easy|user friendly|better to use)>make the $2 easier to use
(connect|link|join) * (with|to|and) (each other|together|system|database|website|app)>integrate * with the $3
(test|try) (everything|software|app|website|system|all) (before|until) (release|launch|it goes online|it goes live|customers get it|it goes to customer|it goes to customers)>test the $2 before release
(write|make|do) (code|software) for *>develop software for *
(write|make) (script|scripts|program|programs|macro|macros|tool|tools) (so|so that|that) (people|we|colleagues|team|nobody|others) (do not have to|don't have to|not have to|must not|can do|have to do) *>write $2 to automate manual work
(talk|speak|work) (with|to) (designer|designers|developer|developers|product manager|product team|design team|other teams|other team) (about|on|for) *>collaborate with $3 on *
(explain|show) (technical|it|computer) (thing|things|stuff|problems) to (people|users|non technical people|customers|colleagues|management)>explain technical topics to $4
(watch|look after|monitor|check) (server|servers|network|system|systems) (so|so that|that) (they|it|everything) (run|runs|work|works|is running|keep running|never stop|always works|always run)>monitor $2 to ensure availability
(be|stay) (on call|on-call|on standby|on stand by) *>provide on-call support *
(put|enter|book|type|do) (invoice|invoices|bill|bills|receipt|receipts) (in|into) (system|computer|datev|sap|excel|accounting system|accounting program)>record $2 in $4
(look|search|ask) for (missing|lost) (receipt|receipts|invoice|invoices|document|documents|paper|papers)>follow up on missing $3
(pay|transfer money for|pay out) (supplier|suppliers|invoice|invoices|bill|bills|salary|salaries|wage|wages) (every|on|each|at|in|once|per) *>process %2 payments $3 *
(pay|transfer money for|pay out) (supplier|suppliers|invoice|invoices|bill|bills)>process %2 payments
(pay|do|calculate) (salary|salaries|wage|wages|payroll|money) (for|of|to) (worker|workers|employee|employees|staff|people|team)>run payroll for employees
(check|compare|match) (bank statement|bank statements|account|accounts|bank account|bank accounts|payments) (with|and|against) *>reconcile $2 with *
(check|compare|look at) (bank statement|bank statements|bank account|bank accounts)>reconcile bank statements
(prepare|make|do|collect|get) (paper|papers|document|documents|numbers|files|figures) for (auditor|auditors|audit|tax office|tax advisor|tax consultant|annual audit)>prepare documents for the $3
(do|make|prepare) (tax papers|tax documents)>prepare tax documents
(do|make|prepare|help with) (tax|taxes|vat|tax return|tax returns|vat return|vat returns)>prepare tax returns
(do|make|prepare|help with) (month end|monthly closing|month closing|end of month|year end|yearly closing|annual closing|closing of month|closing of year)>prepare the $2
(look at|check|go through|follow|watch|study) (sales|sales number|sales numbers|number|numbers|figure|figures|sales figures) (every week|weekly|every day|daily|every month|monthly|once a week|once a month)>analyse sales figures $3
(find|see|notice|discover) (that|) (company|we|they) (pay|pays|paid) (too much|double|twice|wrong) *>uncover overpayments *
(find|see|look for|notice) (way|ways|idea|ideas|how) (to|we can) (save|cut|reduce) (money|cost|costs|time|energy|water|material)>identify ways to $4 $5
(save) (company|us|shop|firm|team) *>save the company *
(help|give) (people|customer|customers|clients|families) (with|to get|get) (insurance|loan|loans|credit|bank account|bank accounts|tax|taxes|pension)>advise $2 on $4
(collect|get|sort|take) (application|applications|cv|cvs) and put (them|it) (in|into|on) (list|excel|system|table|database)>collect applications and ^record them in the $5
(read|look at|check|go through|look through|screen) (application|applications|cv|cvs|resume|resumes|curriculum vitae)>screen applications
(invite|call|ask) (people|candidate|candidates|applicant|applicants) (for|to) (interview|interviews|talk|talks|job interview|job interviews|meeting)>schedule interviews with candidates
(do|make|have|hold|lead|help with) (interview|interviews|job interview|job interviews) (with|for|about|in|at) *>conduct interviews $3 *
(do|make|have|hold|lead) (interview|interviews|job interview|job interviews)>conduct job interviews
(find|get|hire|look for|search|take) (new|good) (people|person|worker|workers|staff|employee|employees|colleagues|drivers|cooks|nurses|developers|engineers) (for|) *>recruit $3 $4 *
(prepare|make|do|write) (paper|papers|contract|contracts|document|documents|everything) for (new people|new employee|new employees|new staff|new colleague|new colleagues|new workers|new starters)>prepare onboarding documents for new employees
(answer|help with|reply to) (question|questions) (about|on) (salary|holiday|holidays|vacation|contract|contracts|payslip|vacation and salary|salary and vacation|sick leave)>answer employee questions on $4
(talk|speak) (with|to) (employee|employees|people|staff|workers|colleagues) (when|about|if) (they had problem|they had problems|they have problem|they have problems|problem|problems|conflict|conflicts|they were unhappy|they are unhappy)>support $3 with concerns and conflicts
(solve|calm|stop|settle|end) (fight|fights|argument|arguments|conflict|conflicts|problem|problems) between *>mediate conflicts between *
(organise|plan|do|make) (first day|first week|start|welcome day|introduction) (of|for) (new people|new employee|new employees|new staff|new colleague|new colleagues|interns)>coordinate onboarding for new employees
(organise|plan|do|make) (training|trainings|course|courses|workshop|workshops) for (staff|employee|employees|people|team|teams|colleagues|workers)>organise $2 for $3
(post|write|make|put) (on|for|things on|posts on|posts for|content for|content on|posts to|stuff on|something on) (instagram|facebook|tiktok|linkedin|social media|youtube|twitter|the social media|instagram and facebook|facebook and instagram|instagram and tiktok)>create content for $3
(cut|edit) (video|videos|reel|reels|clip|clips|short|shorts) (for|on) (instagram|facebook|tiktok|youtube|social media|website)>edit $2 for $4
(make|shoot|film|do|produce) (video|videos|reel|reels|clip|clips|short|shorts) (for|on) (instagram|facebook|tiktok|youtube|social media|website|instagram and tiktok|tiktok and instagram|company)>produce $2 for $4
(answer|reply to|look after|take care of|deal with) (comment|comments|message|messages|dm|dms|comments and messages|messages and comments) (on|in|from) (instagram|facebook|tiktok|youtube|social media|followers|users|the community|fans)>respond to $2 $3 $4
(delete|remove|hide) (bad|hate|rude|spam|negative|insulting) (comment|comments|post|posts|messages)>moderate comments
(think|think about|think of|have|come up with|find|bring|collect) (about|of|) (idea|ideas|new ideas|topic|topics|creative ideas) (for|) (new|) (post|posts|video|videos|campaign|campaigns|content|article|articles|article topics|product|products|event|events|posts and videos)>develop ideas for $4 $5 $6
(run|do|make|start|put|manage) (ad|ads|advert|adverts|advertising|advertisement|advertisements|paid ads) (on|in|with|at) (google|facebook|instagram|meta|tiktok|linkedin|social media|newspaper|radio|newspapers|google and facebook|facebook and google|facebook and instagram)>manage $2 $3 $4
(write|make|do) (newsletter|newsletters|email newsletter|mailing|mailings) (to|for) (customer|customers|subscriber|subscribers|member|members|people|readers|clients)>write $2 for $4
(send|send out) (newsletter|newsletters|email newsletter|mailing|mailings|email|emails) (to|for) (customer|customers|subscriber|subscribers|member|members|people|readers|clients)>send $2 to $4
(look|check|find) (which|what) (post|posts|ad|ads|video|videos|campaign|content|page|pages|keywords) (work|works|worked|is|are|was|were|do|does|did) (best|better|good|well|bad)>analyse the performance of $3
(look|check|see) (what|how) (competitor|competitors|other companies|other company|others|the competition) (do|does|doing|are doing|make|sell|did)>analyse competitors
(get|have|win) (more|many|new|a lot of|thousands of) (follower|followers|subscribers|likes|views|readers|visitors|clicks|reach)>increase $3
(make|get|bring) (website|page|shop|site|blog|company) (higher|better|first|to the top|on first page|up|found|top) (in|on|at) (google|search|search results)>improve the $2's search ranking
(take|make|shoot|do) (photo|photos|picture|pictures) (of|for|at|from) *>take photos $3 *
(cut|edit|fix|make nice|retouch|touch up) (photo|photos|picture|pictures|image|images|video|videos) (in|with|on) (photoshop|lightroom|premiere|premiere pro|after effects|capcut|canva|final cut|davinci resolve|davinci)>edit $2 in $4
(make|do|draw|create|design) (logo|logos|flyer|flyers|poster|posters|business card|business cards|banner|banners|menu|menus|flyers and posters|logos and flyers) for *>design $2 for *
(make|get|prepare) (file|files|data|layout|layouts) ready for (print|printing|printer|print shop)>prepare print-ready files
(meet|talk with|talk to|speak with|speak to) (customer|customers|client|clients) to (talk|speak|discuss) (about|) *>meet with $2 to discuss *
(talk|speak|meet) (with|to|) (customer|customers|client|clients) (about|and find out|to find out|to understand) (their|what) (wish|wishes|idea|ideas|they want|design|project|needs|plans)>discuss requirements with $3
(change|correct|do again) (design|designs|text|texts|layout) (after|when|until|like) (feedback|client wants|customer wants|customer was happy|customer is happy|customers feedback|feedback from customer|client is happy)>revise $2 based on client feedback
(build|make|put up|set up) (stage|stages|tent|tents|stand|stands|booth|booths|chairs and tables|equipment) (for|at|before) *>set up $2 $3 *
(take|put|bring) (everything|all|stage|tent|things|stand) (down|away|back) (after|when) (event|events|show|shows|concert|concerts|party|fair)>dismantle the set-up after $5
(look after|take care of|help|bring) (artist|artists|band|bands|speaker|speakers|vip|vips|actors) (at|during|backstage|to|with|) *>support $2 $3 *
(guard|watch|protect|look after|secure) (building|buildings|house|area|entrance|entrances|shop|site|property|parking|parking lot|car park) (at night|by night|during night|every night|over night|)>secure the $2 $3
(walk|go|drive) (around|through|round) (building|buildings|area|site|house|factory|) (at night|every night|during night|every hour|every two hours|regular|regularly|and check everything|to check everything|)>patrol the $3 $4
(call|ring) (police|ambulance|fire brigade|fire department|emergency services) (when|if|because) *>alert the $2 $3 *
(call|ring) (police|ambulance|fire brigade|fire department|emergency services)>alert the $2
(write|make) (report|reports) (when|if|about) (something happened|something happen|something happens|accident|accidents|incident|incidents|there was problem|something was broken|damage|problems)>write incident reports
(stop|separate|calm|end) (fight|fights|aggressive people|drunk people|trouble|people who fight)>de-escalate conflicts
(watch|look at|check|control) (camera|cameras|video|videos|monitor|monitors|screens|cctv) (at night|during night|for security|all night|during night shift|)>monitor surveillance cameras $3
(check|search|control|look in|look into) (bag|bags|luggage|jackets|car|cars) (at|of|from) (entrance|door|visitors|guests|people|passengers|gate|airport)>check $2 $3 $4
(help|bring) (people|everybody|guests|visitors) (out|outside|out of building) (when|in|during|if) (fire|fire alarm|alarm|emergency|there was fire|there was alarm)>evacuate the building in emergencies
(give|do) first aid (to|when|if|until) *>provide first aid $2 *
(give|do) first aid>provide first aid
(carry|bring|move) (stone|stones|brick|bricks|wood|cement|sand|material|materials|building material|stones and wood|wood and stones|bricks and cement|bricks and wood) (to|for|on) *>transport $2 $3 *
(carry|bring|move) (stone|stones|brick|bricks|wood|cement|sand|material|materials|building material|stones and wood|wood and stones|bricks and cement|bricks and wood)>transport $2
(make|prepare|do|create) (material|materials) for (teacher|teachers|student|students|class|classes|lesson|lessons|pupils|school|course)>develop materials for $3
(mix) (material|materials)>mix $2
(mix|make|prepare) (cement|concrete|mortar|plaster|glue|paint|colour|color|colours|colors)>mix $2
(put|spread|apply|do|throw) (plaster|paint|glue|cement|mortar|primer|varnish|colour|color|filler|foil|cream|wallpaper|insulation|tiles|gypsum) on *>apply $2 to *
(put|lay|set|glue) (tile|tiles|floor|floors|laminate|parquet|carpet|stones|bricks|paving stones) (in|on|at) *>lay $2 in *
(pull|put|lay|run) (cable|cables|wire|wires|pipe|pipes) (in|through|into|under|on|for) *>install $2 $3 *
(connect|put in|put|install|fit) (socket|sockets|light|lights|lamp|lamps|switch|switches|sockets and lights|lights and sockets|sockets and switches) (in|for|at|on) *>install $2 $3 *
(cover|protect) (furniture|floor|floors|floor and furniture|furniture and floor|things|everything) (before|when|with) *>protect $2 $3 *
(fix|fill|close|repair) (hole|holes|crack|cracks|holes and cracks|cracks and holes) (before painting|in wall|in walls|in the wall|in the walls|)>fill $2 $3
(work|stand|be) (on|in) (scaffold|scaffolding|height|heights|high places|roof|roofs|ladder|high up)>work safely at height
(read|understand) (drawing|drawings|technical drawing|technical drawings|building plan|building plans|blueprints|construction plans)>work from technical drawings
(work with|work after|work by|follow) (plan|plans|drawing|drawings|technical drawing|technical drawings|building plan|building plans|blueprints)>work from technical drawings
(build|do|make) (everything|all|things|house|houses) (like|after|by|to) (plan|plans|drawing|drawings|the drawing|the plan)>build to technical drawings
(help|support|assist) (bricklayer|bricklayers|electrician|electricians|plumber|plumbers|carpenter|carpenters|painter|painters|mechanic|mechanics|technician|technicians|craftsmen|builders|roofer|tiler) (with|on|at|by|) *>assist $2 $3 *
(help|support|assist) (bricklayer|bricklayers|electrician|electricians|plumber|plumbers|carpenter|carpenters|painter|painters|mechanic|mechanics|technician|technicians|craftsmen|builders|roofer|tiler)>assist $2
(clean|tidy|clear) (building site|construction site|site|workplace|working place)>keep the $2 clean and tidy
(wear|use) (helmet|helmets|safety shoes|safety clothes|protection|protective clothes|protective clothing|gloves|mask|safety gear)>wear protective equipment
(follow|respect|keep|know) (safety rule|safety rules|all safety rules|rules of safety|safety)>follow safety regulations
(have|be) (no|zero|never) (accident|accidents) (in|for|since|during) *>maintain a zero-accident record $4 *
(find|look for|search|search for|see) (problem|problems|error|errors|fault|faults|reason|mistake) (in|with|of|on) (car|cars|machine|machines|engine|engines|system|systems|truck|trucks|cable|cables|motor|motors|network|electric|electricity|code)>diagnose faults in $4
(look at|check|open) (car|cars|machine|machines|engine|engines|truck|trucks|bike|bikes|motor|motors|device|devices) and (find|found|see|look for) (problem|problems|error|errors|fault|faults|what is broken|what was broken|what is wrong)>inspect $2 and ^diagnose faults
(change|replace|put new) (oil|brake|brakes|tyre|tyres|tires|filter|filters|oil and filters|brakes and tyres|tyres and brakes|oil and brakes) (of|on|in|at) *>replace $2 $3 *
(give|bring|hand) (car|cars|bike|bikes|vehicle|vehicles|phone|phones|device|devices|keys) back to (customer|customers|owner|owners)>return $2 to customers
(set|set up|adjust|change|prepare) (machine|machines) for (new|next|different|other) (product|products|order|orders|part|parts|job|jobs)>set up machines for new products
(put|load|feed) (material|materials|part|parts|paper|metal) (in|into) machine>load machines with $2
(stand|work|be) (at|on|in) (line|production line|assembly line|conveyor|conveyor belt|belt|band|assembly)>work on the production line
(make|do|produce|pack|assemble|check) (part|parts|piece|pieces|product|products) (for|of) (car|cars|machines|phones|planes|trains|trucks)>$1 $2 $3 $4
(reach|make|do|get|hit) (number|numbers|target|targets|pieces|goal|goals|norm) (every day|per day|per shift|every shift|always|daily|every month|each month)>meet targets $3
(measure|check) (part|parts|piece|pieces|product|products|work|size|sizes) (with|by|using) (caliper|micrometer|gauge|measuring tool|measuring device|machine|ruler)>inspect $2 $3 a $4
(tell|call|let know|inform) (boss|supervisor|shift leader|manager|technician|mechanic|maintenance|foreman) (when|if) (machine|machines|line) (stop|stops|stopped|break|breaks|broke|is broken|was broken|make noise|makes noise|made noise|not work|did not work|didn't work|does not work)>report machine faults to the $2
(tell|call|let know|inform) (boss|supervisor|manager|reception|owner|maintenance|housekeeper) (when|if) (something|things) (was|is|were|are|be) (broken|damaged|missing|empty)>report damage and defects to the $2
(sew|make|repair|fix) (clothes|dress|dresses|trousers|jeans|suits|curtains|zips|buttons|zips and buttons) (for|of) (customer|customers|people|clients)>$1 $2 for customers
(make|do) (clothes|dress|dresses|trousers|jeans|suits|curtains|skirt|skirts) (smaller|bigger|shorter|longer|fit|tighter|wider)>alter $2
(cut|colour|color|wash|style|dye|cut and colour|wash and cut|cut and style|wash and style) (hair|hairs) (of|for|from|) (men|women|kids|customers|women and men|men and women|people|children|)>$1 hair for $4
(tell|give|show) (customer|customers|people|clients) (which|what) (hair|haircut|colour|color|style|cream|make up|makeup|product|products|clothes|size) (fit|fits|suit|suits|look good|looks good|is good|are good|is best|match|matches) (them|to them|for them|to their skin|to their face|)>advise $2 on the right $4
(water|give water to) (plant|plants|flowers|garden|trees|flowers and trees|plants and flowers)>water $2
(cut|trim|cut back) (tree|trees|hedge|hedges|bush|bushes|rose|roses|hedges and trees|trees and hedges|trees and bushes)>prune $2
(cut|mow) (grass|lawn|the grass|lawns)>mow lawns
(cut|mow) (grass|lawn|lawns) and (cut|trim|) (hedge|hedges|tree|trees|bushes)>mow lawns and ^prune $4
(take|bring|rake|sweep|collect) (leaf|leaves|old leaves|branches|leaves and branches|weeds) (away|up|together|)>clear $2
(pull|take|get) (weed|weeds) (out|)>remove weeds
(put|plant|set) (seed|seeds|flower|flowers|tree|trees|vegetables|potatoes) (in|into|in the) (ground|soil|earth|garden|field|pots|pot|garden bed)>plant $2 in the $4
(pick|collect|harvest|take|gather) (fruit|fruits|vegetables|apples|grapes|strawberries|tomatoes|potatoes|olives|flowers|asparagus|fruit and vegetables|berries) (by hand|with hand|in summer|)>harvest $2 $3
(sort|check) (fruit|vegetables|apples|eggs|tomatoes|potatoes|fruit and vegetables) (by size|by quality|after size|after quality|for quality)>grade $2 by size and quality
(clean|do|make clean) (stable|stables|barn|cage|cages|animal house|box|boxes of horses)>clean $2
(feed|give food to|give food and water to) (cow|cows|pig|pigs|chicken|chickens|horse|horses|animal|animals|dog|dogs|sheep|goats|cats|pigs and chickens|cows and pigs|dogs and cats|cats and dogs)>feed $2
(milk) (cow|cows|goats) (by hand|with machine|every morning|twice a day|)>milk $2 $3
(hold|calm|calm down) (animal|animals|dog|dogs|cat|cats|horse|horses|dogs and cats) (during|when|while|for) *>handle $2 safely $3 *
(do|make) (test|tests|experiment|experiments|measurement|measurements|analysis|analyses|lab test|lab tests) (with|of|on|for|in) *>carry out $2 $3 *
(write|put|note|type|enter) (result|results|test results|measurements|values|numbers) (in|into|on) (list|table|excel|computer|system|book|database|lab book|report)>record $2 in the $4
(help write|help to write) (paper|papers|article|articles|publication) (about|on|for) *>co-author $2 $3 *
(write|do) (papers|paper) for *>prepare documents for *
(show|present|explain) (result|results|my work|numbers|findings|project|research|my research|the results) (to|at|in|for|in front of) *>present $2 $3 *
(clean|wash|sterilise) (glassware|lab glass|test tubes)>clean and ^prepare laboratory glassware
(collect|take|get) (sample|samples|water samples|soil samples|blood samples|data) (from|in|at|of) *>collect $2 $3 *
(work|do) (exact|exactly|precise|precisely|careful|carefully|clean|very exact|very careful)>work precisely
(lead|run|manage|have|be boss of|be the boss of) (team|project|group|department|shift|kitchen|shop|crew) (of|with) *>lead a $2 of *
(plan|organise|run|do) (project|projects) from (start to end|start to finish|beginning to end|a to z|idea to end)>manage $2 from start to finish
(split|break|divide) (project|projects|work|big tasks|big task) (in|into) (small|smaller|little) (step|steps|parts|tasks|pieces)>break $2 down into manageable steps
(do|make|have) (daily|weekly|monthly) (meeting|meetings|call|calls) (with|for|about) *>hold $2 $3 $4 *
(do|make) (daily|weekly|monthly) (report|reports) (for|about|on) *>prepare $2 $3 $4 *
(tell|give|send|write) (boss|management|manager|director|client|customer|customers|clients|team) (every week|weekly|every day|daily|every month|monthly|regular|regularly) (report|reports|update|updates|what happened|how it goes|about progress|the numbers|numbers|)>report to $2 $3
(solve|fix|clear|get rid of) (problem|problems) (before|so|so that) (they|it) (get|gets|got|become|becomes|became) (big|bigger|worse|serious)>resolve problems early
(find|look for|have|think of|come up with|bring) (solution|solutions|good solution|good solutions|fast solution|quick solutions|creative solutions|new solutions) (for|to|when|if) *>find $2 $3 *
(have|make|bring|give) (idea|ideas|suggestion|suggestions|proposal|proposals) (how to|how we can|how we could|to) *>suggest ways to *
(have|make|bring|give) (idea|ideas|suggestion|suggestions|proposal|proposals) (for|about) *>suggest ideas for *
(give|set) (homework|homeworks) (to|for) (student|students|pupils|class|kids|children)>assign homework to $4
(give|set) (homework|homeworks)>assign homework
(keep|hold|bring) (cost|costs|budget|budgets|spending|expenses|stock|quality) under control>control $2
(fill|fill up) (car|cars|truck|trucks|bus|vehicle|vehicles|van|vans|machine|machines|plane|planes) with (gas|petrol|fuel|diesel)>refuel $2
(say) (yes|ok|okay) to *>approve *
(say) no to *>decline *
(plan|decide|organise) (who|what) (everybody|everyone|the team|people|each person|does|do|works|worked|work|did) (do|does|did|what|when|has to do|have to do|where) *>plan work assignments *
(plan|decide|organise) (who|what) (everybody|everyone|the team|people|each person|does|do|works|worked|work|did) (do|does|did|what|when|has to do|have to do|where)>plan work assignments
(change|move) (where|how) (product|products|things|goods|tools|everything) (stand|stands|is|are|lie|were|was) (so|so that) (people|we|workers|everybody|everyone) (walk|walks|need|needs|work|works|lose|find) (less|less time|faster|everything fast|things faster|quicker)>reorganise the layout to save time
(have|make|get) (less|fewer) (complaint|complaints|mistake|mistakes|error|errors|accident|accidents|return|returns|problems|sick days|waste|breakdowns|delays) (than before|)>reduce $3
(work|do things|do the work) (fast|faster|quick|quicker) than (others|other|before|planned|colleagues|the others)>exceed the usual pace of work
(translate|write) (letter|letters|document|documents|contract|contracts|manual|manuals) for (refugee|refugees|clients|customers|court|companies|authorities|families)>translate $2 for $3
(explain|help with|fill out|fill in|fill) (form|forms|document|documents|paper|papers|letters) (for|with|to|of) (people|refugees|clients|old people|customers|families|patients|parents)>help $4 complete $2
(collect|get|ask for) (money|donation|donations) (for|from) *>raise funds $3 *
(work|help|do work) (for free|without money|free|as volunteer|voluntary|voluntarily) (in|at|for|with) *>volunteer $3 *
(organise|plan|help organise|help to organise) (party|parties|event|events|trip|trips|festival|summer party|christmas party) for *>organise $2 for *
(take|get) (over|) (responsibility|more responsibility|new tasks|more tasks|task of boss|tasks of my boss|the job of my boss|job of manager) (when|if|after|while) *>take on additional responsibility $4 *
(become|be|get) (team leader|shift leader|supervisor|manager|head|deputy|deputy manager|assistant manager|head of team) after *>earn promotion to $2 after *
(get|be) (promoted|promotion|a promotion) (to|after) *>earn promotion $3 *
(boss|manager) (trust|trusts|trusted) me with *>hold responsibility for *
(keep|make) (secret|secrets|customer data|patient data|data|information|everything|private things) (safe|secret|private|confidential)>handle confidential information with discretion
(use|work with) (excel|word|powerpoint|outlook|excel and word|word and excel|ms office|office programs) (every day|daily|for reports|for lists|for everything|)>use $2 $3
(work|do) with (many|different|various|all kind of|all kinds of) (people|cultures|nationalities|countries|people from different countries|people from many countries|international people)>work with people from diverse backgrounds
(work|talk|speak) (with|to) (people|customers|colleagues|clients|developers|partners|suppliers) (in|from) (other countries|different countries|many countries|abroad|all over world|all over the world)>work with $3 from $5
(set|put) (table|tables) and (serve|served|bring) (food|drinks|guests)>set tables and ^serve $4
(give|bring) (bill|bills|check) to (guest|guests|table|customer|customers) and (take|took|get) (money|payment|cash)>present bills and ^process payments
(tell|give) (guest|guests|customer|customers) (what is good|what was good|tips about food|tips for wine|recommendations|tips)>recommend dishes to $2
(know|learn|remember) (names of guests|names of regular guests|names of customers|the names of the guests)>greet regular guests by name
(know|learn|remember) (what regular guests like|what guests like)>remember regular guests' preferences
(ask|find out) (guest|guests|customers) (about|if they have) (allergy|allergies|special wishes|wishes)>record guests' allergies and special requests
(look|see|make sure) (that|) (food|meal|meals) for (allergy|allergic) (kids|children|people|guests) (is|was|be) (separate|separated|different|extra)>prepare allergen-free meals separately
(put|set|store) (food|leftovers|vegetables|meat|milk|goods) in (fridge|freezer|cold room|cooling room)>store $2 in the $3
(clean|look after|take care of) (pool|swimming pool|garden|park|playground|sports hall|gym) (every day|daily|in morning|every morning|)>maintain the $2 $3
(check|control) (membership card|membership cards|member cards|ticket|tickets|entry tickets|id cards|passes) (at entrance|at the entrance|at door|)>check $2 $3
(explain|tell) (price|prices|offer|offers|membership|contracts|rules) (to|for) *>explain $2 to *
(show|explain) (exercise|exercises|machine|machines|training) to (member|members|people|customers|clients|beginners)>instruct $3 in the use of $2
(write down|note|check|record) who (was|is|were|are) (in class|there|present|absent|missing|at school|at work)>keep attendance records
(look at|check|go through) what (happened|happens)>review incidents
(count|check|write down) (people|visitors|guests|passengers|students|kids|children) (who|that) (come|comes|came|are there|were there|enter|entered)>keep attendance records
(find|get|look for) (sponsor|sponsors|donors|supporters|partners) (for|) *>acquire $2 $3 *
(call|write to|contact|ask) (company|companies|firms|shops|businesses) (to|for|and|if) (sell|get|offer|find|ask|they want|they need) *>approach companies to $4 *
(go|travel) to (fair|fairs|trade fair|trade fairs|exhibition|exhibitions|messe) (to find|and find|to get|and meet|to meet|and show|to show|to present) *>represent the company at trade fairs
(present|show|represent) (company|our company|firm|product|products|our products) (at|on|in) (fair|fairs|trade fair|trade fairs|exhibition|exhibitions|market|schools|events|event)>present the $2 at $4
(book|order|organise|get) (truck|trucks|transport|transports|container|containers|ship|courier|shipping|flights|hotel|hotels|taxi|taxis|catering|room and catering|rooms and catering)>arrange $2
(track|follow|look for|find|check where) (parcel|parcels|package|packages|shipment|shipments|container|containers|delivery|deliveries) (is|are|was|were|for customers|online|)>track $2
(tell|call|let know|inform) (customer|customers|client|clients|people|guests) (when|if|that|about) (delivery|package|parcel|order|ship|truck|goods|train|flight|technician) (is|was|will be|be|comes|came|arrive|arrives|arrived) (late|later|delayed|there|ready|coming|here)>keep $2 informed about delivery times
(fill|fill out|fill in|write|prepare|make|do) (custom paper|customs paper|customs papers|customs document|customs documents|custom documents|customs declaration|customs forms|export papers|import papers|papers for customs)>prepare customs documents
`;
if (typeof module !== 'undefined') module.exports = PHRASES
