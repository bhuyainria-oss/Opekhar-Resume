// Unusual sentences about work: everyday phrases that no job library lists, such as "talked my boss into buying ...",
// "ran around fixing whatever broke" or "was the one everybody asked". Each part of a sentence is read on its own.
// Written by hand, rules only, no AI. "<keep>" stands for every form of the verb, "…" for the person's own words.
const Odd = (() => {
  const { V, ing, cap } = Improve, PAST = { shop: 'shopped', grab: 'grabbed', trim: 'trimmed', mop: 'mopped', knit: 'knitted', blow: 'blew', spend: 'spent', see: 'saw', fall: 'fell', rent: 'rented', bend: 'bent', trap: 'trapped', earn: 'earned', light: 'lit', hit: 'hit', whip: 'whipped', pitch: 'pitched', dig: 'dug', sleep: 'slept', hang: 'hung', spy: 'spied', rip: 'ripped', tear: 'tore', beg: 'begged', chat: 'chatted', stick: 'stuck', ride: 'rode', grow: 'grew', get: 'got', keep: 'kept', find: 'found', talk: 'talked', wake: 'woke', tell: 'told', say: 'said', let: 'let', sit: 'sat', stand: 'stood', run: 'ran', drive: 'drove', hold: 'held', give: 'gave', go: 'went', come: 'came', throw: 'threw', break: 'broke', win: 'won', bring: 'brought', take: 'took', know: 'knew', swap: 'swapped', hear: 'heard', catch: 'caught', lose: 'lost', drag: 'dragged', lug: 'lugged', chop: 'chopped', scrub: 'scrubbed', ring: 'rang', fight: 'fought', babysit: 'babysat', cut: 'cut', stop: 'stopped', wrap: 'wrapped', sweep: 'swept', feed: 'fed', dig: 'dug', sing: 'sang', read: 'read', build: 'built', hide: 'hid', speak: 'spoke', lend: 'lent', put: 'put', write: 'wrote', make: 'made', do: 'did', have: 'had', show: 'showed', learn: 'learned', teach: 'taught', leave: 'left', sew: 'sewed', think: 'thought', draw: 'drew', meet: 'met', send: 'sent', pay: 'paid', buy: 'bought', sell: 'sold', shut: 'shut', set: 'set', lead: 'led', deal: 'dealt', step: 'stepped', plan: 'planned', drop: 'dropped', tie: 'tied', begin: 'began', eat: 'ate', fly: 'flew', wear: 'wore', choose: 'chose', drink: 'drank', stay: 'stayed', be: 'was' }, past = v => PAST[v] || Improve.past(v);
  const PART = { ride: 'ridden', sing: 'sung', ring: 'rung', tear: 'torn', hide: 'hidden', grow: 'grown', take: 'taken', give: 'given', write: 'written', drive: 'driven', break: 'broken', speak: 'spoken', wake: 'woken', do: 'done', go: 'gone', get: 'gotten', show: 'shown', throw: 'thrown', wear: 'worn', be: 'been', come: 'come', run: 'run' }, third = w => ({ have: 'has', be: 'is', do: 'does', go: 'goes' })[w] || (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(?:s|x|z|ch|sh)$/.test(w) ? w + 'es' : w + 's');
  const forms = v => v === 'be' ? '(?:was|am|were|are|is|be)' : `(?:${[...new Set([v, past(v), third(v), ing(v), PART[v]].filter(Boolean))].join('|')})(?![a-z])`;
  const THE = '(?:the |our |my |all |all the |all of the )?', WHO = '(?:(?:the |our |my |all |all the |new |other |some |many )?(?:new |old |young |sick |elderly |foreign |difficult |angry )?(?:people|customers|guests|clients|visitors|patients|parents|kids|children|tourists|passengers|residents|colleagues|students|pupils|old people|elderly people|seniors|new people|new colleagues|new ones|newcomers|beginners|interns|trainees|apprentices|refugees|families|drivers|members|tenants|users|staff|workers|volunteers|neighbours|teachers|doctors|nurses|suppliers|colleague|customer|guest|patient|child|chef|manager|owner|owners|farmers|team|class|group|dog|dogs|animals|horses)|someone|everyone|everybody|them)';
  // everyday phrase > wording for a resume, in the simple form; the first line that fits wins. "~" = only when the older parts find nothing
  const LINES_SRC = `
<make> (?:some )?(?:room|space) in (.+?) for … > make room for $2 in $1
<make> (?:some )?(?:room|space) for … > make room for $1
<make> (?:people|passengers|guests|customers|patients|children) feel safe(.*) > give people a sense of safety$1
<keep> (?:the )?score(.*) > keep score$1
<get> (?:the |a )?prices? down from (.+?) to … > negotiate the price down from $1 to $2
<do> the hair of … > style the hair of $1
<do> hair(.*) > style hair$1
<go> shopping for … > shop for $1
<tell> (WHO) the truth about … > inform $1 openly about $2
<make> THEboss (?:see|understand|realise|realize|believe) that … > convince the manager that $1
<make> (WHO) (?:see|understand|realise|realize|believe) that … > convince $1 that $2
<be> (?:always )?the last (?:one|person) to leave(.*) > close the premises at the end of the day$1
<give> … a (?:check|check-up|service|once-over)(.*) > inspect $1$2
<cut> (?:about |over |up to )?(\\d+) heads (a|per) (day|week)(.*) > cut the hair of $1 customers a $3$4
<keep> (.+?) away from … > keep $1 away from $2
<lower> the noise … > reduce noise $1
<do> my best to … > $1
<try> (?:my best|hard) to … > $1
<make> THE?((?:.+ )?(?:training|trainings|course|lessons?|class|classes|meetings?|school|maths?|learning))(?: more)? (?:fun|interesting|exciting)(.*) > make $1 engaging$2
<get> (WHO) out of THE?(.+?) when (?:the alarm rang|there was (?:a )?fire|the fire .+|it burned) > evacuate $1 from the $2 during alarms
<go> on stage when … (?:was|were) (?:missing|ill|sick|absent) > stand in on stage when $1 was absent
<wake> (?:up )?THE?guests(?: up)?(?: who .+)? > make wake-up calls for guests
<be> sent to (?:fix|repair|solve) (?:things|machines|problems|what|jobs) (?:that )?(?:other people|others|nobody|everyone else) .+ > solve problems that others had given up on
<work> THE?(lights|sound|camera|curtain)(.*) > operate the $1$2
<lose> weight with … > guide $1 through weight loss
<look> (WHO) in the eye > give $1 personal attention
<give> (?:old |used |broken )?(.+?) a second life(.*) > restore used $1$2
<let> (WHO) (?:taste|try) (.+?) and (?:sold|sell) (?:it|them) to them > sell $2 by offering $1 samples
<answer> the door(.*) > welcome visitors at the door$1
<spend> my days (\\w+ing) … > spend working days $1 $2
<run> up and down the stairs(.*) > work on my feet across several floors$1
<ask> for feedback and (?:changed|improved|adjusted) … (?:after|because of|based on|with) (?:it|that) > improve $1 based on feedback
<bring> them to the (?:bin|dump|trash|container|recycling) > dispose of them
<take> dirty (?:plates|dishes|glasses) (?:back )?to the kitchen(.*) > clear tables$1
<break> down boxes > flatten boxes
<fight> against … > work to reduce $1
<make> friends with (.+?),? (?:so|and) (?:that )?we (?:got|get|received|had) … > build good relationships with $1 to secure $2
<make> friends with … > build good relationships with $1
<make> (?:old |leftover |used )(.+?) into …,? so (?:that )?nothing (?:is|was|gets|got) (?:wasted|thrown away|lost) > turn leftover $1 into $2 to avoid waste
<make> ((?:old |leftover |used ).+?) into … > turn $1 into $2
<do> (?:magic tricks|card tricks|magic)(.*) > perform magic tricks$1
<tell> the truth (?:when|if|about) (?:a |the )?(repairs?|products?|treatments?|purchases?|orders?)(?: (?:was|were|is|are) not| wasn't| isn't)? ?(?:worth it|needed|necessary|good)?(.*) > give customers honest advice on €p$1$2
<tell> the truth(.*) > give honest advice$1
<tell> (jokes|stories|fairy tales)(.*) > tell $1$2
<trade> (.+?) for new ones(.*) > exchange $1 for new ones$2
<be> called (?:at night|on weekends|out)(?: at night)? when THE?(.+?) (?:broke|broke down|failed|stopped working|was broken|were broken)(?: down)? > provide emergency repairs of $1
<spend> (?:whole |entire |many )?nights? with sick … > care for sick $1 through the night
<kick> out … > remove $1 from the premises
<keep> (strangers|unauthori[sz]ed people|visitors|children|intruders) (?:off|out of|away from) … > prevent unauthorised access to $2
<fire> and <hire>(?: people| staff)?(.*) > handle hiring and dismissals$1
<hire> and <fire>(?: people| staff)?(.*) > handle hiring and dismissals$1
<see> (?:which|what|when|if) (.+?) (?:was|were|is|are) about to (?:fail|break|break down)(.*) > recognise early which $1 were about to fail$2
<keep> a straight face (?:with|when|in front of) … > stay professional with $1
<give> my (?:private |phone |mobile )?number to … so (?:that )?they (?:could|can) (?:reach|call) me(.*) > be available to $1$2
<have> the (?:longest|biggest|largest) (?:list|number) of (?:regular |loyal )?(customers|clients|guests|members)(.*) > build the largest base of regular $1$2
<find> (?:a |some )?cheaper (suppliers?|providers?|materials?|insurance|offers?)(?: by .+)? > source cheaper €p$1
<push> for (?:a |the )?(.+?) until (?:we|they|i) (?:got|had|bought|agreed) (?:it|one|them) > secure approval for a $1
<answer> (?:every|all) (?:the )?(emails?|calls?|messages?|letters?|questions?) (?:on )?the same day > answer €p$1 within a day
<sleep> with the phone next to (?:my|the) bed(?: for .+)? > be on call for emergencies at night
<keep> THE?(queues?|lines?|waiting times?) short(.*) > keep waiting times short$2
<decide> who (?:gets?|got) (?:a |the )?(tables?|rooms?|seats?|shifts?|beds?|places?)(.*) > allocate €p$1$2
<cheer> (?:people|customers|guests|patients|someone|them|children|colleagues) up(?: who (.+))?$ > lift the mood of people who $1
<cook> without a recipe for … > cook freely for $1
<fall> in love with (.+?) and (?:learned|learnt|learn) everything (?:about|on) … > gain deep knowledge of $1 and $2
<learn> everything (?:about|on) … > gain in-depth knowledge of $1
<lend> out … (?:to (.+?))?(?: and .+)? > manage the rental of $1
<rent> out …(?: and .+)? > manage the rental of $1
<stop> THE?(machine|line|production|train|oven|press)(.*?) when something (?:smelled|sounded|looked|felt|was) (?:funny|strange|odd|wrong|off)(.*) > stop the $1 at the first sign of a fault
<call> (WHO) to tell them (?:that )?(?:their|the) … (?:is|are|was|were) ready > notify $1 when their $2 were ready
<ring> (WHO) to tell them (?:that )?(?:their|the) … (?:is|are|was|were) ready > notify $1 when their $2 were ready
<trap> … > trap $1
<bend> … > bend $1
<read> THE?(gas|water|electricity|power) meters(.*) > read $1 meters$2
<carry> (?:a )?trays? (?:with|of) … > serve $1
<stand> in line for … > queue for $1
<stand> up for … > speak up for $1
<speak> up (?:for|when) … > speak up for $1
<live> with (THEWHO)(.*) > provide live-in care for $1$2
<do> without … > work without $1
<work> with my hands(.*) > carry out manual work$1
<work> alone with … > look after $1 independently
<work> without (?:a )?(?:boss|supervision|anyone telling me what to do)(.*) > work independently$1
<earn> the trust of … > earn the trust of $1
<win> the trust of … > earn the trust of $1
<get> (?:a lot of |many |great |good )?(?:tips|compliments|praise|thank you cards|good reviews) (?:from|for) … > receive regular praise from $1
<get> along (?:well |great )?with … > work well with $1
<make> time for … > make time for $1
<make> peace between … > settle conflicts between $1
<make> a list of … > list $1
<make> (?:people|customers|guests|children|patients|residents) smile(.*) > lift the mood of people$1
<make> it possible (?:for .+ )?to … > enable people to $1
<make> do without … > work without $1
<make> up (?:stories|games|songs) (?:for|with) … > invent stories and games for $1
<tell> (WHO) (?:the )?(?:bad|sad|difficult) news(.*) > deliver difficult news to $1$2
<tell> (WHO) (?:the )?good news(.*) > share good news with $1$2
<tell> (WHO) that … (?:in a (?:nice|friendly|polite) way|nicely|politely) > inform $1 politely that $2
<write> THEboss's (?:emails|e-mails|letters|mail)(.*) > handle the manager's correspondence$1
<get> (WHO|the drunk .+?|drunk .+?) (?:into|in) (?:a |the )?(?:taxis?|cabs?)(.*) > arrange taxis for $1$2
<buy> … (?:at|on|from) the market(.*) > buy $1 at the market$2
<say> no to ((?:people|guests|customers|visitors)) who (were|are) (.+?) to come in > refuse entry to $1 who $2 $3
<light> (?:the )?fireworks(.*) > set off fireworks$1
<be> sent to (?:every|any|different|all) (shops?|branch(?:es)?|stores?|offices?|schools?|places?) where (?:somebody|someone|people|staff) (?:was|were) missing > stand in at different branches when staff were missing
<make> (?:a |the )?maps? of … > map $1
<fetch> (?:the )?newspapers at (\\d+) ?am and .+ > deliver newspapers from $1 am
<keep> (.+?) (?:going|running|working) (in|through|during|when|while|for|with) … > keep $1 running $2 $3
<keep> (?:everything|things|the place|the business) (?:going|running)(?: smoothly)?(.*) > keep daily operations running smoothly$1
<spy> out what … (?:charges?|costs?|does|sells?|offers?) > research what $1 offers
<find> out what (?:the )?(?:competition|competitors) (?:charges?|costs?|does|sells?|offers?|do) > research competitors' offers and prices
<sleep> in (.+?) to … > cover nights in $1 to $2
<untangle> (?:a |the )?(?:big )?(?:mess|chaos) in … > clear up discrepancies in $1
<pretend> to be a customer(?: and (?:rated|tested|checked|wrote about) (.+))? > carry out mystery shopping to rate $1
<share> my knowledge with (?:the )?(?:younger ones|younger colleagues|new ones|others|colleagues|juniors) > pass on knowledge to junior colleagues
<keep> (?:the )?secrets? of … > handle confidential information of $1
~<take> the (?:tension|stress|pressure) out of … > ease the pressure in $1
<run> THE?(lift|elevator|crane|ferry|cable car|carousel|ride|projector)(.*) > operate the $1$2
<plan> THE?(?:seats|seating|tables) for … > prepare the seating plan for $1
<go> to schools (?:to|and) (?:tell|told|talk to|show|showed|explained to|explain to) (?:pupils|students|children|kids)? ?(?:about )?my (?:job|work|profession|trade) > present the profession to pupils in schools
<hang> (?:the )?(pictures|paintings|photos|art)(.*?) in (?:a |the )?(gallery|museum)(.*) > hang exhibitions in the $3
<wear> (?:many|several|different|a lot of) hats(.*) > cover several roles at once$1
<work> (?:side by side|hand in hand|shoulder to shoulder) with … > work closely with $1
<make> do with … > work with $1
<save> the day when … > step in when $1
<keep> my cool(?: when| with| in)? … > stay calm with $1
<go> the extra mile (?:for|to) … > go beyond the usual service for $1
<get> (?:everyone|everybody|the whole team|the team|people|colleagues) on board(?: with| for)? … > win the team's support for $1
<get> the ball rolling (?:with|on|for) … > start $1
<run> the show(.*) > manage operations$1
<hold> the fort (?:when|while) THEboss (?:was|is) (?:away|out|sick|gone|on holiday)(.*) > manage the business in the absence of the owner$1
<hold> the fort (?:when|while) … > keep operations running while $1
~<pick> up the slack (?:when|for|while) … > cover extra tasks when $1
<break> the ice (?:between|with|for) … > help $1 get to know each other
<hit> the phones?(.*) > make sales calls$1
<whip> (.+?) into shape(.*) > bring $1 up to standard$2
<nurse> (.+?) back to health(.*) > care for $1 until they recovered$2
~<stay> on top of … > keep track of $1
<keep> on top of … > keep track of $1
<juggle> … > manage $1 at the same time
~<take> (THEWHO|.+?) under my wing > mentor $1
~<do> odd jobs(.*) > carry out various repair and support tasks$1
~<do> all sorts of … > carry out a range of $1
<crunch> (?:the )?numbers(.*) > analyse figures$1
<pitch> in (?:when|whenever|wherever) … > give extra support when $1
<pitch> … to … > present $1 to $2
~<wrap> up … > complete $1
~<kick> off … > launch $1
<weed> out … > remove $1
<boil> down … (?:to|into) … > condense $1 into $2
~<hunt> down … > trace $1
~<track> down … > trace $1
<dig> into … > analyse $1
<dig> up … > research $1
<nail> down … > finalise $1
~<iron> out … > resolve $1
<smooth> over … > settle $1
<beef> up … > strengthen $1
<jazz> up … > refresh the look of $1
<spruce> up … > refresh $1
<rope> in … > recruit $1
~<figure> out (why|what|how|where|who|which) … > work out $1 $2
~<figure> out … > work out $1
<mess> around with … > experiment with $1
<bounce> ideas off … > develop ideas with $1
<roll> up my sleeves (?:when|and) … > step in when $1
<teach> myself … > learn $1 independently
<play> (?:the )?(?:devil's advocate|referee|middleman|mediator) (?:between|in|for) … > mediate between $1
~<mediate> … > mediate $1
<vouch> for … > vouch for $1
<butter> up … > build good relationships with $1
<wine> and dine … > entertain $1
<sweet-?talk> … > win over $1
<be> the voice of … > represent $1
<be> the voice on … > present on $1
<be> the eyes and ears of … > keep $1 informed about daily events
<be> the glue (?:between|of|in|that) … > hold $1 together
<be> the backbone of … > be a key member of $1
<be> thrown in at the deep end(.*) > take on full responsibility at short notice$1
<be> a shoulder to cry on for … > support $1 in difficult times
<be> the (?:fire ?fighter|trouble ?shooter|problem solver) (?:for|of|in) … > solve urgent problems for $1
<be> (?:the )?santa(?: claus)?(.*) > perform as Santa Claus$1
<be> (?:the )?mascot(.*) > perform as the mascot$1
<be> (?:a |the )?(?:doorman|bouncer)(.*) > control access at the door$1
<work> (?:like a horse|my fingers to the bone|like crazy|around the clock|day and night) (?:to|for|so that|on) … > work intensively on $1
<jump> through hoops to … > overcome obstacles to $1
<cut> through the red tape(?: for| to| of)? … > handle the administrative steps for $1
<deal> with (?:the )?red tape(?: for| of)? … > handle the administrative steps for $1
<be> the (?:one|person|guy|woman|man) (?:who |that )?(?:everybody|everyone|people|they|all|the others) (?:called|asked|came to|turned to|went to) (?:when|if) … > act as the first contact when $1
<be> the (?:one|person|guy|woman|man) (?:who |that )?(?:everybody|everyone|people|they|all|the others) (?:called|asked|came to|turned to|went to) (?:for|about|with) … > act as the first contact for $1
<be> the (?:one|person|guy|woman|man) (?:who|that) (?:could|can) … > be the only person able to $1
<be> the only (?:one|person) (?:who|that) (?:could|can|knew how to|knows how to) … > be the only person able to $1
<be> the (?:link|bridge|go-between|connection|contact) between … > act as the link between $1
<be> the face of … > represent $1
<be> the right hand of … > support $1 as a close assistant
<be> there for … > support $1
<be> there when … > be on site when $1
~<be> on call … > work on call $1
<be> in charge of THE keys? (?:of|for|to) … > manage the keys of $1
~<be> in charge of the … (?:group|team|kids|children) > lead the $1 group
<have> THE keys? (?:of|for|to) … > manage the keys of $1
<have> (\\d+|two|three|four|five|six|seven|eight|nine|ten) (?:people|workers|colleagues|men|women|employees) under me > lead a team of $1
~<have> to find out (why|what|how|where|who|which) … > identify $1 $2
<have> an eye on … > monitor $1
<have> an open ear for … > support $1 with their concerns
<keep> an eye on … > monitor $1
~<keep> track of … > track $1
<keep> (WHO) busy while … > look after $1 while $2
<keep> (WHO) busy > organise activities for $1
<keep> (WHO) company > spend time with $1
<keep> the peace (?:between|among|in|at) … > settle conflicts between $1
~<keep> THEplace (?:clean|tidy|in order) > keep the premises clean and tidy
<keep> (.+?) from (falling apart|breaking down|breaking) > maintain $1
~<keep> (?:a |the )?(?:list|record|book|diary|log) of … > keep records of $1
~<keep> THE books > handle the bookkeeping
~<keep> THE books (?:for|of) … > handle the bookkeeping for $1
~<find> out (?:if|whether) … > determine whether $1
~<find> out (why|what|how|where|who|which) … > identify $1 $2
~<find> out about … > research $1
<find> THE?right (shoe|shoes|size|book|books|wine|gift|present|product|products|tool|part|parts|glasses|bike|bed|mattress|medicine|plant|plants) for … > help $2 find the right $1
<find> (?:a )?(?:way|solution|agreement|compromise|deal) with (them|WHO|the .+) > agree on a solution with $1
<find> (?:new )?homes? for … > find new homes for $1
<talk> (.+?) into (?:the idea of )?(\\w+ing) … > convince $1 to €2 $3
<talk> (.+?) into (?!\\w+ing\\b)… > convince $1 to accept $2
<talk> (.+?) out of … > advise $1 against $2
<talk> to strangers … > approach people $1
<talk> THE?(angry|upset|nervous|worried|difficult) (WHO) down > calm $1 $2
~<calm> (?:down )?(.+?)(?: down)? > calm $1
<get> (.+?) (?:working|running|going|to work|to run) again > repair $1
<get> (.+?) back on (?:the road|track|its feet) > get $1 running again
~<get> (.+?) ready for … > prepare $1 for $2
~<get> (.+?) ready > prepare $1
~<get> rid of … > remove $1
<get> (WHO|my boss|the boss|the owner|management|sponsors|companies|shops|the city|the bank) to (agree|sign|come|join|buy|pay|help|donate|give|sponsor|switch|change|stay)(.*) > persuade $1 to $2$3
<get> THE?(.+?) from (?:the )?(harbour|harbor|market|wholesaler|wholesale market|airport|station|warehouse|post office|supplier|farm|bakery|butcher|bank) > collect $1 from the $2
<get> THE?(.+?) from (?:the )?(harbour|harbor|market|wholesaler|wholesale market|airport|station|warehouse|post office|supplier|farm|bakery|butcher|bank) (for|before|every|to|at|in) … > collect $1 from the $2 $3 $4
~<get> up at (\\d+)(?: ?am| o'clock)? (?:every day |every morning )?(?:to|and) … > start work at $1 am to $2
<wake> up at (\\d+)(?: ?am| o'clock)? (?:every day |every morning )?(?:to|and) … > start work at $1 am to $2
<put> together ((?:.+ )?(?:furniture|shelf|shelves|wardrobes?|kitchens?|beds?|tables?|chairs|desks|bikes?|bicycles|machines?|kits?|computers|pcs|parts|toys|frames|tents|models|racks|cabinets))(.*) > assemble $1$2
<put> together ((?:.+ )?(?:plan|plans|list|lists|report|reports|offer|offers|menu|menus|presentation|presentations|schedule|programme|program|playlist|playlists|folder|folders|numbers|figures|budget|brochure|newsletter|documents))(.*) > prepare $1$2
~<put> together ((?:.+ )?(?:team|group|crew|band|choir))(.*) > form $1$2
~<put> (.+?) on(?:to)? (?:the )?(?:shelf|shelves) > stock the shelves with $1
~<put> (.+?) back (?:in|on|to|into) (?:its|their|the right) (?:place|places|shelf|shelves|boxes) > return $1 to the right place
~<put> (.+?) in (?:the right |alphabetical |good )?order(.*) > sort $1$2
~<put> (.+?) (?:online|on the (?:internet|website|web|net)) > publish $1 online
~<put> (.+?) in(?:to)? (?:the )?(computer|system|database|excel|excel sheet|list|spreadsheet) > enter $1 into the $2
~<put> away … > store $1
~<put> up … > put up $1
<move> (.+?) from paper to (?:the |a )?(?:computer|system|excel|database|cloud|digital)(.*) > digitise $1
~<turn> (.+?) into … > convert $1 into $2
<write> down THE?(?:number |licen[cs]e )?plates(.*) > record the number plates$1
~<write> down … > record $1
~<write> what (is|was|are|were) (broken|wrong|missing|not working|bad|good)(.*) > document what $1 $2$3
~<write> THE?signs (?:for )?(.+?) by hand > make handwritten signs for $1
<count> (?:the |all the )?(money|cash)(.*) > count the cash$2
~<count> … > count $1
~<write> to WHOwho … > write to $1 who $2
<let> (.+?) in and out > control access for $1
~<let> (WHO|cars|trucks|delivery trucks|suppliers) in > admit $1
<say> no to (WHO|the .+?|drunk .+?)(?: who (?:were|are|was|is) (?:too )?(drunk|young|aggressive|loud).*)? (?:to come in|at the door) > refuse entry to $1
<say> no to (WHO) who (were|are) (.+?) > refuse service to $1 who $2 $3
~<say> sorry to … > apologise to $1
<tell> (WHO) the (?:story|stories|history) (?:of|about|behind) … > tell $1 the story of $2
~<tell> (WHO) what to do … > instruct $1 $2
<tell> (WHO) (?:what|which) (.+?) (?:is|are) (?:good|best|right)(.*) > recommend $2 to $1$3
~<tell> (WHO) about … > inform $1 about $2
~<tell> (WHO) (how|why|where|when|what) … > explain to $1 $2 $3
~<tell> THEboss (?:about|when|what|if) … > report to the manager when $1
<show> (THEWHO) where (?:everything|things|all) (?:is|are|was|were)(?: and (?:what to do|how (?:everything|it|things) works?))? > introduce $1 to the workplace and their tasks
<show> (THEWHO) the ropes > train $1
~<show> (THEWHO) around THE?(.+) > guide $1 around the $2
~<show> (THEWHO) around > give $1 a tour
~<show> (THEWHO) how (?:to )(\\w+) … > train $1 to $2 $3
~<show> (THEWHO) how … > explain to $1 how $2
~<show> (?:them|people) … > present $1
<sit> with (THEWHO) (?:until|till) they (?:could|can|were able to) … (?:alone|on their own|by themselves) > train $1 until they could $2 independently
<sit> with (THEWHO) (?:until|till) they (?:could|can|were able to) … > train $1 until they could $2
<sit> with (THEWHO) … > spend time with $1 $2
<sit> down with … > meet with $1
<sit> at the (till|front desk|reception|phones?|switchboard|cash desk)(.*) > work at the $1$2
<stand> at the (door|entrance|gate|grill|stove|machine|till|counter|line|conveyor belt)(.*) > work at the $1$2
<stand> in the (kitchen|shop|factory|rain|cold)(.*) > work in the $1$2
<run> around (?:the |at the |in the )?(\\w+)(?: with .+?)? (?:fixing|repairing) (?:whatever|everything|anything|things|what)(?: that)?(?: was| were)? (?:broke|broken|went wrong|stopped working) > solve technical problems across the $1
~<run> THE?(shop|bar|kitchen|office|place|cafe|store|kiosk|restaurant|farm|hotel) (?:alone|on my own|by myself)(.*) > run the $1 independently$2
~<run> THE?(shop|bar|kitchen|office|place|cafe|store|kiosk|restaurant|farm|hotel) (?:when|while) THEboss (?:was|is) (?:away|out|sick|gone|on holiday)(.*) > manage the $1 in the absence of the owner$2
<drive> THE?(WHO) to (?:the )?(?:doctor's|doctors|doctor|hospital|clinic|dentist)(?![a-z])(.*) > drive $1 to medical appointments$2
~<wait> with (THEWHO) … > accompany $1 $2
~<wait> with (THEWHO) > accompany $1
<carry> (.+?) up to … without (?:a |an )?(?:lift|elevator) > carry $1 up to $2 in buildings without a lift
<hold> the ladder(.*) > secure the ladder$1
~<pass> THE?(tools?|bricks?|materials?|parts|things) to … > hand $1 to $2
~<give> (THEWHO|.+?) a hand (?:with|in|at) … > assist $1 with $2
~<give> (THEWHO|.+?) a hand > assist $1
~<give> out … > distribute $1
~<give> (.+?) back to … > return $1 to $2
<go> (?:from )?(?:door|house) to (?:door|house) (?:to|and) (?:ask|tell|talk to) (?:people|them)? ?(?:if|whether) they (?:want|wanted|need|needed|like|liked|would like) … > visit households door to door to offer $1
<go> (?:from )?(?:door|house) to (?:door|house) (?:to|and) (?:sell|sold|offer|offered) … > sell $1 door to door
<go> (?:from )?(?:door|house) to (?:door|house) (?:to|and|for) (?:collect|collected|collecting) … > collect $1 door to door
~<go> through … > review $1
~<go> over … > review $1
~<go> with (THEWHO|.+?) to … > accompany $1 to $2
~<go> to (.+?) (?:to|and) (?:fix|fixed|repair|repaired) … > visit $1 to repair $2
~<go> to (.+?) to … > visit $1 to $2
<go> around (?:asking|and asked) (?:people|customers|everyone|everybody)? ?(?:what|how|if|whether) … > survey people on what $1
~<come> up with … > develop $1
~<come> in (?:when|if|whenever) … > cover shifts at short notice when $1
~<come> in on (weekends|sundays|saturdays|holidays|my day off|days off)(.*) > work on $1$2
~<look> for (?:mistakes|errors|typos) in … (before .+) > check $1 for errors $2
~<look> for (?:mistakes|errors|typos) in … > check $1 for errors
~<look> (?:if|whether|that) … > check whether $1
~<look> into … > investigate $1
~<look> through … > review $1
~<look> at (.+?) and (?:decided|decide|said|say) … > assess $1 and ^decide $2
~<check> if … (?:is|are|was|were) (.+) > check whether $1 are $2
~<check> on (THEWHO|.+?) (every .+|at night|regularly|daily) > check on $1 $2
~<pick> up … > collect $1
<pick> (?:the )?((?:.+ )?(?:apples|fruit|berries|strawberries|grapes|vegetables|tomatoes|asparagus|cherries|flowers|olives|cotton|tea))(.*) > harvest $1$2
~<drop> off … > deliver $1
~<drop> (.+?) off (?:at )?… > take $1 to $2
~<throw> (?:away|out) … > dispose of $1
~<throw> (.+?) (?:away|out) > dispose of $1
~<throw> (drunk .+|trouble ?makers|aggressive .+) out(.*) > remove $1 from the premises$2
~<clean> up after … > clean up after $1
<clean> up THE?mess (?:in|of|after) … > tidy up $1
<sort> out THE?(?:mess|chaos) (?:in|of|with|on) (.+?) so (?:that )?(?:people|everyone|everybody|we|they|you) (?:can |could )?finds? (?:things|everything|stuff|it)(?: again)? > reorganise $1 so that everything is easy to find
<sort> out THE?(?:mess|chaos) (?:in|of|with|on) … > reorganise $1
<clear> up THE?(?:mess|chaos) (?:in|of|with|on) … > reorganise $1
~<sort> out (?:the |our |all |any )?((?:.+ )?(?:problems?|issues?|complaints?|arguments?|fights?|trouble|conflicts?|misunderstandings?|mistakes|errors))(.*) > resolve $1$2
~<sort> out … > organise $1
~<try> out … > test $1
<taste> (.+?) before (?:it|they) (?:went|goes?|left|leaves?) (?:out|to the guests|to the tables?)(?: to (?:the )?guests)? > taste and ^check $1 before serving
~<watch> THE?(kids|children|pupils|swimmers|pool|playground)(.*) > supervise the $1$2
~<watch> over … > watch over $1
~<watch> (?:out )?that (?:nobody|no one) … > ensure that nobody $1
~<watch> (?:out )?that … > ensure that $1
~<stop> (WHO|drunk .+?|thieves|shoplifters) from … > prevent $1 from $2
<split> up fights(.*) > break up fights$1
<break> up (?:fights|arguments)(.*) > de-escalate conflicts$1
~<call> (.+?) back > return calls from $1
<call> (?:the |all |up )?(?:people|customers|clients|those) who (?:had not|hadn't|did not|didn't|have not|haven't|do not|don't) (?:pay|paid)(.*) > contact customers with overdue payments$1
~<call> (?:old|former|lost|inactive) (customers|clients|members|donors) … > contact former $1 $2
~<ask> (WHO) (?:if|whether) they (?:want|wanted|need|needed|would like|like|liked) … > offer $1 $2
~<ask> (WHO) (what|how|why|where|if|whether) … > ask $1 $2 $3
~<ask> (?:around )?(?:shops|companies|businesses|firms|neighbours|sponsors) for … > approach companies for $1
~<win> (.+?) over > win over $1
~<win> back … > win back $1
~<bring> THE?(WHO) to (?!the bin|the dump)… > accompany $1 to $2
~<bring> in (?:new |more )?(customers|clients|members|sponsors|donations|money|orders)(.*) > attract new $1$2
~<bring> THE?((?:.+ )?(?:food|meals?|mail|post|parcels?|letters?|orders?|newspapers?|drinks|lunch|breakfast|medicine|goods|materials?|flowers|pizzas?)) to … > deliver $1 to $2
<bring> (.+?) back to life > revive $1
~<take> down … > dismantle $1
~<take> apart … > dismantle $1
~<take> (.+?) apart > dismantle $1
~<take> over (?:for|from) … (when|while|if) … > stand in for $1 $2 $3
~<take> THE?(kids|children|pupils|old people|elderly people|residents|patients|seniors|dogs?)(?: out)? (?:for a walk|for walks|outside|to the park)(.*) > take $1 for walks$2
~<take> THE?(WHO) to … > accompany $1 to $2
~<take> (?:pictures|photos|photographs) of … > photograph $1
<take> the (?:blame|angry|complaint|difficult) calls (?:from )?(.*) > handle complaint calls from $1
<take> the (?:blame|heat) (?:for|from|when) … > handle complaints about $1
~<take> the money(.*) > process payments$1
~<take> care that … > ensure that $1
~<cover> for … > stand in for $1
~<step> in (?:for (.+?) )?(when|if|whenever) … > stand in for colleagues $2 $3
~<jump> in (?:for (.+?) )?(when|if|whenever|wherever) … > stand in $2 $3
~<fill> in for … > stand in for $1
<fill> THE?((?:.+ )?(?:vending machines?|fridges?|freezers?|shelf|shelves|racks|minibars?|dispensers?|coffee machines?))(.*) > restock $1$2
~<fill> (?:in|out) (?:the |all the )?(forms?|paperwork|papers|applications?|documents|tax forms?)(.*) > complete $1$2
~<learn> THE?(menu|system|job|program|software|whole menu|machine|language|routes?)(.*?) in (.+?) because … > learn the $1$2 in $3
~<help> (?:my|a|our) (?:uncle|aunt|father|mother|dad|mum|mom|parents|brother|sister|cousin|grandparents|grandfather|grandmother|family|neighbour|friend|friends) (?:out )?(?:in|at|with|on) (?:his|her|their|the|our)( family)? (\\w+(?: (?:shop|business|stand|farm|store))?)(.*?)(?: since i was \\d+)? > help in a family-run $2$3
<help> … find their way … > guide $1 $2
<translate> for (WHO) who (?:did|do|could|can) ?(?:not|n't)(?: speak)? (German|English|French|Spanish|Arabic|Turkish|Italian|Polish|Russian)(?: well)? with … > interpret between $3 and $1 with little $2
<translate> for (.+?) who (?:did|do|could|can) ?(?:not|n't)(?: speak)? (German|English|French|Spanish|Arabic|Turkish|Italian|Polish|Russian)(?: well)?(.*) > interpret for $1 with little $2$3
~<listen> to (?:the )?(?:problems|worries|stories|troubles|complaints) of … > listen to and ^support $1
~<listen> to (.+?)(?:'s|') (?:problems|worries|troubles) > listen to and ^support $1
<do> the night watch (?:in|at) … > work night shifts at $1
<do> the night watch > work night shifts
~<do> THE?talking (?:with|to) … > handle communication with $1
~<do> THE?dishes(.*) > wash the dishes$1
~<do> THE?(?:shopping|errands) for … > run errands for $1
~<do> THE?(paperwork|accounts|laundry|ironing|gardening|cooking|cleaning|decoration|music|lights|sound|make-up)(.*) > handle the $1$2
<do> (?:a (?:little )?bit|a little) of everything(.*) > support all areas of the business$1
~<do> everything (?:from (.+)) > handle everything from $1
~<make> sure (?:that )?(nobody|no one|everyone|everybody|every .+?|all .+?|the .+?|it|they|we|there|nothing|everything) … > ensure that $1 $2
<make> THEcoffee,? (?:the )?small talk and (?:the )?bills > serve coffee, ^talk to guests and ^prepare bills
~<make> (WHO) laugh(.*) > entertain $1$2
~<make> (WHO) (?:feel )?(?:happy|welcome|comfortable|at home)(.*) > make $1 feel welcome$2
~<make> (?:the )?(?:tea|coffee) and … > prepare drinks and ^$1
~<organi[sz]e> that every (\\w+) (?:gets?|got|received?|receives) (.+?) (at|for|on|every|before) … > organise $2 for every $1 $3 $4
<build> (?:up )?(.+?) (?:from (?:scratch|zero|nothing)) > build $1 from scratch
<know> (?:all |most )?THE?(?:regulars|regular customers|regular guests|customers|guests) by name(.*) > build close relationships with regular customers
~<hand> out … > distribute $1
~<lock> (?:up )?THE?(.+?) at (?:night|the end.*) > lock up the $1 at closing time
~<stay> (?:late|longer|overtime)(?: (?:until|to|when) (.+))? > work overtime when needed
~<stay> with (THEWHO) until … > stay with $1 until $2
~<stay> calm (?:when|while|if) … > stay calm when $1
~<deal> with (?:angry|difficult|drunk|upset) (WHO)(.*) > handle difficult $1$2
~<handle> THE?(?:angry|upset) (WHO)(.*) > handle difficult $1$2
<scare> (?:away|off) … > keep $1 away
~<chase> (?:down |up )?(?:unpaid |late |open )?(invoices|payments|bills|money)(.*) > follow up on overdue $1$2
~<chase> (?:down |up )?(suppliers|colleagues|people|customers) for … > follow up with $1 on $2
~<swap> … > exchange $1
<cheer> (?:up )?(WHO)(?: up)?(.*) > motivate $1$2
<greet> (WHO) at the (door|entrance)(.*) > welcome $1 at the $2$3
~<guard> … > guard $1
<blow> up (?:about |over |around )?(\\d[\\d.,]*)? ?balloons (?:for (.+?) )?(?:and (?:hung|put) .+ )?(?:in|at|all over|over|around) (.+) > decorate $3 with $1 balloons for $2
<blow> up (?:about |over |around )?(\\d[\\d.,]*)? ?balloons for … > decorate with $1 balloons for $2
<sit> at the phones?(?: all day)? and (?:heard|listened to|answered) … > handle calls and ^listen to $1
<sit> at the phones?(?: all day)?(.*) > handle phone calls$1
<rip> out … > remove $1
<tear> down … > demolish $1
<push> (?:the )?wheelchairs(.*) > accompany patients in wheelchairs$1
<push> (WHO) in (?:their |the )?wheelchairs?(.*) > accompany $1 in wheelchairs$2
<beg> (?:local )?(companies|shops|businesses|firms|sponsors|people) for … > obtain donations of $2 from $1
<fish> (.+?) out of … > recover $1 from $2
~<pull> (.+?) out of … > recover $1 from $2
<chat> with (WHO)(.*?) so (?:that )?they (?:stay|stayed|come|came|feel|felt) .+ > look after $1$2 and ^build regular custom
<chat> with (WHO)(.*) > look after $1$2
<stick> (?:the )?(?:price )?labels? on … > label $1
<stick> (?:the )?(posters?|flyers?|stickers?) (?:on|to|in) … > put up $1 on $2
<shovel> snow(.*) > clear snow$1
<teach> (?:my )?(?:grandma|grandpa|grandmother|grandfather|granny)(?:'s friends)? how to (\\w+) … > teach elderly people to $1 $2
~<teach> (WHO) how to (\\w+) … > teach $1 to $2 $3
<ride> (?:along )?(?:with|in) the ambulance(.*) > accompany ambulance crews$1
<hold> the hands? of (.+) > comfort $1
<hold> (WHO)(?:'s|') hands?(.*) > comfort $1$2
<grow> (.+?) and <sell> (?:them|it) (?:to|at|in) … > grow $1 and ^supply $2
<tie> (?:up )?THE?(boats|ships|yachts)(.*) > moor $1$2
<dress> THE?(?:window )?(?:dummies|mannequins)(.*) > dress mannequins and shop windows$1
<get> (?:shouted|yelled|screamed) at .*but (?:always )?(?:stayed|remained|kept) (friendly|calm|polite|cool) > stay $1 with upset customers
<guess> what (WHO) (?:want|wanted|need|needed) before … > anticipate what $1 need
<know> what (WHO) (?:want|wanted|need|needed) before … > anticipate what $1 need
<stand> (?:outside |on the street |at the (?:road|street|crossing) )?(?:in the rain |in the cold )?and (?:counted|count) (cars|people|bikes|traffic|pedestrians|vehicles)(.*) > count $1$2
~<give> (?:the )?(baby animals|calves|lambs|babies|kittens|puppies|animals|horses|cows|chickens) (?:milk|food|water|the bottle)(.*) > feed the $1$2
~<warn> (WHO) (?:when|before|if|that) … > notify $1 before $2
<bargain> (?:at|in) (.+?) for (?:the )?(?:best |good |cheap )?(.+) > negotiate prices for $2 at $1
<bargain> (?:with|about|over) … > negotiate with $1
<haggle> (?:with|about|over) … > negotiate with $1
<argue> with (WHO|suppliers|sellers|dealers) (?:about|over) (?:the )?prices?(.*) > negotiate prices with $1$2
<knock> on (?:about |over |up to )?(\\d+) doors (a day|every day|per day|a week|a shift)? ?and (?:sold|sell) … > sell $3 door to door, ^visit $1 households $2
<knock> on (?:about |over |up to )?(\\d+) doors (a day|every day|per day|a week|a shift)(.*) > visit $1 households $2$3
<climb> trees to (?:cut|remove|saw off|take down) … > prune trees and ^remove $1
<lose> only (one|two|three|\\d+) (customers?|clients?|members?|orders?|contracts?) in … > keep customers for the long term, with only $1 lost in $3
<keep> THE?(bees|animals|plants|fish|chickens|trees) alive(.*) > care for the $1$2
~<remind> (WHO) (?:of|about) their (appointments?|payments?|deadlines?|dates|medicine|medication|pills)(.*) > remind $1 about their $2$3
<run> after (.+?) (?:which|that|who) (?:escaped|ran away|got out|had escaped) from … > catch $1 that had escaped from $2
~<pour> (beer|wine|drinks|coffee|cocktails)(.*) > serve $1$2
~<wash> the dead(?: and got them ready for .*)?(.*) > prepare the deceased for funerals$1
~<clean> THE?puke(.*) > clean the premises$1
<smell> … (?:before anyone else|early|first)(.*) > detect $1 early$2
<hear> (?:when|if) … (?:sounds|sounded|was|is) wrong(.*) > notice early when $1 was not right$2
~<search> THE?(bags|luggage|people|visitors|cars)(.*) > carry out security checks of $1$2
~<handle> the money of … > manage the finances of $1
<catch> (?:about |over )?(\\w+) (shoplifters|thieves|burglars|fare dodgers)(.*) > catch $1 $2$3
<do> the (?:job|work) of (two|three|2|3) people(.*) > cover the work of $1 positions$2
<bring> (?:some )?order (?:into|in|to) (?:the )?(?:chaos|mess)(?: (?:in|of|with|on) (.+))? > introduce clear structures in $1
~<bring> THE?(shop|company|team|club|business) back on track(.*) > turn the $1 around$2
<put> out fires (?:between|with|when|for) … > resolve urgent problems $1
~<scrub> THE?(pots|pans|floors?|toilets?|tiles|decks?|dishes)(.*) > clean the $1$2
~<peel> (?:about |over |up to )?(\\d+ (?:kilos|kg|kilograms|pounds) of )?(potatoes|vegetables|carrots|onions|fruit)(.*) > prepare $1$2$3
~<chop> … > prepare $1
<haul> … > transport $1
<drag> … > transport $1
<lug> … > transport $1
~<type> THE?(.+?) into (?:the )?(computer|system|excel|database) > enter $1 into the $2
~<type> up … > type up $1
<click> (?:around |through )(?:the |our |new )?(websites?|apps?|pages?|games?|programs?|software) (?:to find|to look for|and looked for|looking for|for) (?:mistakes|errors|bugs|problems) > test $1 for errors
<google> … > research $1
~<phone> (?:around|up) … > contact $1
~<phone> around > make calls
<ring> up … > call $1
<fight> for … > advocate for $1
~<pull> (?:out |up )?(?:the )?weeds(.*) > weed$1
~<rake> (?:up )?(?:the )?leaves(.*) > clear leaves$1
~<babysit> (?:for )?… > look after $1
~<cut> (?:the |short |our |small )?(videos?|films?|clips?|movies?)(.*) > edit $1$2
~<change> (?:the )?(?:diapers|nappies)(.*) > provide personal care$1
~<help> (old people|elderly people|seniors|residents|patients|disabled people|people with disabilities|my grandmother|children|kids) (?:to )?(eat|shower|dress|wash|walk|bathe|get dressed|get up)(.*) > assist $1 with €i$2$3
~<lift> (WHO)(?: out of| into| in) (?:the )?(?:bed|beds|bath|wheelchairs?)(.*) > assist $1 with mobility$2
~<walk> (?:the )?dogs(.*) > walk dogs$1
<stand> at (?:the |our )?(?:fair |trade fair |exhibition )?(?:booth|stand|stall)(.*) > represent the company at the stand$1
~<answer> the same questions (?:again and again|over and over|all day|every day)(.*) > answer recurring questions$1
~<smile> … > welcome guests $1
~<speak> in front of (?:about |over |up to )?(\\d+)(?: people)?(.*) > give talks to audiences of up to $1$2
~<talk> in front of (?:about |over |up to )?(\\d+)(?: people)?(.*) > give talks to audiences of up to $1$2
<open> the doors? (?:at|every morning at) (\\d+)(.*) > open the premises at $1$2
~<decorate> … > decorate $1
~<lend> (.+?) to … > lend $1 to $2
~<tidy> (?:up )?… > tidy $1
~<empty> … > empty $1
~<sweep> … > sweep $1
~<feed> … > feed $1
~<paint> … > paint $1
~<dig> … > dig $1
~<sew> … > sew $1
~<iron> … > iron $1
~<sing> … > sing $1
~<read> (.+?) (?:to|for) … > read $1 to $2
~<play> … > play $1
~<build> … > build $1
~<sharpen> … > sharpen $1
~<wrap> … > wrap $1
~<stop> … > stop $1
<hide> the (?:mistakes|errors|bugs|problems) (?:of|in) … (?:from|until) … > keep $1 usable while errors were fixed
~<wash> THE?(car|cars|windows?|clothes|towels|dishes|floors?|dogs?|vans|trucks|buses|trains|vegetables|laundry|bed linen|sheets)(.*) > wash $1$2
<ring> the bells?(.*) > ring the bell$1
~<reach> … > reach $1
~<rescue> … > rescue $1
~<save> (.+?) from … > save $1 from $2`;
  const LINES = LINES_SRC.trim().split('\n').map(l => {
    const soft = l[0] === '~', [a, b] = l.slice(soft ? 1 : 0).split(' > ');
    const re = a.replace(/THEboss/g, '(?:the |my |our )?(?:boss|manager|chef|owner)').replace(/THE\??(\(?WHO)/g, '$1').replace(/<(\w+)(\[sz\]e)?>/g, (_, v, z) => z ? `(?:organi[sz]e[sd]?|organi[sz]ing)` : forms(v)).replace(/THE\?/g, THE).replace(/THE(?=[a-z])/g, THE).replace(/THE /g, '(?:the |our |my )?').replace(/WHO/g, WHO + (/WHOwho/.test(a) ? ' ' : '')).replace(/…/g, '(.+?)');
    return [new RegExp(`^${re}$`, 'i'), b, soft, / and |,\?/.test(a)];
  });
  const OWN = new Map(); for (const v of new Set([...LINES_SRC.matchAll(/^~?<(\w+)>/gm)].map(m => m[1]))) for (const f of [v, past(v), third(v), ing(v), PART[v]]) if (f) OWN.set(f, v); const base = w => OWN.get(w.toLowerCase()) || V.get(w.toLowerCase());
  const START = /^(?:(?:i|we) (?:also |often |always |usually |sometimes |even |just )?|my (?:job|task|duty|work|role) (?:was|is) (?:also )?to |i (?:had|have) to |i (?:was|am) (?:the one|responsible) (?:who|for) )/i;
  const clean = t => t.replace(/\b(?:the )?old folks\b/gi, 'elderly people').replace(/\bold people\b/gi, 'elderly people').replace(/\bfolks\b/gi, 'people').replace(/\bkids\b/gi, 'children').replace(/\bmy boss\b/gi, 'the manager').replace(/\b(?:the|our) boss\b/gi, 'the manager').replace(/\bmy (?=colleagues\b)/gi, '').replace(/\bmy colleague\b/gi, 'a colleague').replace(/\bguys\b/gi, 'colleagues').replace(/\b(?:stuff|things)\b/gi, 'items').replace(/\bwalkie talkie\b/gi, 'radio').replace(/ {2,}/g, ' ').trim();
  // one part of the sentence, in the simple form; '' when no line fits
  function part(t, all, whole) { for (const [re, to, soft, joint] of LINES) { const m = (all || !soft) && (joint || !whole) && t.match(re); if (m) return to.replace(/€p\$(\d)/g, (_, n) => /s$/.test(m[n]) || /^(?:insurance)$/.test(m[n]) ? m[n] : m[n] + 's').replace(/€i(\w+) ?\$|€i\$(\d)/g, (_, a, n) => ing(m[n].replace(/^get /i, '').trim())).replace(/€(\d)/g, (_, n) => V.get(m[n].toLowerCase()) || m[n].replace(/ing$/, '')).replace(/\$(\d)/g, (_, n) => m[n] ?? '').replace(/ for \s*$| in \s*$/, '').replace(/ {2,}/g, ' ').replace(/ ,/g, ',').trim(); } return ''; }
  const isPast = w => { const b = base(w); return !!b && (past(b) === w.toLowerCase() || /ed$/i.test(w)); }, verb = (w, was) => { const b = base(w); return b && (was ? past(b) === w.toLowerCase() : b === w.toLowerCase()); };
  const verbs = (s, was) => s.replace(/^\w+|\^\w+/g, w => { w = w.replace('^', ''); const b = base(w) || w; return was ? b === 'be' ? 'was' : past(b) : w; });
  // the whole sentence; null when nothing in it is unusual
  function line(raw, now, soft) {
    let t = raw.trim().replace(/[.!]+$/, ''); if (/\n|\[|\*\*/.test(t) || t.split(' ').length > 40) return null; let time = ''; t = t.replace(/^((?:every|each) (?:\w+ )?(?:day|morning|evening|night|week|month|friday|monday|tuesday|wednesday|thursday|saturday|sunday|weekend|year|summer|winter)),? (?=i |we )/i, (m, a) => { time = ' ' + a.toLowerCase().replace(/(?:mon|tues|wednes|thurs|fri|satur|sun)day/, x => x[0].toUpperCase() + x.slice(1)); return ''; });
    const had = START.test(t); t = t.replace(START, ''); const w = t.match(/^[a-z]+/i)?.[0] || '', was = had && !isPast(w) ? !now : isPast(w) || /^(?:was|were)$/i.test(w); if (!w || !(base(w) || /^(?:was|am|were|had|have)$/i.test(w))) return null;
    // parts: "folded shirts and put them on the shelves"
    const bits = [], join = []; let rest = t; for (const m of [...t.matchAll(/(,? and then |,? and |, then |, )(?:(?:i|we) )?(?=([a-z]+))/gi)]) { const at = m.index - (t.length - rest.length); if (at < 3 || !verb(m[2], isPast(w) || /^was$/i.test(w))) continue; bits.push(rest.slice(0, at)); join.push(m[1]); rest = rest.slice(at + m[0].length); } bits.push(rest);
    const all = part(t, soft, bits.length > 1), out = all ? [all] : bits.map(b => part(b, soft)); const duty = /^(?:my (?:job|task|duty|work|role) (?:was|is)|i (?:had|have) to )/i.test(raw.trim()) && was && !isPast(w); if (!out.some(Boolean) && !(duty && soft)) return null; if (!all) bits.forEach((b, i) => { out[i] ||= part(b, true); });
    // "them" at the end of the first part has to stay clear; "and we sold twice as much" is a result
    const src = all ? [t] : bits, done = src.map((s, i) => out[i] ? verbs(out[i], was) : clean(duty ? verbs(s, was) : s)); let x = done[0]; done.slice(1).forEach((d, i) => { x += (join[i].includes(',') && !/and/.test(join[i]) ? ', ' : ' and ') + d; });
    x = clean(x).replace(/\b(german|english|french|spanish|arabic|turkish|italian|polish|russian)\b/g, cap) + time; x = x.replace(/,? and we sold (twice|three times) as (?:much|many) (\w+)$/i, (m, k, y) => `, ${k === 'twice' ? 'doubling' : 'tripling'} ${y.replace(/s$/, '')} sales`).replace(/\b(\w+), \1\b/g, '$1');
    return cap(x);
  }
  return { line, part };
})();
