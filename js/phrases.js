// Fixed phrases: what people say > what belongs on a resume. Written by hand, no AI.
// >! = also when the line starts with a good verb. (a|b) = one of these, (a|b|) = may be missing, * = any words, kept as they are. Verbs in the basic form; ^ marks a second verb.
const PHRASES = `
(assist|help|support|be involved) (in|with|) development of *>!help develop *
(assist|help|support|be involved) (in|with|) design of *>!help design *
(assist|help|support|be involved) (in|with|) planning of *>!help plan *
(assist|help|support|be involved) (in|with|) testing of *>!help test *
(assist|help|support|be involved) (in|with|) preparation of *>!help prepare *
(assist|help|support|be involved) (in|with|) organisation of *>!help organise *
(assist|help|support|be involved) (in|with|) organization of *>!help organise *
(assist|help|support|be involved) (in|with|) installation of *>!help install *
(assist|help|support|be involved) (in|with|) maintenance of *>!help maintain *
(assist|help|support|be involved) (in|with|) production of *>!help produce *
(assist|help|support|be involved) (in|with|) implementation of *>!help introduce *
(assist|help|support|be involved) (in|with|) introduction of *>!help introduce *
(assist|help|support|be involved) (in|with|) creation of *>!help create *
(assist|help|support|be involved) (in|with|) recruitment of *>!help recruit *
(assist|help|support|be involved) (in|with|) training of *>!help train *
(handle|manage|do|operate|work|work on|work at|be responsible for|be in charge of|take care of) (cash register|register|cash desk)>!operate the cash register
(handle|manage|do|work|work on|work at|be responsible for|be in charge of|take care of) till>!operate the till
(check|checking) (people|customers|shoppers) out>!serve customers at the checkout
(be responsible for|be in charge of|do) (checking|check) (people|customers|shoppers) out>!serve customers at the checkout
(work|do|man) front desk>!staff the front desk
(work|do|man) (reception|reception desk)>!staff the reception desk
improve efficiency (in|of) * process>!improve the * process
(file) (document|documents|paperwork|record|records|report|reports|invoice|invoices|correspondence|paper|papers)>!file $2
(run|do|have) lawn service>!run a lawn care service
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
(change|decorate|dress|redo) (shop window|shop windows|window display|window displays)>redesign $2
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
(tell|report|inform) (police|boss|manager|supervisor|office|foreman|doctor|nurse|teacher|engineer|captain) about *>report * to the $2
talk in court (about|on) *>testify in court about *
(speak|say|be|give evidence) in court (about|on) *>testify in court about *
(look|search|check) in (bag|bags|luggage|suitcase|suitcases|car|cars|truck|trucks|container|containers) (for|after) *>search $2 for *
search (bag|bags|luggage|suitcase|suitcases|car|cars|truck|trucks|container|containers|building|buildings|room|rooms) for *>search $1 for *
(fill|fill in|fill out|do|write|complete) (tax form|tax forms|tax paper|tax papers|tax return|tax returns|taxes) for *>prepare tax returns for *
(fill|fill in|fill out|do) (tax form|tax forms|tax paper|tax papers|tax return|tax returns|taxes)>prepare tax returns
(tell|explain to|show) (people|customer|customers|client|clients|patient|patients|parents|students|visitors|families|applicants|families) (which|what) (paper|papers|document|documents|form|forms) they (need|need to bring|must bring|have to bring) (for|to get) *>advise $2 on the documents needed for *
(tell|explain to|show) (people|customer|customers|client|clients|patient|patients|parents|students|visitors|families|applicants) (which|what) (paper|papers|document|documents|form|forms) they (need|need to bring|must bring|have to bring)>advise $2 on the documents they need
(tell|say to) (customer|customers|client|clients|people|patient|patients) how much (it|this|repair|repairs|it all) (will cost|cost|costs|would cost)>inform $2 about the expected costs
(tell|say to|inform) (customer|customers|client|clients|people) (when|if) (it|something|product|products|item|items|goods) (is|are|was|were) (not there|out|gone|sold out|not in stock|out of stock)>inform $2 about items out of stock
(tell|call|inform) (people|applicant|applicants|candidate|candidates|workers) (that we have|we have|about) (job|a job|work|open job|open jobs|free job|free jobs) (for them|)>notify applicants of job openings
(give|hand|make|create|set up) new (worker|workers|employee|employees|colleague|colleagues|staff|user|users) (password|passwords|account|accounts|login|logins|access)>set up user accounts for new employees
(put|bring|install|make|lay) internet (in|into|to|for) *>install internet connections in *
(make|get|keep) (metal|surface|surfaces|floor|floors|steel|wood|parts|car|cars|glass|silver|shoes) (shiny|smooth|shine|bright)>polish $2
(make|do|decorate|dress) (nice|beautiful|pretty|new|good|) (window|windows|shop window|shop windows|display|displays) (so that|so|to get|to make|to bring) *>design window displays that attract customers
(change|swap) (clothes|clothing|outfits|dresses) (on|of) (doll|dolls|mannequin|mannequins|figures|dummies)>dress mannequins with new outfits
(say no to|refuse|not accept|not let through|stop) (car|cars|truck|trucks|vehicle|vehicles) (that|which|who) (are|were|is|was) not (safe|ok|good|okay)>reject unsafe vehicles
(say no to|not accept) *>reject *
(put|put back) (engine|motor|gearbox|parts|part|wheel|wheels|machine|pump) (back|back in|together) after (repair|repairs|fixing|fixing it|repairing)>reinstall the $2 after repairs
(count|count out|find out) (right|correct|exact|) (dose|doses|dosage|amount|amounts|price|prices|cost|costs|tax|taxes|wages|salary|salaries) (for|of|) *>calculate the $3 for *
(count|calculate|find out|check|see) how much (production|material|materials|project|projects|repair|repairs|transport|energy|food|product|products|order|building) (cost|costs|would cost|will cost)>calculate $2 costs
(give|write|put) (mark|marks|grade|grades|note|notes) (for|to|on) (essay|essays|exam|exams|test|tests|paper|papers|homework|student work)>mark $4
(have|do|hold|offer) office (hour|hours) (to help|for|to talk to|to advise|with) (student|students|pupils|people|clients)>hold office hours for $4
(help|assist) (when|if|with) (cow|cows|sheep|animals|horses|pigs|goats|mares) (have|had|get|got|having|with) (baby|babies|calf|calves|lambs|young ones|young)>assist with animal births
(make|fix|give|find|put) (date|dates|appointment|appointments|time|times) for *>schedule *
(ask|ask for|check|take|collect) (patient|patients) (for|about) (insurance card|insurance cards|insurance|insurance number|insurance papers)>collect insurance details from patients
climb on (pole|poles|roof|roofs|ladder|ladders|tower|towers|tree|trees|mast|masts) to *>climb $1 to *
(say|see|notice|find|look) (early|fast|quickly|quick|soon) (when|if) (patient|patients|resident|residents|child|children|machine|machines) (do not|don't|does not|doesn't|did not) *>identify problems of $4 early
(stop|hold) (car|cars|traffic) (when|so|so that|if|for) (child|children|kid|kids|people|pupils|students|old people) (cross|go over|cross the street|cross the road|can cross|walk|go|go to school|want to cross) (street|road|safely|)>stop traffic to let $4 cross safely
(put|post|place|publish|upload|write) (job ad|job ads|job advert|job adverts|jobs|job offers|vacancies|job posts) (on|in|into) (internet|website|web|online|facebook|linkedin|job sites|job portal|job portals)>post job adverts online
(put|post|place|publish|upload) * (in|into|on|to) (internet|the internet|web)>publish * online
(keep|hold|file|store|sort|manage) (paper|papers|document|documents|file|files|data) (of|from|for|about) (worker|workers|employee|employees|staff|colleagues)>maintain employee records
(make|let) old (floor|floors|furniture|chair|chairs|table|tables|door|doors|car|cars|house|houses|building|buildings|bike|bikes|wood) (look new|look like new|new again|like new|new|look good again|nice again|beautiful again)>restore old $2
(run|come|go|react|help) (when|if) (there is|it is|there was|there were|we have|we had) (emergency|an emergency|emergencies)>respond to emergencies
(write|put|type|enter|record) (order|orders|data|information|numbers|requests|addresses) from (phone|telephone|calls|phone calls|paper|papers|forms|form|emails) (in|into) (system|computer|database|the computer|the system|excel)>enter $2 into the system
(change|update|correct|adjust) (stock|stock number|stock numbers|inventory|numbers of stock) (number|numbers|list|) after (sale|sales|orders|delivery|deliveries|every sale)>update stock records after $4
(change|swap|replace) * (when|if) (it|they) (is|was|were|are) (not sharp|not sharp anymore|dull|blunt|worn|worn out|old|broken|empty|dirty|full|bad|damaged|not good|finished)>replace * regularly
(check|test|try) (again|once more|a second time) after (they|developers|we|colleagues|team) (fix|fixed|repair|repaired|change|changed) (it|bug|bugs|error|errors|the bug|problem)>retest after every fix
(write|write down|note|document|record) what (i|we) (repair|repaired|fix|fixed|did|do|change|changed|have done|have repaired)>document all completed work
(write|write down|note|document|explain|describe) how (program|software|system|machine|code|app|process|tool|tools|website) (work|works|worked)>document how the $2 works
(help|get|bring) (couple|couples|family|families|teams|people|partners) (to talk|talk|talking|to speak) (again|to each other|with each other|together|to each other again)>help $2 improve their communication
(find|find out|look|see|check) why (phone line|line|internet|machine|computer|car|engine|system|pump|printer|network|connection|lift|heating|light|program|app|website|server) (is|was|does|did|do) (dead|broken|not work|not working|slow|down|not start|not starting|off|stopped|defective)>trace the cause of faults in the $2
(tell|show|teach|explain to) (crew|team|worker|workers|helper|helpers|colleagues|staff) how to load *>instruct the $2 in loading *
make (people|clients|members|customers|patients|players) (fit|fitter|strong|stronger|healthy|healthier)>help $1 get $2
(call|tell|inform|phone) parents (when|if) (kid|kids|child|children|pupil|pupils|student|students) (is|are|was|were|feel|feels) (sick|ill|hurt|injured|absent|missing|late|not there)>inform parents about sick or absent children
(clean|disinfect|wash) (room|rooms) of (sick people|patients|sick patients) with (special liquid|special cleaner|chemicals|strong cleaner|disinfectant)>disinfect patient rooms
(take out|throw away|bring away|remove|collect) (dangerous|toxic|chemical|medical|bad) (trash|waste|garbage|rubbish|things|stuff)>dispose of hazardous waste
(put|leave|give) (parcel|parcels|package|packages) (at|with|to|by) (neighbour|neighbours|neighbor|neighbors) (when|if) nobody (is|was) (home|at home|there)>leave parcels with neighbours when customers are out
(tell|say to) (people|customer|customers|client|clients) (if|whether) (it is worth|repair is worth|it makes sense) (to repair|repairing|to fix|fixing)>advise $2 on whether a repair pays off
(take|make) (photo|photos|picture|pictures) of (product|products|goods|items)>photograph products
(see|find|notice|check for|look for) (fake|false) money (and tell the police|and told the police|and call the police|)>detect counterfeit money and ^report it to the police
(give|take) (money|cash) (to|from) (customer|customers) and (take|give) (money|cash)>process cash deposits and withdrawals
(change|exchange) (foreign money|foreign currency|money)>exchange foreign currency
(tell|show) (them|team|staff|agents|workers|colleagues) what to do better>coach the team on how to improve
(remove|take out|clean|get out) (spot|spots|stain|stains|dirt) (from|out of) (clothes|carpet|carpets|shirts|fabric|dresses|suits)>remove stains from $4
(help|assist) (people|users|workers|employees|colleagues|customers) (who|that|when) (they|) (forget|forgot|lost|lose) (password|passwords|their password)>reset passwords for $2
take (old|broken|) (computer|computers|machine|machines|engine|engines|phones|phone) apart>dismantle $2
(throw|throw away|waste) less (food|material|paper|plastic) (away|) (than before|)>reduce $2 waste
(do|make) nails for *>give manicures to *
(pack|wrap) (glass|glasses|dishes|things|furniture|fragile things|plates) so (nothing|that nothing|it does not|they do not|they don't) (break|breaks|broke|)>pack fragile items safely
(take|bring|pull) everything down (after|at|in) *>take down the stage $2 *
(look after|take care of|keep) (weapon|weapons|gun|guns)>maintain weapons
(give|put) (plaster|plasters|bandage|bandages) (to|on) (child|children|kids|patients|people)>treat minor injuries
make * easier>simplify *
make * faster>speed up *
make * cheaper>reduce the cost of *
make * safer>improve the safety of *
make * clearer>clarify *
make * shorter>shorten *
make * bigger>expand *
meet with *>meet with *
watch (people|swimmers|children|kids|guests|visitors) in (pool|water|sea|swimming pool)>supervise swimmers in the pool
(pull|get|take|bring) (child|children|people|person|man|woman|swimmer|swimmers) out of (water|pool|sea|river|lake|car|building|fire|house)>rescue people from the $3
(get|bring|help|let|take) (people|passengers|persons|someone|guests) out (when|of|if) (lift|elevator|lifts|elevators) (is stuck|was stuck|stuck|stops|stopped|)>free passengers from stuck lifts
(make|get) old (piano|pianos|guitar|guitars|radio|radios|instrument|instruments|engine|engines) (sound|work|run|play) (good|well|nice|like new|better|) (again|)>restore old $2
(make|put|bring|take|clean) (leaves|snow|dirt|trash|rubbish|garbage|branches|dust|rubble|ice) away>clear away $2
(take|get|bring|fetch|collect) (things|thing|items|goods|products|articles) from (shelves|shelf|stock|storage|warehouse) (for|) (orders|order|customers|customer|)>pick items for customer orders
(plan|make|organise|arrange|set up) (talk|talks|interview|interviews|meeting|meetings) with (them|applicants|candidates|applicant|people who want a job)>arrange interviews with applicants
(read|look at|check|go through) (letter|letters|email|emails|papers|cvs|applications) (from|of) (people|persons) (who|that) (want|look for|wanted|looked for|need) (job|a job|work)>review job applications
(tell|share) (story|stories|jokes|fun facts|facts) (about|of) *>share stories about *
(make|build) (table|tables|chair|chairs|furniture|cupboard|cupboards|shelf|shelves|bed|beds|door|doors|stairs|kitchen|kitchens|box|boxes|fence|fences|bench|benches) (from|of|out of) *>build $2 from *
cut hair and (beard|beards) (of|for|) *>cut hair and ^trim beards for *
cut hair and (beard|beards)>cut hair and ^trim beards
(take|take away) (liquid|liquids|knife|knives|weapons|sharp things|forbidden things|prohibited items) (from|off) (passenger|passengers|visitors|people|guests)>confiscate prohibited items from $4
(ask|tell) (passenger|passengers|people|visitors) to (take off|put|empty|open|show) *>guide $2 through security checks
(find|look for|search) (where|why) water (come|comes|came|is coming|run|runs) (out|from|)>locate water leaks
put (new|old|) (toilet|toilets|sink|sinks|bath|baths|shower|showers|tap|taps|boiler|boilers|radiator|radiators|window|windows|door|doors|lamp|lamps|socket|sockets|kitchen|kitchens|heating|cables|pipes|alarm|alarms|camera|cameras) in>install $1 $2
(open|clean|clear|free) (blocked|clogged) (pipe|pipes|toilet|toilets|sink|sinks|drain|drains)>unblock $3
(write|write down|note|take) (name|names) of (visitor|visitors|guest|guests|participants|people)>register $3
(talk|bring|push|get) (price|prices) down>negotiate lower prices
(find|look for|search|search for) (cheaper|better|new|good) (company|companies|supplier|suppliers|firms|sellers|shops) (for|) *>source $2 suppliers for *
(find|look for|search|search for) (cheaper|better|new|good) (company|companies|supplier|suppliers|firms|sellers)>source $2 suppliers
(know|say|tell people) what is in (every dish|dish|dishes|food|the food|meals|every meal) (for|to|) (people|guests|customers|) (with|) (allergy|allergies|)>advise guests on ingredients and allergens
(hear|listen to|talk to|deal with) angry (customer|customers|guest|guests|people|callers) and (stay|remain|keep|be) (calm|friendly|polite|nice|patient)>deal calmly with angry $2
(call|phone|ask|contact) people (to get|for) information>contact sources for information
(check|find out|look) (if|whether) (story|stories|news|information|facts|it|article) (is|are|was) (true|right|correct)>verify the facts
(tell|say to|tell to) (child|children|kid|kids|patient|patients|people) not to be (scared|afraid|nervous|sad|worried)>reassure nervous $2
(say sorry|apologise|apologize) (to guests|to customers|to people|to clients|) (when|if|because|for) (room|food|order|delivery|table|product|train|bus|flight|car|something) (is|was|were) (not ready|late|wrong|bad|cold|broken|delayed)>deal professionally with complaints and delays
(look|look for|search|find) (the reason|reason|out|) why power (is|was|goes|went) (off|out|gone|down)>trace the cause of power failures
(look for|search|find) reason why (power|light|machine|engine|car|system|heating|internet|computer) (is|was|does|did|goes|went) (off|out|not work|not working|not start|broken|down|gone)>trace the cause of faults in the $2
(draw|mark|plan|show) where (cable|cables|pipe|pipes|wires|walls|roads|lines|sockets) (go|goes|run|runs|must go|should go|will go|are)>plan the layout of $2
(look|make sure|check|see|take care) that nobody (get|gets|is|was|goes|go) (lost|missing|left behind)>keep the group together
(look|make sure|check|see|take care) that nobody (is|stands|was|stand|walks|goes) (under|near|close to|behind|in) *>keep the area $3 * clear
(look for|find|search|search for) (place|places|room|rooms|hall|halls|hotel|hotels|flat|flats|venue|venues) (that|which) (fit|fits|match|matches) (money|budget|the budget|wishes) (of|) *>find $2 within the budget of *
(look|make sure|check|see|take care) that (we|they|shop|kitchen|office|company) (never|do not|don't) run out of *>maintain sufficient stocks of *
(look|make sure|check|see|take care) that (there is|we have|there are|we always have|there is always) (always|) enough *>maintain sufficient stocks of *
(look|check|find out|see) why (number|numbers|figures|accounts|stock|sums|totals) (is|are|was|were|do|does) not (same|the same|right|correct|match|equal)>investigate differences in $2
(show|teach|explain) (them|people|clients|members|workers|new workers) how to lift (right|correctly|safely|properly|)>teach correct lifting techniques
(ask) (them|clients|patients|members|customers) how they (feel|felt|are) (after|before|during) *>monitor clients' well-being $4 *
(make|write|prepare) (plan|plans) for (people|clients|members|customers) (who|that) (want|wanted|need|have) to lose weight>create weight-loss plans for clients
(put|bring) (book|books|files|tools|things|goods) back (in|on|into|to) (shelf|shelves|place|their place|right place)>reshelve $2
(put|stick) tape (around|on|over) (window|windows|door|doors|edges|frames)>mask $3 before painting
(tell|show|inform) (team|developers|colleagues|company) (which|what) (levels|parts|things|features|pages) (is|are|were) (too hard|too difficult|too easy|bad|not good|boring|confusing)>give the team feedback on difficulty and usability
(look at|check|read) (code|work|text|texts|drawings) of (others|other people|colleagues|the team|other developers)>review the $2 of colleagues
(speak|talk|discuss) with (client|clients|customer|customers) (about|) what (he|she|they) (need|needs|want|wants|needed|wanted)>discuss requirements with $2
(write|note|record) how (knee|back|patient|patients|wound|wounds|injury|child|children) (get|gets|got|feel|feels|heal|heals) (better|on|worse|)>document patients' recovery
(make|turn) (picture|pictures|photo|photos|image|images) (brighter|darker|better|nicer|sharper|smaller|bigger) (on computer|in photoshop|on the computer|)>edit photos
(wash|clean|bathe) (patient|patients|people|resident|residents) (who|that) (can not|cannot|can't|could not|couldn't) (get up|walk|move|wash themselves|do it alone|do it themselves|stand)>provide personal care to $2 with limited mobility
(go|drive|fly|come) on (school trip|school trips|trip|trips|excursions|excursion) with (them|children|kids|pupils|students|class|classes)>accompany pupils on school trips
(fix|repair|mend|glue) (broken|torn) (film|films|photo|photos|picture|pictures)>repair damaged $3
(tell|ask) (passenger|passengers) to (sit|sit down|be quiet|stay seated|wear seat belts|put on seatbelt|fasten seat belt)>ensure that passengers follow the safety rules
(give|put) (medicine|medicines|medication|drugs|fluid|fluids) (by|with|through) (drip|iv|infusion|infusions)>administer intravenous medication
(change|correct|redo) (drawing|drawings|plan|plans|design|designs|sketch|sketches) after (engineer|architect|customer|client|boss|manager|designer) (say|said|told me|told|ask|asked|want|wanted|wished) (so|it|)>revise $2 to the $3's instructions
(change|redo|correct) (text|texts|report|reports|letter|letters|drawing|drawings|plan|plans) when (customer|customers|client|clients|boss|manager|engineer) (want|wants|wanted|say|says|said|ask|asks|asked) (it|so|)>revise $2 on request
(try|find|test|look for) new (way|ways|idea|ideas|method|methods) to (mix|make|build|cook|sell|pack|clean|produce|work|teach) *>test new methods to $4 *
(stay|be there|work) (until|till) (end|the end|everything is clean|late) to (clean|clean up|tidy|tidy up|close)>handle cleaning and closing after events
(put|hang|write|place) (sign|signs|warning sign|warning signs|cones|barriers) (on|around|in|at) (street|streets|road|roads|site|floor|corner|corners)>set up $2 on the $4
(give|share|divide) (job|jobs|task|tasks|work) (to|between|among|out to) *>assign tasks to *
(look|check|see|make sure|watch|take care) that (pupil|pupils|student|students|children|kids) (come|go|came|are|were|get) (to|in|at) (school|class|lesson|lessons) (on time|every day|)>monitor school attendance
(talk|speak|meet) (with|to) (parent|parents|family|families) (when|if) (there is|there was|there are|we have|they have|child has|pupil has|kids have) (trouble|problem|problems|a problem|issues|an issue|difficulties)>discuss problems with $3
(drive|bring|carry|take) (goods|cargo|freight|things|stuff|material|food|parts) to (other|different|many) (city|cities|town|towns|country|countries|shops|places)>transport $2 to other locations
(tell|call|inform|report to) (control|control center|control centre|control room|station|office|headquarters) (when|if) (signal|signals|light|lights|track|train|line) (is|are|was|were) (broken|wrong|not working|red|damaged|down|defective)>report $4 faults to the control centre
(check|look|make sure|see) that (cargo|load|goods|boxes|luggage|baggage|freight) (is|are|was|were) (tied|fixed|tight|safe|secured|packed) (well|good|right|correctly|properly|tight|)>check that $2 is properly secured
(plan|say|decide) when (machine|machines|trucks|vehicles|equipment|lines) (get|gets|are|is|were|will be) (repaired|fixed|serviced|checked|maintained)>schedule maintenance of $2
(sit|stay|be|spend time) with (patient|patients|people|residents|clients|children) who (are|were|feel|felt) (sad|alone|lonely|scared|afraid|dying|depressed|upset|crying)>provide emotional support to $2
(stay|sit) with (sad|lonely|scared|dying|upset) (patient|patients|people|residents|clients|children)>provide emotional support to $3
(calm|calm down|talk to|help|relax) (patient|patients|people|children|kids|passengers|guests|animals|dogs|clients) (who|that) (are|were|was|is|feel|felt|get|got) (scared|afraid|nervous|worried|stressed|in panic)>reassure anxious $2
(ask|interview|question) (people|passengers|customers|residents|visitors|commuters) how they (go|travel|get|come) to *>survey $2 about their travel to *
(compare|check) (smoke|exhaust|gas|emission|emissions) (of|from) (car|cars|truck|trucks|vehicles|vehicle|factory|factories) (with|against) *>check vehicle emissions against *
(look at|look on|watch|check) (camera|camera video|camera videos|camera footage|videos|cctv) after (theft|a theft|thefts|stealing|something happened|something was stolen|incidents)>review camera footage after incidents
(watch|catch|look for|stop|find) (people|customers|persons|thieves) (who|that) (steal|stole|are stealing|take things|try to steal)>detect and ^prevent shoplifting
(check|look|see|find out) (if|whether) (company|companies|customer|customers|client|clients|people|firm|firms) can pay (back|it back|loan|loans|the loan|it|) (loan|loans|money|)>assess the creditworthiness of $3
(check|look|see|find out) (if|whether) (people|customer|customers|client|clients) (can|may) (get|have) (insurance|their insurance|the insurance|loan|money|help|support|a loan) (back|again|)>assess applications for $6
(write|note|write down) (order|orders) (from|by|on) (phone|telephone)>take orders by phone
(look|check|find out|compare|see) which (way|kind|type|method) of (shipping|transport|packing|heating|energy|packaging) is (better|best|cheaper|cheapest|faster|cleaner|good) (for|) *>compare $3 methods by cost and impact
(tie|fasten|strap) (cargo|load|loads|goods|boxes|luggage)>secure $2
(ask|apply|write) for (money|funding|grant|grants|funds) (for|to do) *>apply for funding for *
(cut|trim) (wood|stone|stones|tile|tiles|metal|glass|material|materials|fabric|board|boards|paper) to (the|) (right|correct|same|exact) (size|length|shape) (with a|with|using|) *>cut $2 to size with $7 *
(do|repair|fix|take care of|look after) (brake|brakes|engine|engines|clutch|gearbox|gearboxes|suspension|steering|exhaust|air system|air systems|electrics|brakes and air system|brakes and tyres|brakes and tires|oil and brakes) (mostly|mainly|most of time|)>repair and ^service $2
(go|drive|have to go|be sent) out (at night|in night|on weekends|at weekends|) when * (break|breaks|broke) down *>attend night-time breakdowns
(go|drive|have to go|be sent) out (at night|in night|on weekends|at weekends|) when * (break|breaks|broke) down>attend night-time breakdowns
(write|enter|type|note|put) (in|into) (computer|system|tablet|app) (what|which) (part|parts|material|materials) (i|we|was|were) *>record used $5 in the $3
(write|enter|type|note|put) (in|into) (computer|system|tablet|app|book|list) (what|when|how much|how many|who) *>keep records in the $3
(throw|throw away|waste) (a lot|much|far|way|) less (food|bread|material|goods|) *>cut waste considerably
(throw|throw away|waste) (a lot|much|far|way|) less (food|bread|material|goods|)>cut waste considerably
(look|watch|see|make sure|take care) (that|) oven never (stand|stood|is|was|stands) empty>keep the oven running at full capacity
(look|watch|see|make sure|take care) (that|) (everybody|everyone|all|people|staff|the team) (follow|follows|followed|keep|keeps|kept|respect|respects|respected|stick to|sticks to|stuck to) *>ensure that everyone follows *
(do|make|write|place) (order|orders|ordering) for * (each|every) (week|day|month|morning)>order * $3 $4
open (account|accounts|bank account|bank accounts) and (look at|check|control|copy) (passport|passports|id|ids|id card|documents|papers)>open customer accounts and ^verify customers' identity
(tell|show|teach|explain to|help) (old|elderly|older) (customer|customers|people|client|clients|patients) (how to|to) (do|use|work with) *>show older $3 how to use *
(make|prepare|write|do) (extra|easy|easier|special|own|different) (sheet|sheets|worksheet|worksheets|exercises|tasks|homework|material|materials) for (weak|weaker|slow|slower|good|better|strong|fast) (one|ones|student|students|pupils|kids|children)>prepare tailored $3 for different learning levels
(have|do|be) (class|group) alone>teach the $2 independently
(get|have|make|put) (everything|all|all things|things|room|instruments|tools) (ready|prepared|set up|in place) (before|for) (each|every|next|the next|new) (patient|patients)>prepare the treatment room before each patient
(get|have|make|put) (everything|all|all things|things) (ready|prepared|set up|in place) (before|for|until) *>prepare everything needed $4 *
(give|hand|pass) (dentist|doctor|surgeon|vet) (tool|tools|instrument|instruments|things|the tools)>pass instruments to the $2
(give|hand|pass) (tool|tools|instrument|instruments|things) to (dentist|doctor|surgeon|vet|mechanic|electrician)>pass $2 to the $3
make it so (that|) (test|tests|checks) run (by themselves|alone|automatic|automatically) (on|with|after|for) *>automate $2 to run $5 *
make it so (that|) * (run|runs|work|works|happens|happen) (by themselves|by itself|alone|automatic|automatically) *>automate * *
make it so (that|) * (run|runs|work|works|happens|happen) (by themselves|by itself|alone|automatic|automatically)>automate *
make (test|tests|report|reports|backup|backups|process|work|things) (automatic|run by itself|run alone|run by themselves)>automate $2
(fix|repair|solve) (bug|bugs|problem|problems|error|errors) (that|which) (customer|customers|user|users|client|clients|people) (send|sent|report|reported|find|found|tell|told) (us|to us|me|)>fix $2 reported by $4
(check|look|see|control) (if|whether|that) (right|correct|all|the right) (thing|things|goods|items|products|articles|boxes|parts) (is|are|was|were|go|went|lie|lay) (on|in|into|to) (pallet|pallets|truck|trucks|box|boxes|order|orders|the pallet)>check $7 for completeness and ^correct contents
(help|helped) (count|to count|counting) (everything|all|all things|stock|goods|the stock) *>assist with stocktaking *
(help|helped) (count|to count|counting) (everything|all|all things|stock|goods|the stock)>assist with stocktaking
(do|make|have|take care of) (check in|check-in|checkin|check out|check-out|check in and check out|check-in and check-out) for *>check in *
(give|have) (tip|tips|recommendation|recommendations|advice) (where|where to|about where|on where) (eat|to eat|go|to go) *>recommend local restaurants and sights to guests
(give|have) (tip|tips|recommendation|recommendations|advice) (where|where to|about where|on where) (eat|to eat|go|to go)>recommend local restaurants and sights to guests
(tell|show) (guest|guests|visitors|tourists|people) where (to|they can|you can) (eat|go) *>recommend local restaurants and sights to $2
(tell|show) (guest|guests|visitors|tourists|people) where (to|they can|you can) (eat|go)>recommend local restaurants and sights to $2
(find|get|give|give them|give guests) another room (when|if) (something|it|room|the room|anything) *>find alternative rooms in case of problems
(find|get|give|give them|give guests) another room (when|if) (something|it|room|the room|anything)>find alternative rooms in case of problems
(put in|put|pull|lay|install) (cable|cables|wire|wires|socket|sockets|cables and sockets|sockets and cables|lights|lamps|switches|pipes|heating|kitchen|kitchens|windows|doors|window|floors) in *>install $2 in *
(build in|put in|build|put up) (charging station|charging stations|wallbox|wallboxes|charger|chargers) (for|) (car|cars|electric cars|e-cars|)>install charging stations for electric cars
(look for|search|find|trace) (the|) (fault|faults|mistake|problem|error) when (power|electricity|light|current|machine|line|heating|internet) (is|was|were|has|had|did|does) *>trace the cause of $4 failures
(look for|search|find|trace) (fault|faults|problem|problems) in (cable|cables|wiring|electrics|system|systems|machines|machine)>trace faults in $3
(read|look at|follow) (plan|plans|drawing|drawings) and (tell|show|explain to) (helper|helpers|worker|workers|team|others|colleagues|the helpers) what to do>read $2 and ^instruct the $4
(measure|test|check) (everything|all|all things|it|installation) (at end|at the end|when finished|after) and (write|make|fill in|do) (protocol|protocols|report|reports|the protocol|papers)>test the finished installation and ^write the test report
(notice|see|feel|recognise|realise) (when|if|that) (somebody|someone|patient|patients|resident|residents|people|child|children|they) (is|was|were|are|feel|feels|felt|did|do) (not|not feeling|) (well|good|okay|ok|bad|sick|worse|ill) and (call|tell|inform) (doctor|nurse|ambulance|parents|family|the doctor|the nurse)>spot changes in health early and ^alert the $8
(notice|see|feel|recognise|realise) (when|if|that) (somebody|someone|patient|patients|resident|residents|people|child|children|they) (is|was|were|are|feel|feels|felt) (bad|sick|worse|ill|unwell|not well|not good|not ok) and (call|tell|inform) (doctor|nurse|ambulance|parents|family)>spot changes in health early and ^alert the $7
(take|go with) (them|patients|residents|people|old people|children|kids|him|her) (for|on) (walk|walks|a walk)>accompany residents on walks
(sit|stay|be) (with|by) dying (people|patients|patient|residents|person) (and|) (their|) (family|families|relatives|)>support dying $3 and their families
(do|make|keep|write) (books|bookkeeping|accounts|accounting) (for|of) *>keep the books for *
(send|write) (reminder|reminders|letter|letters) to (people|customer|customers|client|clients) (who|that) (do|did|have|had) (not|not yet) (pay|paid) (yet|)>send payment reminders for overdue invoices
(find|see|spot|notice|discover) (mistake|error|difference|gap) of * (euro|euros|dollar|dollars|pounds|€) in *>uncover a * $4 error in *
(get|make|have|prepare|put) (paper|papers|documents|everything|all papers) (ready|together) for (tax guy|tax advisor|tax adviser|tax consultant|tax office|taxes|tax man|accountant)>prepare documents for the tax adviser
(take care of|look after|do|run|handle) (our|) (instagram|facebook|tiktok|linkedin|social media|youtube) and (answer|answered|reply to|replied to|write back to) (comment|comments|messages|people|questions)>manage $3 and ^respond to $5
(get|have) (flyer|flyers|poster|posters|cards|brochures|catalogue|catalogues|banners) printed>handle the printing of $2
(help|support) (at|on|in) * (trade fair|trade fairs|fair|fairs|event|events|exhibitions)>support * $3
(come|arrive|deliver|be) always on time , only * late (delivery|deliveries) *>deliver on time, with only * late $2 *
(come|arrive|deliver|be) always on time , only * late (delivery|deliveries)>deliver on time, with only * late $2
(tie|fix|strap|fasten|tie down|lash) (down|) (load|loads|cargo|goods)>secure loads to regulations
(do|make|fill|fill in|fill out|write|prepare) (customs|custom) (paper|papers|document|documents|stuff|forms)>prepare customs documents
(keep) (truck|car|van|bus|vehicle|vehicles) clean and (check|control|look at) (oil|tyres|tires|oil and tyres|oil and tires|water|lights|everything|oil water and tyres) *>keep the $2 clean and ^check $4 *
(keep) (truck|car|van|bus|vehicle|vehicles) clean and (check|control|look at) (oil|tyres|tires|oil and tyres|oil and tires|water|lights|everything|oil water and tyres)>keep the $2 clean and ^check $4
(be responsible for|be in charge of|do|run|have) (meat|fish|cold|hot|salad|sauce|dessert|pasta|grill|pizza|warm|vegetable) (station|section|kitchen|counter|corner|post)>run the $2 $3
(get|find|look for|change to|switch to) (cheaper|better|new) (supplier|suppliers|provider|providers) and (save|saved|saving|spare|spared) *>save * by switching to $2 $3
(watch|look|see|check|take care|make sure) (that|) (everybody|everyone|all|people|staff) (follow|follows|respect|respects|keep|keeps|know|knows) (the|) (hygiene|safety|fire|house|traffic) (rule|rules)>ensure that everyone follows $6 rules
(solve|fix) most (problem|problems|cases|calls|questions) (right away|directly|alone|on first call|on the first call|myself|immediately|at once) *>solve most $2 on the first contact
(solve|fix) most (problem|problems|cases|calls|questions) (right away|directly|alone|on first call|on the first call|myself|immediately|at once)>solve most $2 on the first contact
(stay|be|keep|remain) (friendly|calm|polite|patient|nice|cool) (with|to|when) (angry|rude|difficult|upset|loud|unhappy|drunk) (people|customer|customers|guests|callers|clients|patients)>stay $2 with $4 $5
(write|make|take) (short|small|) (note|notes) (about|for|on|after) (each|every) (call|visit|patient|customer|meeting|talk|client|case)>document $5 $6
(help|) (write|make|create) (the|) (answer|answers|text|texts|template|templates) (for|to) (common|frequent|usual|normal|same) (question|questions|requests|problems)>help write standard answers to $6 $7
(lay|make|build|do) (path|paths|patio|patios|terrace|terraces|driveway|driveways) (out of|of|from|with|in) (stone|stones|wood|concrete|gravel|brick|bricks|paving stones)>lay $2 in $4
(tell|explain to|show|advise) (client|clients|customer|customers|people|owners) (which|what) (plant|plants|flower|flowers|trees|wine|wines|product|products|colour|colours|color|paint|glasses|size|shoes|skin cream|medicine|food) (like|likes|fit|fits|is|are|go|goes|suit|suits|they need|would|works|work|need|needs|grow|to) *>advise $2 on choosing the right $4
(tell|explain to|show|advise) (client|clients|customer|customers|people|owners) (which|what) (plant|plants|flower|flowers|trees|wine|wines|product|products|colour|colours|color|paint|glasses|size|shoes|skin cream|medicine|food)>advise $2 on choosing the right $4
(be|work) alone (with|for) * (patient|patients|resident|residents|children|kids|guests|people) (at|in|during|on) (night|the night|night shift|nights|weekend)>care for * $3 alone on $5 shifts
(put|put in|set|place|start) (drip|drips|iv|ivs|infusion|infusions|iv line|iv lines) and (take|took|draw|drew) blood>start infusions and ^take blood samples
(put|put in|set|place|start) (drip|drips|iv|ivs|infusion|infusions|iv line|iv lines)>start infusions
(tell|explain to|inform|say to) (family|families|parents|relatives|patients|patient) what (happens|happen|will happen|happened|comes|we do|is done) (next|now|then|to them|)>inform the $2 about the next steps
(pass on|pass|tell|give|hand over) (everything|all|all information|information|what happened) to (next|the next|night|early|late|following) (shift|team|colleague|colleagues|nurse)>hand over all information to the $3 $4
(learn|teach|show|explain) (new|young) (nurse|nurses|colleague|colleagues|people|staff|ones|employees|workers|drivers|cooks|teachers|students) (the|our|how to use|how to work with|) (computer|computer system|system|software|till|machine|machines|program|programme|cash register|process|rules)>train new $3 on the $5
(get|bring|make|convince|talk) (them|shop|shops|store|stores|customers|the shops|buyers) (to|into) (put|putting|place|show|showing) (our|) (product|products|goods|brand) (at|in|to) (front|the front|good place|better place|eye level|entrance)>win better shelf space for our products
(keep|hold) (my|the|our|) (list|lists|database) of (contact|contacts|customers|clients|addresses|names|members) (up to date|current|clean|fresh)>keep %4 records up to date
(have|carry|hold|be given) (key|keys) and (alarm code|the alarm code|code|codes|alarm)>be trusted with keys and alarm codes
(tell|let know|inform|report to) (boss|manager|supervisor|office) when * (run|runs|ran) (out|low)>report low stocks of * to the $2
(stand|step|jump|fill|cover) (in|) for (others|other people|colleagues|someone|sick colleagues) (when|if) (they|somebody|someone) (was|were|is|are|had|have) (sick|ill|away|on holiday|absent|not there)>cover for absent colleagues
(go|drive|come) to (family|families|people|clients|patients) at (home|their home|their house) *>visit $2 at home *
(go|drive|come) to (family|families|people|clients|patients) at (home|their home|their house)>visit $2 at home
(help|support|assist) (them|people|families|clients|refugees|parents|patients|old people|customers) (fill in|fill out|to fill in|to fill out|with|fill|with filling in) (form|forms|paper|papers|applications|documents) for (money|help|support) from (state|government|city|office|job center|the state)>help $2 apply for state benefits
(help|support|assist) (them|people|families|clients|refugees|parents|patients|old people) (fill in|fill out|to fill in|to fill out|with|fill|with filling in) (form|forms|paper|papers|applications|documents)>help $2 with $4
(work|) (together|) with (school|schools|police|schools and police|doctors|doctors and police|courts|hospitals|authorities|offices|youth office)>cooperate with $3
(put|bring|add) (a|) (new|) (person|people|colleague) in (the|) team>integrate new team members
(answer|pick up|take) (phone|phones|telephone) all day>handle a high volume of calls every day
(talk|speak) (a lot|every day|all day|much) (with|to) (customer|customers|client|clients|patients|guests|suppliers)>be the daily contact for $4
(know|learn) all (product|products|regular customers|regulars|names|prices|codes|dishes|streets) by heart>know all $2 by heart
(bring|carry|take) (food|meals|drinks|plates|dishes|orders) to (table|tables|guest|guests|room|rooms|customers)>serve $2 to $3
(take|write|write down|note) (order|orders) (at|from|of) (table|tables|guest|guests|customers|table side)>take guests' orders
(ask|call|email|write to) (customer|customers|client|clients|patients|guests) (if|whether) (they|everything|all) (is|are|was|were) (happy|satisfied|good|ok|okay|fine|well|alright) *>follow up on $2 satisfaction
(ask|call|email|write to) (customer|customers|client|clients|patients|guests) (if|whether) (they|everything|all) (is|are|was|were) (happy|satisfied|good|ok|okay|fine|well|alright)>follow up on $2 satisfaction
(show|give) (people|customer|customers|client|clients|buyers|tenants) (around|round|through|tour of|tours of|a tour of) (house|houses|flat|flats|apartment|apartments|building|office|factory|museum|city|property|properties)>show $2 around $4
(sit|work) (at|on) (reception|front desk|information desk|help desk|helpdesk|counter|till|checkout|switchboard)>work at the $3
(make|take|do) (photo|photos|picture|pictures|video|videos) (of|for|from) *>take $2 $3 *
(cut|edit|put together) (video|videos|film|films|clips|footage) (for|of) *>edit $2 $3 *
(make|draw|design|do) (logo|logos|flyer|flyers|poster|posters|menu|menus|business cards|banner|banners|packaging) for *>design $2 for *
(translate|interpret) for (people|patients|doctors|customers|clients|families|refugees|colleagues) (who|that) (do|did|could|can) not (speak|understand) (german|english|the language|language) *>interpret for $2 without $6 skills
(translate|interpret) for (people|patients|doctors|customers|clients|families|refugees|colleagues) (who|that) (do|did|could|can) not (speak|understand) (german|english|the language|language)>interpret for $2 without $6 skills
(translate|interpret) (letter|letters|contracts|documents|talks|meetings|calls|texts|emails) (from|into|to|for|between) *>translate $2 $3 *
(sort|sort out|put|bring) (paper|papers|files|documents|letters|mail) (in|into) (folder|folders|order|the folders|right folder|right order|cabinet)>file $2
(find|look for|search) (the|) (reason|cause) (why|for|of) * (and|to) (fix|fixed|solve|solved|repair) (it|them)>find and ^fix the cause of *
(make|write|do|prepare) (offer|offers|quote|quotes|estimate|estimates) (for|to) *>prepare $2 for *
(check|control|look at|look over|go through) (contract|contracts|agreement|agreements) (before|for|if|that) *>review $2 $3 *
(keep|hold|make) (everybody|everyone|team|all|people|clients|customers|parents|boss) (informed|up to date|updated|posted) *>keep $2 informed *
(keep|hold|make) (everybody|everyone|team|all|people|clients|customers|parents|boss) (informed|up to date|updated|posted)>keep $2 informed
(split|divide|give out|hand out|share|share out) (work|tasks|jobs) (between|to|among|in|amongst) (team|people|colleagues|crew|staff|the team|everyone|helpers)>assign $2 to the $4
(decide|choose|pick) (who|which people) (get|gets|got|we|to) (job|hired|hire|the job|take|invite)>select new employees
(show|prove) (that|) i can (work|do|lead|manage|handle) *>demonstrate the ability to $4 *
(show|prove) (that|) i can (work|do|lead|manage|handle)>demonstrate the ability to $4
(get|have|receive) (good|great|very good|best|positive|excellent) (feedback|review|reviews|rating|ratings|marks|grades) (from|by|of) *>earn $2 $3 from *
(have|get) (no|zero|not one|not a single) (complaint|complaints|accident|accidents|mistake|mistakes|error|errors) (in|for|during|since) *>record no $3 $4 *
(do|finish|manage|make) (it|project|work|job|the project|everything) (in|within) (half the time|less time|time) *>complete $2 $3 $4 *
(do|finish|manage|make) (it|project|work|job|the project|everything) (in|within) (half the time|less time|time)>complete $2 $3 $4
(work|do) (overtime|extra hours|double shifts) (when|if) (it|there|we|somebody|someone) *>work $2 at busy times
(work|do) (overtime|extra hours|double shifts) (when|if) (it|there|we|somebody|someone)>work $2 at busy times
(be|become|get) (contact|contact person|person to ask|person) for *>be the main contact for *
(put|write|make|do) (everything|all|all things|it) (in|into|on) (excel|a table|table|list|spreadsheet)>record all data in $4
(set|set up|put up|prepare) (table|tables|room|rooms|chairs|hall|buffet) for (wedding|weddings|event|events|party|parties|meeting|meetings|conference|conferences|breakfast|lunch|dinner)>set up $2 for $3
(water|feed) (plants|flowers|animals|horses|cows|garden|pigs|chickens|dogs) (every|each|twice a|once a|in the) *>$1 $2 $3 *
(pick up|collect|get|bring) (kid|kids|child|children) from (school|kindergarten|nursery|home)>collect $2 from $3
(help|support) (kid|kids|child|children|people) (to|) (eat|dress|get dressed|sleep|wash|walk|read|write|calm down)>help $2 to $4
(change|do) (nappies|nappy|diapers|diaper)>change nappies
(read|tell) (story|stories|book|books) to (kid|kids|child|children|residents|old people)>read $2 to $3
(sew|stitch|close) (wound|wounds|cut|cuts)>stitch wounds
(weigh|measure) (baby|babies|patient|patients|child|children|animals|ingredients|goods|parcels)>$1 $2
(shave|cut|trim) (beard|beards|men|hair) (and|) *>$1 $2 $3 *
(put|spread|bring) (salt|sand|gravel) on (street|streets|road|roads|path|paths|ice|the paths)>spread $2 on $3
(shovel|clear|remove|push) (snow|ice|leaves) (from|on|in|off) *>clear $2 from *
(drive|operate|use|work with|run) (excavator|digger|crane|bulldozer|roller|wheel loader|loader|tractor|forklift|harvester|big machines|heavy machines) (every day|all day|daily|on site|on building sites|to *|for *)>operate a $2 $3
(paint|varnish|lacquer|spray) (wall|walls|car|cars|door|doors|windows|fence|furniture|ship|ships|parts) (in|with|for|of) *>paint $2 $3 *
(take off|take down|remove|pull off|scrape off) (old|) (wallpaper|paint|plaster|tiles|carpet|floor|rust) (and|) *>remove old $3 $4 *
(connect|hook up|plug in|join) (washing machine|washing machines|dishwasher|dishwashers|stove|stoves|sink|sinks|kitchen|toilets|pipes|printers|printer|phones|monitors)>connect $2
(hang|hang up|put up|mount) (lamp|lamps|shelf|shelves|picture|pictures|cabinet|cabinets|curtains|curtain|sign|signs|tv|tvs|blinds|posters)>mount $2
(bring|get|take) (thing|things|goods|material|materials|tools|parts) (from|to|out of) (warehouse|storage|stock|basement|site|workshop|line|production)>transport $2 $3 the $4
(change|switch|swap) (tool|tools|roll|rolls|blade|blades|mould|moulds|mold|molds|filter|filters|battery|batteries|bulbs|oil|tyres|tires)>change $2
(start|open|set up) (own|my own) (business|company|shop|firm|studio|practice|channel|blog)>found own $3
(run|lead|have) (own|my own) (business|company|shop|firm|studio|practice) (for|with|since) *>run own $3 $4 *
(study|learn) (beside|besides|next to|while|during|parallel to) (work|job|working|my job)>complete studies alongside work
(do|make|write) (exam|exams|test|tests) (for|with) (student|students|pupils|class|classes|kids)>set and ^mark exams
(correct|mark|grade|check) (exam|exams|test|tests|homework|essay|essays|papers) (of|from|for|) *>mark $2 $3 *
(give|hold|do|teach) (lesson|lessons|class|classes|course|courses) (in|on|for|about) *>teach $2 $3 *
(give|hold|do|make) (speech|speeches|talk|talks|lecture|lectures|presentation|presentations) (in|on|for|about|at|in front of) *>give $2 $3 *
(write|do|make) (report|reports) (for|about|on) (court|police|insurance|boss|management|manager|office|authorities)>write reports for the $4
(talk|speak|discuss|negotiate) with (landlord|landlords|bank|banks|insurance|insurances|authorities|office|offices|lawyer|lawyers) (for|about|to|so) *>negotiate with $2 on behalf of clients
(find|get|organise) (flat|flats|apartment|apartments|home|homes|place|places|job|jobs|work|training place) for *>find $2 for *
(help|get|bring) (people|unemployed|young people|refugees|clients|them) (find|to find|into|back into|back to|get) (work|job|jobs|a job|training|a flat|flats)>help $2 find $4
(watch|look at|control|monitor) (screen|screens|monitor|monitors|camera|cameras) (all night|all day|and|at night|) *>watch the $2 $3 *
(check|control|scan) (ticket|tickets|id|ids|passport|passports|bag|bags|badges) (at|of|from) *>check $2 $3 *
(show|bring|lead) (guest|guests|visitors|people|patients) to (their|the|) (seat|seats|table|tables|room|rooms)>show $2 to their $4
(write|send|answer) (hundred|hundreds|many|a lot of|lots of|dozens|dozens of) (of|) (email|emails|letters|mails|messages) *>handle a high volume of $4 *
(write|send|answer) (hundred|hundreds|many|a lot of|lots of|dozens|dozens of) (of|) (email|emails|letters|mails|messages)>handle a high volume of $4
(plan|book|organise|do) (trip|trips|travel|travels|flights|hotels|flights and hotels|business trips) for (boss|manager|managers|team|colleagues|staff|clients|the boss)>arrange business travel for the $3
(buy|order|get) (gift|gifts|flowers|food|lunch|snacks|drinks|material|office stuff|supplies) for (office|team|meeting|meetings|staff|guests|the office)>purchase $2 for the $3
(set up|prepare|give|get) (desk|desks|laptop|laptops|computer|computers|phone|workplace) (for|to) new (people|colleagues|staff|employees|starters)>set up $2 for new $4
(scan|copy|print) (and|) (scan|copy|print|save|file|sort|) (document|documents|paper|papers|invoices|files|letters)>scan and ^file $4
(clean up|tidy|sort out|delete) (old|double|duplicate|wrong|) (data|contacts|files|entries|records|database|addresses)>clean up $2 $3
(put|bring|move) (old|all|) (data|files|customers|website|emails) (from|to|into|in) (old|new|the new|the old|other) (system|server|software|program|website|database|cloud)>migrate $3 to the new $6
(find|spot|see|catch) (bug|bugs) (before|that|which|in) *>find $2 $3 *
(talk|speak) with (user|users) (to|about) (find out|understand|know|learn|see|what) *>interview $2 to understand their needs
(try|test) (new|different|two|other|many) (version|versions|ideas|designs|ads|headlines|texts|prices|recipes|materials) (and|to) *>test $2 $3 $4 *
have * (project|projects|client|clients|customers|patients|tasks|building sites|sites|cases|orders) at (same time|once|one time)>manage * $1 at the same time
have * (helper|helpers|assistant|assistants|trainee|trainees|worker|workers|people|apprentices) (with me|under me|working for me|in my team)>supervise * $1
(do|have|hold|make|run|lead) (music|sport|sports|reading|craft|crafts|art|theatre|dance|self-help|therapy|language|parent|parents|youth|swimming|cooking|study) (group|groups|club|circle|class) *>lead a $2 $3 *
(do|have|hold|make|run|lead) (music|sport|sports|reading|craft|crafts|art|theatre|dance|self-help|therapy|language|parent|parents|youth|swimming|cooking|study) (group|groups|club|circle|class)>lead a $2 $3
(let) only * (inside|in|through|into building|into club)>grant access only to *
only let * (inside|in|through|into building|into club)>grant access only to *
(find out|check|look|see|discover) why (car|cars|machine|machines|computer|computers|engine|engines|device|devices|heating|lift|lifts) (do not|does not|did not|don't|doesn't|didn't|would not|could not|won't) (start|work|run|go|heat|print|move|turn on)>diagnose faults in $2
(put|stick) (tape|foil|tape and foil|foil and tape|covers|plastic|sheets) (everywhere|on floor|on furniture|over furniture|) (so|so that|that) *>cover floors and furniture to protect them from dirt
(mask|cover) * so nothing (get|gets|got) dirty>cover * to protect against dirt
(get|have) (all|every|most) (job|jobs|order|orders|work|repairs|projects) done (by|before|on|in|within) (date|day|time|deadline) (we|i|that we|that was|we had) (promise|promised|agreed|said)>complete $2 $3 by the agreed date
(put|bring|move) (old|paper|all|) (files|file|documents|paper files|papers|records|letters|folders) (in|into|on) (computer|system|digital form|pc|server|cloud|archive)>digitise $2 $3
(put|bring|move) (old|paper|all) (old|paper) (files|file|documents|papers|records|letters|folders) (in|into|on) (computer|system|digital form|pc|server|cloud) , about *>digitise about * old $4
(tell|inform|let know|update|write to) (customer|client|boss|customers|clients|management|manager) (every|each|once a|twice a) (day|week|month|monday|tuesday|wednesday|thursday|friday) (how far|where|what) (we|the project|it|things) *>report progress to the $2 $3 $4
(tell|inform|let know|update|write to) (customer|client|boss|customers|clients|management|manager) (every|each|once a|twice a) (day|week|month|monday|tuesday|wednesday|thursday|friday) (how far|where|what) (we|the project|it|things)>report progress to the $2 $3 $4
(set up|decorate|prepare) (for|) (wedding|weddings|party|parties|event|events|conference|conferences|banquets|banquet) *>set up $3 *
(set up|decorate|prepare) (for|) (wedding|weddings|party|parties|event|events|conference|conferences|banquets|banquet)>set up $3
(help|help to|help with) (set up|setting up) (for|) (wedding|weddings|party|parties|event|events|conference|conferences|banquets|banquet)>help set up $4
(watch|monitor) * (camera|cameras|screen|screens|monitors) (at night|all night|during night|all day|and *|)>monitor * $2 $3
(watch|look|check|see|compare) what other (shop|shops|store|stores|companies|firms|hotels|restaurants|competitors) (charge|charges|sell|sells|do|offer|take|cost)>monitor competitors' prices and offers
(put) (new|) (product|products|article|articles|item|items|goods) online (with|and) *>publish new product pages with *
(answer|reply to|help|deal with|talk to) (customer|customers|people|clients) who (want|wanted|ask for|asked for) (money back|their money back|refund|a refund|refunds|to return|to give back) *>handle refund requests and returns
(answer|reply to|help|deal with|talk to) (customer|customers|people|clients) who (want|wanted|ask for|asked for) (money back|their money back|refund|a refund|refunds|to return|to give back)>handle refund requests and returns
(give|show) (tip|tips|advice) (how to|on how to|for|about how to|to) care for (hair|skin|nails|plants|clothes|shoes|wood|teeth|animals|pets|cars|garden)>advise customers on $4 care
(give|show) (tip|tips|advice) (how to|on how to|about how to) *>advise customers on how to *
(help|assist|be there|support) when (calf|calves|foal|foals|lamb|lambs|babies|children|puppies|animals) (are|were|is|was) born>assist with the birth of $2
(give) (sick|ill|) (animal|animals|horses|cows|dogs|cats|pigs|calves) (their|) (medicine|medication|pills|injections|shots|vaccines)>administer medication to $2 $3
(give) (sick|ill|old|) (patient|patients|resident|residents|children|people) (their|) (medicine|medication|pills|injections|tablets)>administer medication to $2 $3
(call|phone|ring|write|contact|message) (people|candidate|candidates|applicants) (who|that) (could|can|might|may|would) (fit|be good|be right|match|work) *>contact suitable candidates directly
(call|phone|ring|write|contact|message) (people|candidate|candidates|applicants) (who|that) (could|can|might|may|would) (fit|be good|be right|match|work)>contact suitable candidates directly
(write|make|create) (job ads|job ad|job adverts|ads for jobs|job offers) and (put|post|publish|placed|posted) them (on|in|to) *>write job ads and ^publish them on *
(write|make|create) (instruction|instructions|guide|guides|manual|manuals|faq|articles|help pages) so (that|) (people|users|customers|colleagues|everyone|they|staff) can (fix|solve|do|help|repair) * (themselves|alone|on their own)>write self-help $2 for $4
(go|run|drive) (to|into) (server room|machine|line|site|office|data center|data centre) when (something|it|system|machine|line|anything) (is|was|goes|went|broke|breaks|had|has) (down|broken|wrong|out|problem|a problem|problems|) *>fix system failures on site
(go|run|drive) (to|into) (server room|machine|line|site|office|data center|data centre) when (something|it|system|machine|line|anything) (is|was|goes|went|broke|breaks|had|has) (down|broken|wrong|out|problem|a problem|problems|)>fix system failures on site
(tell|say to|inform|report to) (next|night|early|late|following) (shift|team|colleagues) what (is|was|went|goes|has been) *>brief the $2 $3 on open problems
(call|phone|ask|speak to|talk to) (people|witnesses|police|experts|politicians|companies) to (find out|know|learn|hear|ask|check) (what|how|why|if) *>interview sources by phone
(check|look|see|make sure|find out) (if|whether|that) (facts|fact|information|everything|it|story|stories|numbers|quotes) (is|are|was|were) (true|right|correct|real)>verify facts and sources
(take|make|shoot) (own|my own) (photo|photos|picture|pictures|videos|video)>take own $3 for articles
(show|teach|explain) how to do (exercise|exercises|moves|movements|training) (right|correct|correctly|properly|safely|good|well)>demonstrate the correct technique for exercises
(get|bring|make|convince) * (people|customers|members|students|visitors|guests|companies|clients|parents) to (sign up|join|register|subscribe|become member|become members|book|buy|donate|sign)>persuade * $2 to $3
(measure|check|write down|track) (weight|weight and fat|body fat|weight and body fat|progress|pulse) (every|each|once a|of) *>track $2 $3 *
(go|deliver|work|ride|drive|walk) (by|with|on) (bike|bicycle|foot|scooter|car) (in|at) (every|any|all|bad|each|rain and) (weather|snow|weathers)>deliver in all weathers
(help|help to) (old|elderly) (lady|ladies|people|neighbours|customers|men) (carry|to carry|with|cross|to cross) *>help $2 $3 $4 *
(look|check|control|see) (if|whether|that) (people|patients|customers|patient|they|residents) (take|takes|took|get|got|have) (thing|things|medicine|medicines|medication|pills|drugs|tablets) (that|which) (do not|did not|don't|does not|didn't) (go|work|fit) together>check medication for interactions
(do|have|take|work) (night duty|emergency duty|night service|weekend duty|standby|on-call duty) *>cover $2 *
(do|have|take|work) (night duty|emergency duty|night service|weekend duty|standby|on-call duty)>cover $2
(remember|know) (all|) (order|orders) (without writing|without writing down|without writing them down|by heart|in my head) *>take orders from memory
(remember|know) (all|) (order|orders) (without writing|without writing down|without writing them down|by heart|in my head)>take orders from memory
(look after|serve|have|be responsible for) * (table|tables) (at once|at a time|at same time|per shift|alone|)>serve * $2 $3
(get|have|receive|earn) (a lot of|many|good|much|big|high) (tip|tips) *>earn high tips for attentive service
(get|have|receive|earn) (a lot of|many|good|much|big|high) (tip|tips)>earn high tips for attentive service
(make|draw|build) (chart|charts|graph|graphs|graphics|dashboard|dashboards|picture|pictures) (so|so that|that) (manager|managers|boss|management|people|team|everyone|customers) (can|could|) (understand|see|read|know) *>present data in clear $2 for $4
(make|draw|build) (chart|charts|graph|graphs|graphics|dashboard|dashboards|picture|pictures) (so|so that|that) (manager|managers|boss|management|people|team|everyone|customers) (can|could|) (understand|see|read|know)>present data in clear $2 for $4
(ask) (other|different|all|) (team|teams|departments|colleagues|people|managers|users|customers) (what|which) * (they|he|she) (need|needs|want|wants)>discuss * requirements with $2 $3
(clean|clean up|correct|fix) data (that|which) (is|was|were|are) (wrong|bad|dirty|old|missing|double)>clean and ^correct data
(pack|put together|sort|prepare) (medicine|medicines|pills|medication|tablets) (for) *>prepare $2 $3 *
(let) (nobody|no one) (in|inside|enter|through) (without|who has no|with no) *>deny access to anyone without *
(let) (nobody|no one) (in|inside|enter|through) (without|who has no|with no)>deny access to anyone without
(check|control|look) (if|that|whether) (machine|machines|product|products|part|parts|work|quality|food|goods|fruit|bread|meat) (is|are|was|were|looks|look) (good|ok|okay|right|fine|correct|fresh)>check the quality of $3
(be|stand) (first|the first) (person|one|) (that|who|people|customers|) (people|customers|guests|patients|) (see|saw|meet|met|talk to|talked to|ask|asked)>be the first point of contact for customers
(bring|get|take) (new|fresh) (idea|ideas) (in|into|to) *>contribute new ideas to *
(help|help to) (open|opening|open up|start|launch) (new|a new|second|the new) (shop|store|office|restaurant|branch|site|cafe|department) *>help open a new $4 *
(help|help to) (open|opening|open up|start|launch) (new|a new|second|the new) (shop|store|office|restaurant|branch|site|cafe|department)>help open a new $4
(work|do) (without|with no) (supervision|boss|help|control|anyone watching)>work independently
(teach|show|explain) (myself|me) *>teach myself *
(teach|show|explain) (myself|me)>teach myself
(fill|stand) (in|) for (boss|manager|head|leader|supervisor|chef) (when|if|during|while) *>deputise for the $3
(replace|represent) (boss|manager|head|leader|supervisor|chef) (when|if|during|while) *>deputise for the $2
(be|work) (alone|on my own|by myself) (in|at) (shop|store|office|kitchen|reception|bar|cafe|warehouse|branch) *>run the $4 alone *
(be|work) (alone|on my own|by myself) (in|at) (shop|store|office|kitchen|reception|bar|cafe|warehouse|branch)>run the $4 alone
(have|be given) (budget|a budget) of *>manage a budget of *
(sell|sold) (more|most) (than|of) (others|everyone|anyone|all|all others|colleagues|other shops|the others)>achieve the highest sales in the team
(clean|wipe|disinfect) * (after|between|before) (each|every) (use|customer|patient|client|guest|person|treatment) *>disinfect * $2 $3 $4
(clean|wipe|disinfect) * (after|between|before) (each|every) (use|customer|patient|client|guest|person|treatment)>disinfect * $2 $3 $4
(deal with|handle|look after|do) (complaint|complaints) (alone|myself|on my own|from *|of *|)>handle $2 $3
(collect|bring|get|pick up) (signature|signatures) (from|of|for) *>collect signatures $3 *
(plan|organise) who (work|works|worked|does|do|did|come|comes) (when|what|which day|where) *>plan staff shifts
(keep|have) (eye|an eye) on (time|costs|budget|money|quality|children|kids|stock|numbers|safety)>monitor $3
(give|pay) (attention|good attention|a lot of attention) to *>pay close attention to *
(stop|prevent|avoid) (thief|thieves|people from stealing|stealing|theft|shoplifters|shoplifting)>prevent theft
(catch|find|stop) * (thief|thieves|shoplifter|shoplifters) *>catch * $2 *
(catch|find|stop) * (thief|thieves|shoplifter|shoplifters)>catch * $2
(write|make|set up|do) (contract|contracts) (for|with) *>prepare contracts $3 *
(call|remind|email|text) (patient|patients|customer|customers|client|clients|people) (day before|a day before|the day before|before|one day before) *>remind $2 of their appointments
(find|get|bring in) (sponsor|sponsors|donors|donor|volunteers|partners|speakers) (for|who|to) *>win $2 $3 *
(speak|talk|do) (in|to) front of (big|large|a big|many|) (group|groups|crowd|audience|people|class) *>present to large groups
(speak|talk|do) (in|to) front of (big|large|a big|many|) (group|groups|crowd|audience|people|class)>present to large groups
(load|unload) and (check|count|control) (goods|trucks|pallets|parcels|deliveries|delivery)>$1 and ^check $3
(teach|show|give) (kids|children|students|adults|people|beginners|old people|seniors) (swimming|german|english|piano|guitar|football|dancing|riding|skiing|yoga|math|maths|reading|computer) *>teach $3 to $2 *
(teach|show|give) (kids|children|students|adults|people|beginners|old people|seniors) (swimming|german|english|piano|guitar|football|dancing|riding|skiing|yoga|math|maths|reading|computer)>teach $3 to $2
(keep|hold) (everything|all|all things|place|my place|workplace|area) (clean|tidy|clean and tidy|in order|neat) (and|) *>keep the work area clean and tidy $4 *
(work|cook|bake) (after|by|with) (recipe|recipes|old recipes|family recipes)>cook to set recipes
(talk|speak) (with|to) (supplier|suppliers|vendor|vendors) (about|for|to get) (price|prices|better price|better prices|discount|discounts|delivery|quality) *>negotiate $5 with $3 *
(talk|speak) (with|to) (supplier|suppliers|vendor|vendors) (about|for|to get) (price|prices|better price|better prices|discount|discounts|delivery|quality)>negotiate $5 with $3
(help|assist) (people|customers|clients|guests|patients) (to|) (find|choose|pick) (frame|frames|dress|shoes|size|gift|gifts|book|books|bike|car|kitchen|wine|glasses|sofa|bed|present|presents|product|products) (that|which|to) *>advise $2 on choosing $5
(repair|fix) * while (people|customers|they|clients) wait>repair * on the spot
(find|book|get|organise) another (one|flight|train|hotel|room) (fast|quick|quickly|) when *>arrange replacements quickly when *
(throw out|remove|take out|sort out) (thing|things|products|items|goods|articles) (that|which) (did not|do not|didn't|don't) (sell|work|run)>remove slow-selling products from the range
(talk|speak) (to|with) (people|staff|employees|workers|colleagues) (who|that) (are|were) (often late|late|lazy|often sick|rude|not good)>address performance issues with staff
(check|check everything|look|count) twice so (that|) (there|) (are|is|we make|i make|) no (mistake|mistakes|errors)>double-check all work to prevent errors
make (site|sites|website|websites|page|pages|shop|app|apps) (look|work|run) (good|well|nice|right|fine) (on) (phone|phones|mobile|mobiles|tablets|phones and tablets|all devices) *>optimise $1 for $5
make (site|sites|website|websites|page|pages|shop|app|apps) (look|work|run) (good|well|nice|right|fine) (on) (phone|phones|mobile|mobiles|tablets|phones and tablets|all devices)>optimise $1 for mobile devices
make (clothes|dress|dresses|suits|trousers|skirts|jackets) fit (better|again|)>alter $1 to fit
(pick|choose|select) (fabric|fabrics|colour|colours|color|colors|material|materials|furniture|tiles|flowers|wine|menu) (together|) with (customer|customers|client|clients|guests) *>help $5 choose $2
(pick|choose|select) (fabric|fabrics|colour|colours|color|colors|material|materials|furniture|tiles|flowers|wine|menu) (together|) with (customer|customers|client|clients|guests)>help $5 choose $2
(show|teach|explain to) (patient|patients|customers|clients|people|residents) exercises (after|for|to|against) *>guide $2 through exercises $3 *
(write|note|write down|record) (for each|for every|) (patient|client|customer|) what we (do|did|have done)>document every treatment
(see|treat) (about|around|up to|) * (patient|patients|clients) (a|per|every|each) (day|week|shift)>treat $2 * $3 $4 $5
(go|drive|be sent|be called) to (fire|fires|accident|accidents|emergencies|fires and accidents|accidents and fires) *>respond to $2 *
(tell|advise) (people|customers|guests|clients|readers) (which|what) (book|books|wine|wines|dishes|cheese|games|films|movies|products) (are|is) (good|best|right|nice|new) *>recommend $4 to $2
(tell|advise) (people|customers|guests|clients|readers) (which|what) (book|books|wine|wines|dishes|cheese|games|films|movies|products) (are|is) (good|best|right|nice|new)>recommend $4 to $2
order (book|books|products|things|parts|items|goods) (that|) (people|customers|guests) (ask for|asked for|want|wanted|need|needed)>order $1 on customer request
(do|follow) what (foreman|boss|manager|chef|supervisor|doctor|architect) (say|said|says|tell|told me|wants|wanted) *>follow the $2's instructions *
(do|follow) what (foreman|boss|manager|chef|supervisor|doctor|architect) (say|said|says|told me|wants|wanted) and (learn|learned|learnt) (fast|quickly|a lot)>follow the $2's instructions and ^learn quickly
(ask|find out from) (client|clients|customer|customers) what (he|she|they) (want|wants|wanted) (to change|changed)>agree on changes with $2
(ask|find out from) (client|clients|customer|customers) what (he|she|they) (want|wants|wanted|need|needs|needed|like|likes)>clarify requirements with $2
(put|collect|write|enter) (all|) (application|applications|contacts|addresses|orders|names|data) (in|into) (one|a|a big) (list|table|sheet|file|system)>collect $3 in a central %6
(get|make|prepare) (first day|first week|desk|desks|office|workplace) ready for (new people|new employees|new colleagues|new staff|new ones)>prepare the $2 for $3
get * ready for *>prepare * for *
(keep|do|manage) (holiday|vacation|sick) list>keep staff absence records
(measure|check|test) (if|whether|that) signal (is|was) (strong|good|ok|okay|strong enough|good enough)>test the signal strength
(explain|teach|show) (hard|difficult|complicated) (thing|things|topic|topics|stuff) (with|in|by|using) *>explain difficult topics $4 *
(make|write|do) (small|short|little) (test|tests|quizzes|quiz) to (see|check|know|find out) what they (know|learned|learnt|understand|understood)>set short tests to check progress
(come|go|drive) to their (home|homes|house|houses)>teach students at home
(help|calm|calm down|talk to) (people|passengers|guests|patients|children|customers) (who|that) (are|were) (afraid|scared|nervous) of *>reassure $2 with a fear of *
(put|place|sort|put back) (book|books|goods|products|files|tools|shoes|clothes) (on|in|into) (shelves|shelf|place|racks|rack|drawers) (in order|in right order|by size|by name|by author|by number|)>organise $2 on the $4
(close|cover|repair|fix) (hole|holes|roof|roofs|damage|leak|leaks|windows) after (storm|storms|storm damage) *>carry out emergency repairs after storms
(close|cover|repair|fix) (hole|holes|roof|roofs|damage|leak|leaks|windows) after (storm|storms|storm damage)>carry out emergency repairs after storms
(take off|remove) (old|) (tile|tiles|roof|roofs|roofing) and (put|lay|set) on new (one|ones|tiles|roof)>replace old roof tiles
(build in|put in|install) (roof window|roof windows|skylight|skylights|dormers|kitchens|wardrobes|cupboards|shelves|doors|stairs) *>install $2 *
(build in|put in|install) (roof window|roof windows|skylight|skylights|dormers|kitchens|wardrobes|cupboards|shelves|doors|stairs)>install $2
(have|look after|watch) * (kid|kids|child|children) at (home|my home|my house) *>care for * children at home *
(play|go) outside with (them|children|kids) *>lead outdoor play *
(find|look for) (short|shorter|better|faster) (way|ways|route|routes) and (save|saved) *>save * by planning $2 routes
(call|inform|tell) (driver|drivers) when (plan|plans|route|routes|something|times) (change|changes|changed)>inform $2 about changes to the $3
(answer|help|call back) (customer|customers) (who|that) (ask|asks|asked) (where|when|how|what|if) *>answer customers' questions about $5 *
(show|explain) what to do in (emergency|emergencies|an emergency|a fire|case of fire)>demonstrate emergency procedures
(answer|help|call back) (customer|customers) (who|that) (ask|asks|asked) where their (good|goods|order|orders|parcel|parcels|things|delivery) (is|are|was|were)>answer customers' questions about deliveries
(stay|keep|be) (calm|cool) when (there was trouble|there is trouble|it got loud|it was busy|it is busy|it gets busy|things went wrong|something went wrong|it got stressful|others panicked)>stay calm in stressful situations
(sit|work|write|do) (late|long|until late) (to|so|when|if) *>work extra hours $3 *
(teach|show) (kid|kids|children|people|students|staff) what to do (when|if|in case) *>teach $2 how to respond $3 *
(carry|bring) (guest|guests|customers|people|old people) (bags|luggage|suitcases|shopping) (to|up|into) *>carry $2 $3 $4 *
(drive|bring|take) (old people|patients|residents|kids|children|guests|people) to (doctor|doctors|hospital|therapy|school|airport|station|appointments)>drive $2 to the $3
(be|act) (kind|nice|friendly|good) (to|with) (everyone|everybody|all|people|all people|customers|guests|patients|children)>treat everyone with respect
(find|think of|come up with|have) (way|ways|a way) to *>find $2 to *
(win|get|receive) (prize|award|prizes|awards) for *>win $2 for *
(change|move|switch) (from|) paper to (computer|digital|system|app|tablet) *>replace paper records with a digital system
(change|move|switch) (from|) paper to (computer|digital|system|app|tablet)>replace paper records with a digital system
(prepare|get) (food|meals|lunch|vegetables|ingredients|everything) (day before|before|a day before|in advance|early) *>prepare $2 in advance *
(take) old (car|cars|phones|machines|furniture) (in|as) (payment|exchange) *>handle part exchanges of used $2
(take) old (car|cars|phones|machines|furniture) (in|as) (payment|exchange)>handle part exchanges of used $2
(call|phone|write to) old (customer|customers|clients) to ask (if|whether) (they) (need|want) *>contact former %2 with new offers
(decide|choose) (fast|quickly|) (which|what) hospital (is|was) (best|right|closest)>choose the right hospital under time pressure
(check) (every|each) (morning|day|shift) (if|whether|that) (all|everything) is in (car|ambulance|truck|van|room|box|bag)>check the equipment in the $6 $2 $3
(plan) what (we) (build|make|produce|cook|bake|sell|do) (each|every) (day|week|month)>plan production for $4 $5
(talk|speak|meet) (every|each) (morning|day|week) with (shift leader|shift leaders|team|teams|department heads|managers|foremen|colleagues)>hold briefings with $4 $2 $3
(tell|explain to|report to) (developer|developers|engineers|designers|team|management) how (player|players|user|users|customers|people|guests) (feel|think|play|use) *>report %3 feedback to $2 *
(tell|explain to|report to) (developer|developers|engineers|designers|team|management) how (player|players|user|users|customers|people|guests) (feel|think|play|use)>report %3 feedback to $2
(calm|calm down) (nervous|scared|wild|afraid|frightened|aggressive) (dog|dogs|animal|animals|horse|horses|cat|cats)>calm $2 $3
(lay|tape|cover|tie) (cable|cables|wires) so (nobody|no one|people do not|that nobody) (fall|falls|trips|trip|gets hurt)>lay $2 safely to prevent trips
(put|bring|get) (a|) (new|) (system|programme|program|process|rule|software) in place (so|so that|that|where|for|to) *>introduce a new $4 $5 *
(look at|check|ask) what (people|clients|families|customers) (earn|make) and (spend|need)>analyse clients' income and spending
(ask back|ask|ask again) (when|if) (something|it|anything|text|order) (is|was) (not clear|unclear|wrong)>clarify open questions with clients
(make|produce|mill|turn) (part|parts|pieces|components) on (cnc|cnc lathe|lathe|milling machine|cnc machine|cnc mill|cnc machines)>machine parts on $3
(put back|give back) money (for|when) *>refund money $2 *
(work) outside in (cold and rain|rain and cold|every weather|all weather|bad weather|cold|rain|snow|heat|any weather)>work outdoors in all weathers
(put|enter|write|type) (everything|all|all orders) in (sap|excel|system|computer|crm)>keep all records in $3
(see|find|notice) (skin problem|skin problems|illness|disease|problems|lice|injuries) and (tell|told|inform|informed) (owner|owners|parents|doctor)>spot $2 early and ^inform the $4
(tell|inform) (owner|owners|parents|clients) when (i|we) (see|saw|find|found|notice|noticed) (a|) (skin problem|problem|illness|lice|injury|something|something wrong) *>inform $2 about signs of health problems
(tell|inform) (owner|owners|parents|clients) when (i|we) (see|saw|find|found|notice|noticed) (a|) (skin problem|problem|illness|lice|injury|something|something wrong)>inform $2 about signs of health problems
(call|phone) parents when (child|children|kids|pupils|students|a child) (did not|didn't|do not|does not) (come|show up|arrive)>follow up on absences with parents
(make) (new|own|a new) (sauce|sauces|dish|dishes|cake|cakes|drink|drinks|bread|product|products|flavour|flavours) (that|which) (sell|sold|sells) (good|well|very well|best|great)>develop $2 $3 that $5 well
(pack) (food|it|meals|dishes) so (it|they|that it|that they) (stay|stays|stayed) (warm|hot|fresh|cold)>pack food to keep it $5
(clean) (big|large|heavy|) (machine|machines|tanks|trucks|floors|halls) with (high pressure|pressure|steam|high-pressure cleaner)>clean $2 $3 with high-pressure equipment
(mix) (cleaning liquid|cleaning liquids|chemicals|cleaning products|cleaner) (in|with) (the|) (right|correct) (amount|amounts|dose|way)>dose $2 correctly
fix things (fast|quick|quickly) *>solve technical problems quickly *
read to (kid|kids|child|children|residents|old people) *>read stories to $1 *
read to (kid|kids|child|children|residents|old people)>read stories to $1
`;
if (typeof module !== 'undefined') module.exports = PHRASES
