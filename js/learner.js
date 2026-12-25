// Typical slips of people who write English as a second language, above all in applications: "I am working here since 2019",
// "I am used to work under pressure". Rules only, no AI. One rule works on the result of the one before.
const Learner = (() => {
  const set = s => new Set(s.split(' ')), N = '(?:\\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|several|many|some|a few|a)', SPAN = '(?:years?|months?|weeks?|days?|hours?)', NAME = '(?:English|German|French|Spanish|Italian|Turkish|Arabic|Russian|Polish|Portuguese|Dutch|Chinese|Hindi|Urdu|Bengali|Ukrainian|Romanian|Greek)';
  const PEOPLE = 'customers|clients|guests|patients|visitors|people|colleagues|children|students|residents|passengers|users|employees|boss|manager|team|chef|supervisor|teacher|company|client|customer|guest|patient|colleague|police|supplier|suppliers';
  const base = w => { const v = Improve.V.get(w.toLowerCase()); if (v) return v; const m = w.toLowerCase().match(/^(.{2,}?)(?:(.)\2)?(ing|ed|s)$/); return ''; }, isBase = w => Improve.V.get(w) === w || /^(?:be|do|go|have|become|understand|know|think|feel|see|hear|believe|hope|enjoy|like|love|meet|live)$/.test(w);
  const ing = w => /ie$/.test(w) ? w.slice(0, -2) + 'ying' : /[^eoy]e$/.test(w) && w !== 'be' ? w.slice(0, -1) + 'ing' : /^(?:get|set|put|cut|run|plan|stop|win|sit|swim|begin|let|hit|shop|ship|chat|trim|fit|drop|swap|dig|wrap|grab|control|refer|prefer|transfer|submit|commit|admit|permit)$/.test(w) ? w + w.at(-1) + 'ing' : w + 'ing';
  const fromIng = w => { w = w.toLowerCase(); if (/^(?:bring|sing|king|ring|spring|string|swing|thing|wing|nothing|something|anything|everything|during|morning|evening|building|training|meeting|cleaning|marketing|engineering|accounting|banking|nursing|housekeeping|catering|programming|planning|testing|consulting|manufacturing|packaging|shipping|recruiting|advertising|purchasing|controlling|gardening|teaching|learning|reading|writing|pending|outstanding|existing|remaining|leading|growing|changing|demanding|ongoing|working|varying|differing|living|incoming|outgoing|upcoming|passing|competing)$/.test(w)) return ''; return base(w); };
  const third = w => w === 'have' ? 'has' : w === 'be' ? 'is' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(?:s|x|z|ch|sh|o)$/.test(w) ? w + 'es' : w + 's';
  const LONG = 'working|living|learning|studying|speaking|using|teaching|playing|managing|leading|driving|cooking|selling|cleaning|training|supporting|helping|programming|volunteering|staying|attending|doing|looking after|taking care', FREE = 'work|working|worked|works|learn|learned|learning|adapt|adapting|speak|write|type|solve|act|react|drive|think|communicate|organise|organize|plan|cook|answer|respond|deliver|handle|finish|help|clean|read|understand|calculate';
  const LY = { careful: 'carefully', independent: 'independently', quick: 'quickly', easy: 'easily', good: 'well', reliable: 'reliably', precise: 'precisely', exact: 'exactly', efficient: 'efficiently', effective: 'effectively', professional: 'professionally', responsible: 'responsibly', accurate: 'accurately', safe: 'safely', fluent: 'fluently', perfect: 'perfectly', correct: 'correctly', polite: 'politely', friendly: 'in a friendly way', calm: 'calmly', clear: 'clearly', systematic: 'systematically', structured: 'in a structured way', autonomous: 'independently', conscientious: 'conscientiously', punctual: 'punctually', successful: 'successfully' };
  const WANT = set('improve learn become develop gain show find join apply make do get have meet be know see understand become grow start continue change work study help prove build earn achieve expand increase deepen move leave support travel contribute offer bring give take use write speak ask tell thank introduce present'), NOUNY = set('work help change support start use offer study increase build show leave travel move ask');
  const JOB = 'cleaning lady|waiter|waitress|cook|chef|driver|cleaner|cashier|nurse|teacher|receptionist|student|trainee|apprentice|volunteer|manager|assistant|salesperson|salesman|saleswoman|seller|baker|mechanic|electrician|plumber|carpenter|painter|gardener|kitchen helper|helper|housekeeper|caregiver|babysitter|courier|postman|warehouse worker|worker|barista|bartender|hairdresser|tailor|butcher|security guard|engineer|developer|programmer|designer|accountant|secretary|translator|photographer|team leader|supervisor|freelancer|intern|consultant|technician';
  // word / small words that do not belong to it / the right one / only before these words
  const ME = '(?:the|a|an|my|your|our|his|her|their|this|it|me|him|them|us|all|new|people|customers|children|patients|guests|\\w+ing)\\b';
  const PAIRS = `trust(?:s|ed|ing)? / to|in / - / me|him|her|us|them|my|our|your|the
handl(?:e|es|ed|ing) / with / - / (?!me\\b)\\w+
look(?:s|ed|ing)? forward / for|of|on / to
in charge / for|with|from|to / of
aware|capable|proud|fond / for|with|from|about|on|to / of
full / with|from / of / the|people|energy|ideas|motivation|life|joy
accustomed|dedicated|committed|allergic|loyal / with|of|on|for / to
satisfied|pleased|familiar / of|from|on|about / with
interested|fluent / on|for|of|about|to|at / in
responsible / of|about|on|from|to|in|with / for / ME|orders|cleaning|cooking|quality|safety|sales|staff
famous / of|about|on|from / for
different / of|with / from
curious|worried|excited|enthusiastic / of|on|from|with / about
good|excellent|brilliant|bad / on / at / \\w+ing|languages|maths|sports?|computers?
depends?|depended|rely|relies|relied|concentrat(?:e|es|ed|ing)|focus(?:es|ing)?|insist(?:s|ed)? / from|to|at / on
belong(?:s|ed)?|listen(?:s|ed|ing)? / on|of|at / to
appl(?:y|ied|ying) / on|at|by / for / the job|the position|this|a job|a position|the post|jobs
wait(?:s|ed|ing)? / on|at|to / for / you|your|my|an? (?:answer|reply)
search(?:ed|es|ing)? / after|on / for
participat(?:e|ed|es|ing) / on|at|to|of / in
speciali[sz](?:e|ed|es|ing)|succeed(?:ed|s)? / on|at|to|of / in
dealt|dealing|cope|coping / about|of|to / with
consist(?:s|ed)? / from|on|with|by|out of / of
graduated? / of|at|in / from / (?:the |a )?(?:university|college|school|high school|University|College|High School)
suffer(?:s|ed|ing)? / of|on / from
reason|passion|talent / of|about|on|to / for / ME|cooking|music|art|languages
knowledge / over|from / of
proof|lack / in|from|about|on / of
access / of|on|about / to / ME|detail|details|problems
influence|effect|impact / to|for|over|at / on / ME|sales
apologi[sz](?:e|ed) / about|of / for
near / from|of|by|to / - / my|your|the|our|a`.split('\n').map(l => { const [w, bad, good, next = ''] = l.split(' / ').map(x => x.trim()); return [new RegExp(`\\b(${w}) (?:${bad})(?= ${next ? `(?:${next.replace('ME', ME)})(?!\\w)` : '\\S'})`, 'gi'), good !== '-' ? `$1 ${good}` : '$1', 'Small word']; });
  // whole turns of phrase
  const many = w => ({ person: 'people', child: 'children', man: 'men', woman: 'women' }[w] || (/[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : /(?:s|x|z|ch|sh)$/.test(w) ? w + 'es' : w + 's'));
  const PART = { woke: 'woken', broke: 'broken', took: 'taken', gave: 'given', wrote: 'written', spoke: 'spoken', drove: 'driven', chose: 'chosen', began: 'begun', went: 'gone', did: 'done', saw: 'seen', came: 'come', knew: 'known', grew: 'grown', ate: 'eaten', forgot: 'forgotten', became: 'become', ran: 'run', flew: 'flown' };
  const TURNS = `happy about an answer > happy to receive an answer
(glad|happy|pleased) when you (invite|give|call|contact|offer|let|send) > $1 if you $2
(learn|solve|understand|do|finish|find|make) (very )?quick (?=(?:new|the|a|my|all|things|tasks|problems|solutions)\\b) > $1 $2quickly 
(have|has|had) been (always|often|never|also) > $1 $2 been
(drink|eat|smoke|speak|have|need) not (alcohol|meat|cigarettes|German|English|much|any) > don't $1 $2
(searching|looking|search|look) for a work > $1 for a job
increase(d)? (?:the |our )?sells > increase$1 sales
(?:the|our|my) sells > the sales
relations? (?:to|with) my (old|former|last) (boss|colleagues|manager|employer) > a good relationship with my $1 $2
(?:big|high|strong|much) stress > pressure
big pressure > pressure
have not all (?=(?:the|my)? ?documents|certificates|papers) > do not have all 
dream(?:ing)? to (be|become|work|have|open|start) > dream of €g$1
confident to (work|use|speak|lead|do|handle|manage) > confident €g$1
prefer (\\w+ing) ((?:in|at|with|on|for) (?:the |a |my )?\\w+) (?:more )?than > prefer $1 $2 to
learned many from > learned a lot from
learn many from > learn a lot from
learned much from > learned a lot from
(produced|made|cooked|served|sold|cleaned|packed|checked|received|answered|delivered) every (day|week|hour|month) (\\d+ \\w+) > $1 $3 every $2
(have|has) (?:any )?question(?=[.,;]|$) > $1 questions
have question > have questions
[Mm]e and my (team|colleagues?|wife|husband|friends?|brother|sister|boss|family) was > My $1 and I were
[Mm]e and my (team|colleagues?|wife|husband|friends?|brother|sister|boss|family) (?!was|were) > My $1 and I 
(served|cleaned|managed|organised|cooked|prepared|handled|did|ran|led) alone (the|my|our|all) (\\w+)(?=[.,;]|$| (?:and|in|of)\\b) > $1 $2 $3 alone
family of (farmer|doctor|teacher|baker|cook|craftsman|worker) > family of $1s
of march(?=[.,;]|$| (?:20|I)) > of March
(am|very|really|also) interest(?=[.,;!]|$) > $1 interested
(be|am|become|became|was) (?:a )?part from > $1 part of
(introduce|present|develop|improve) me (soon|personally|in person) > $1 myself $2
cut(ting)? hairs > cut$1 hair
wash(ing|ed)? hairs > wash$1 hair
(make|makes|made|making|do|did|doing) a (very )?(good|great|perfect|bad) work > $1 $2$3 work
made a (very )?(good|great|perfect|bad) job > did a $1$2 job
([Mm]y) chief (?=(?:told|said|was|is|gave|trusted|always|and)\\b) > $1 boss 
(love|like|loves|enjoy|protect) the (nature|animals|music|children|sports?|life)(?=[.,;]|$| (?:and|very|a lot)\\b) > $1 $2
(can|could|will|would|must|should) be (start|work|help|come|do|speak|drive|learn|make|go|give|take|join|begin|clean|cook) > $1 $2
(am|was|are|is) using to ([a-z]+) > $1 used to €g$2
near of (?=(?:your|my|the|our|this)\\b) > close to 
(to|and|also|I) help to (the|our|old|sick|elderly) (patients|customers|guests|people|residents|children|colleagues|clients|team|doctors|nurses) > $1 help $2 $3
help(ed|ing)? to (my|his|her|our) (father|mother|parents|brother|sister|uncle|aunt|friend|friends|husband|wife|family|son|daughter|neighbours?|neighbors?|grandmother|grandfather) > help$1 $2 $3
the salary was (?:very |too )?(?:few|less|little|small) > the salary was too low
because of the salary was > because the salary was
(clean|cleaned|cooked|helped|served|sold|washed|repaired|like|love|met|know|teach|taught|told|gave|showed) (?:to )?they(?=[.,;]|$| (?:every|with|in|and|how|the|a|how)\\b) > $1 them
(help|helped|gave|told|showed|taught|asked|called|let|trust|trusted|like|love) (?:to )?he(?=[.,;]|$) > $1 him
(give|gave|help|helped|told|tell|asked|taught|showed|invite|invited|let) (?:to )?I(?=[.,;]|$) > $1 me
(give|show|tell|offer|send) to (me|him|her|them|us) > $1 $2
(reading|swimming|cooking|running|dancing|travelling|travel|cycling|football|music) and to (travel|read|swim|cook|run|dance|play|draw|paint|sing) > $1 and €g$2
near by(?=[.,;]|$| (?:and|the)\\b) > nearby
(am|always|arrived?|came|come|delivered?|be|was|were|done|finish|finished|started|start|there|paid) (?:in|at) time(?=[.,;]|$) > $1 on time
a cooperation with > working with
(good|successful|long|fruitful) cooperation(?=[.,;]|$) > $1 collaboration
make (?=a (?:very )?(?:good|great|perfect|bad) job\\b) > do 
every (evening|morning|day|week|month|year|time|weekend|night)s > every $1
(heavy|new|good|different|many|difficult|important|interesting|all) thing(?=[.,;]|$| (?:and|in|at|about|with|that|to|from|for)\\b) > $1 things
(need|want|offer|give|get) a help > $1 help
an? big number of > a large number of
an? big amount of > a large amount of
big (?:quantity|quantities) of > large quantities of
am (here|there|in Germany|in Austria|in Switzerland|in England|at this company|with this company) since > have been $1 since
([Ii]) (am|'m) agreed (?:with|to|for) > $1 agree to
on next (day|week|month|year) > next $1
meet us (?=(?:soon|in|at|for|and)\\b) > meet 
(all|whole) the day > all day
work by you > work for you
(did|do|made|had|have) (many|some|a lot of|several) (?:different )?works? (?=(?:in|before|at|during)\\b) > $1 $2 different jobs 
(want|like|wanted) to thank for > $1 to thank you for
because its (?=(?:near|close|a|an|the|very|not|my|important|good|easy|more|always|so|too|possible|really)\\b) > because it's 
(that|think|and|but|if|when|so|as|where) its (?=(?:near|a|an|the|very|not|my|important|easy|always|so|too|possible|really|good for|hard)\\b) > $1 it's 
(know|knowing|use|using|speak|understand|do|did|cook|clean|write|read|work|worked)((?: (?!was|is|were|are|and|or)[\\w'’-]+){1,5}) (very |really |quite )?good(?=[.,;]|$| (?:and|but|because)\\b) > $1$2 $3well
am knowing > know
([Ii])n last (two|three|four|five|six|ten|few|\\d+) (years|months|weeks|days) > $1n the last $2 $3
for last (two|three|four|five|six|ten|few|\\d+) (years|months|weeks|days) > for the last $1 $2
[Ss]ince last (two|three|four|five|six|ten|few|\\d+) (years|months|weeks|days) > for the last $1 $2
from last (two|three|four|five|six|ten|few|\\d+) (years|months|weeks|days) > for the last $1 $2
past (two|three|four|five|six|ten|few|\\d+) (years|months) I > for the past $1 $2 I
make (customers|guests|people|clients|everyone|them) happies > make $1 happy
with this (email|e-mail|letter|message) my (documents|application|CV|certificates|resume) > my $2 with this $1
full[- ]time work(?=[.,;]|$) > full-time job
a full[- ]time work > a full-time job
a part[- ]time work > a part-time job
(job|work|position) beside(?=[.,;]|$) > $1 on the side
in charge to ([a-z]+) > in charge of €g$1
enjoy it to > enjoy
(love|like|hate) it to > $1 to
(big|deep|strong) thanks > many thanks
the (training|apprenticeship|course) for (nurse|cook|electrician|mechanic|hairdresser|driver) > the $1 as a $2
learning for (nurse|cook|electrician|mechanic|hairdresser|driver) > training as a $1
study(ing)? for (nurse|teacher|engineer|doctor|architect) > train$1 as a $2
(\\w+) is (my|the|our) best place for me to > $1 is the best place for me to
(is|are|was) (best|perfect|ideal|right) (place|company|job|team|opportunity|choice|person)(?= (?:for|to)\\b) > $1 the $2 $3
the contact with (tourist|customer|guest|client|patient|colleague|child) > the contact with $1s
with (tourist|customer|guest|client|patient|colleague|employee|supplier)(?=[.,;]|$| (?:and|in|at|on|from)\\b) > with $1s
(experience|expectation|requirement|expectancy) of (?=your company) > $1 of 
(fulfil|fulfill|meet|satisfy) your (expectation|requirement|need|demand) > $1 your $2s
(customers|people|guests|clients|patients) (?:of|with) different (country|nation|culture|age) > $1 from different $2s
from different (country|nation|culture|department|age|company)(?=[.,;]|$| (?:and|in)\\b) > from different $1s
(different|many|(?:from|with|in|of|to|and) other|several|some|various) (country|company|city|activity|factory|family|duty|responsibility|ability|possibility|opportunity|difficulty|language|task|job|project|place|team|customer|department|field|area|topic|tool|machine|problem|idea|skill|course|question|store|shop|hotel|restaurant|school|office|person|child|man|woman)(?=[.,;]|$| (?:and|in|at|on|with|for|like|from|where|because|to|such|during|before|every)\\b) > $1 %$2
always (?:be )?in the time > always on time
(be|am|is|was|come|came|arrive|arrived) punctual(?=[.,;]|$) > $1 on time
until to (?=(?:now|today|\\w+day|\\d)\\b) > until 
till now I (?:am|work) > so far I have
one of (?:the )?best (company|hotel|restaurant|school|employee|worker|student|cook|driver)(?=[.,;]|$| (?:in|of|and)\\b) > one of the best %$1
one of (my|the|our|your) (?:big|great)?(?:est)? ?(strength|weakness|goal|duty|task|hobby|responsibility|customer|colleague|reason|advantage)(?=[.,;]|$| (?:is|was|and)\\b) > one of $1 %$2
(search|searching|looking) (an?|the) (?=(?:new |good |permanent )?(?:job|cook|driver|waiter|waitress|cleaner|nurse|position|chance|employee|worker|person|flat|apartment|company)\\b) > $1 for $2 
am (\\d\\d) years(?=[.,;]|$| and\\b) > am $1 years old
too less > too low
(feel|felt|feels) me (?=(?:very|good|well|comfortable|at|like|happy|ready|safe)\\b) > $1 
a person very (\\w+) > a very $1 person
(am|was) a person (reliable|organi[sz]ed|responsible|friendly|calm|honest|motivated|punctual) > $1 a $2 person
Its (?=(?:important|an?|not|very|my|possible|easy|good|nice|hard|difficult|clear|been|great|no)\\b) > It's 
(good|basic|excellent|great|strong) (computer|language|communication|social|organi[sz]ational|technical|cooking|driving|leadership|people) skill(?=[.,;]|$| (?:and|in|with|for)\\b) > $1 $2 skills
(\\d{1,2}) of (January|February|March|April|May|June|July|August|September|October|November|December) > $1 $2
([Ww]hen|[Aa]s soon as|[Aa]fter|[Uu]ntil|[Bb]efore) (I|you|we|they) will have > $1 $2 have
([Ww]hen|[Aa]s soon as|[Aa]fter|[Uu]ntil|[Bb]efore) (I|you|we|they) will (?=(?:finish|get|start|come|go|work|begin|receive|arrive|need|know|complete)\\b) > $1 $2 
(came|come|coming|was|am|is|arrive|arrived|be) to (late|early) > $1 too $2
(was|is|are|were) to (much|many|long|hard|fast|big|expensive|slow|small|far)(?=[.,;]|$| (?:for|and|but|to)\\b) > $1 too $2
(compliments?|praise|feedback|certificate|letter|positive reviews|good reviews|reference|tips|recommendation) of (the|my|our) (boss|guests|customers|manager|clients|supervisor|colleagues|patients|employer|chef|teacher) > $1 from $2 $3
(I|We|we) (?:am|are) (live|work|speak|have|want|need|like|know|understand|think|hope|love|come|study|learn|apply|believe) > $1 $2
(cooked|played|sold|cleaned|managed|organised|organized|spoke|learned|handled|treated|paid|worked|integrated|adapted) (very )?good(?=[.,;]|$| (?:and|but|with)\\b) > $1 $2well
(moved|move|came|come|went|go|travelled|traveled|returned|return) in (Germany|Austria|Switzerland|England|Europe|France|Italy|Spain|Berlin|Hamburg|Munich|Cologne|Frankfurt|London|Vienna|Dhaka|Bangladesh|India|Turkey|Poland) > $1 to $2
with (?:a )?(good|very good|best|great) (?:note|notes) > with $1 grades
(good|very good|best|bad) notes(?=[.,;]|$| (?:in|at)\\b) > $1 grades
when it is stress > when it is stressful
(it is|it was|is|was|be) (very |too |sometimes )?stress(?=[.,;]|$| (?:and|but|in|at)\\b) > $1 $2stressful
in (?:the )?logistic > in logistics
of mathematic > of mathematics
in (?:the )?(?:gastronomy|gastronomie)(?: branch| sector)? > in the restaurant business
(have|had|has) not (?:a )?(problems?|experience|fear|time|children|idea|car|work|job|chance) > $1 no $2
(am|was|very|really|so) exited > $1 excited
available (for .{2,30}) every ?time > available $1 at any time
available every ?time > available at any time
(reach|call|contact) me every ?time > $1 me at any time
[Ss]ince (my|the) (\\w+) I work > since $1 $2 I have worked
without work > unemployed
(work|worked|working|job|experience|cook|employed|started) in (bakery|restaurant|hotel|supermarket|factory|warehouse|kitchen|office|shop|company|bank|call cent(?:er|re))(?=[.,;]|$| (?:as|for|where|and|since|from)\\b)(?! kitchen) > $1 in a $2
(?:in|at) night shift > on the night shift
with fun > with pleasure
have fun (?:at|on|by|in) (?:the )?work > enjoy my work
work (?:gives|makes) (?:me )?fun > work is fun
([Mm]y|[Tt]he|[Tt]his) (job|work) (?:gives|gave|makes|made) (?:me )?(?:a lot of |much |big |great )?(?:fun|joy) > $1 $2 is fun
become (?:a |an )?(?:answer|reply|call|chance|job|invitation|email)(?= (?:from|in|as)\\b|[.,;]|$) > get a reply
I became (?:a |an )(certificate|job|chance|contract|present|letter|call|bonus) > I got a $1
meet you soon > meeting you soon
(\\w+) and etc > $1, etc
and etc > etc
and so on and so on > and so on
an? advices? > some advice
an? informations?(?! (?:technolog|system|desk|security|science|management|point|session|cent)) > some information
an? furniture > some furniture
an? equipments? > some equipment
the most of (?=(?:my|our|the|all)\\b) > most of 
the most of > most
in the most (?=(?:cases|times|companies)\\b) > in most 
at the most > at most
([Tt])he next days > $1he next few days
in few (days|weeks|months|years|minutes) > in a few $1
since few (days|weeks|months|years) > for a few $1
(after|before|within|for) few (days|weeks|months|years|minutes|hours) > $1 a few $2
[Ww]ithin of > within
(during|while) (?:the )?all (?:the )?(day|week|time|year) > all $2
the whole days > all day
the whole time long > the whole time
(work|worked|busy|there|on my feet|standing|stand) all time > $1 all the time
one day in the week > one day a week
(once|twice|\\w+ times|\\w+ days|\\w+ hours) (?:in|on|by|at) (?:the|a) (week|day|month|year) > $1 a $2
(\\d+|two|three|four|five|six|seven|eight) time (?:a|per|in the) (week|day|month|year) > $1 times a $2
(\\d+|two|three|four|five|six|seven|eight) hours (?:in|on) (?:the|a) (day|week) > $1 hours a $2
learne?d fastly > learned fast
fastly > quickly
hardly working > hard-working
(and|but) me (?=(?:live|work|have|are|moved|worked|were|started|came|decided|like|want|do)\\b) > $1 I 
[Mm]e and my (\\w+) (?=(?:live|work|have|are|moved|worked|were|started|came|decided|like|want|do)\\b) > My $1 and I 
(have|had|need|bring|use|opened|started|launched) an? own > $1 my own
an own > their own
in (this|your|the|my) branch(?=[.,;]|$| (?:before|yet|for|since|and|because)\\b) > in $1 field
which I can (do|use|make|sell|see|read) it > which I can $1
that I can (do|use|make|sell|see|read) it (?=(?:in|at|on|from|every)\\b) > that I can $1 
has learne?d (me|us|him|her) > has taught $1
have learne?d (me|us|him|her) > have taught $1
learne?d (me|us|him|her) (?=(?:how|to|a|the|many|that|everything|new)\\b) > taught $1 
learns (me|us|him|her) (?=(?:how|to|a|the|many|that)\\b) > teaches $1 
(easy|hard|difficult|important|possible|new|necessary|problem|challenge|pleasure) to me(?=[.,;]|$| (?:to|and|because|that)\\b) > $1 for me
(employed|worked|work|lived|studied|there|trained|stayed) ((?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|many) (?:years?|months?|weeks?)) long > $1 for $2
for (apply|support|earn|work|start|learn|become|improve) (?=(?:to|for|my|the|as|in|at|money|a|with)\\b(?! purposes)) > to $1 
(I|we|he|she|they|We|He|She|They) (always|often|never|usually|also|sometimes|already) (was|am|were|is|are) > $1 $3 $2
^The last years > In recent years
the last years I > in recent years I
(have|has|had) one (kids|childs|children|daughters|sons|years) > $1 one child
a lot of patient(?= (?:with|and|for)\\b|[.,;]|$) > a lot of patience
(have|need|with|much|more|enough) patient(?= (?:with|and|for)\\b|[.,;]|$) > $1 patience
in team(?=[.;]|$| (?:is|and|with|was|or|but|because)\\b) > in a team
in (?:a )?group work > in a group
until late night > until late at night
because of (the|my|our) (\\w+) (?=(?:closed|moved|was|were|had|is|has|died|left|stopped|went|got|did|does|wanted)\\b) > because $1 $2 
am working hard(?=, | and (?:honest|friendly|reliable|punctual)) > am hard-working
at the school I > at school I
At the school I > At school I
not regret(?=[.,;!]|$) > not regret it
I write you > I am writing to you
I write to you > I am writing to you
I write (?=(?:because|regarding|for)\\b) > I am writing 
I'm write > I'm writing
[Hh]ow you can see > As you can see
(am|very|really|also) interest (?=(?:in|to)\\b) > $1 interested 
full motivated > highly motivated
can (?=(?:(?:very )?(?:good|fluent)|a little|a bit|some) (?:English|German|French|Spanish|Arabic|Turkish|Russian)\\b) > speak 
can (?=(?:English|German|French|Spanish|Arabic|Turkish|Russian)(?: and|[.,;]|$)) > speak 
I (?:would|will) very like > I would very much like
(I|we|We) very (like|love|want|enjoy|appreciate|hope) > $1 really $2
(sure|think|know|believe|hope|convinced|mean|said|says|means|shows?|showed|clear|important|glad|happy|so|told me|feel|noticed), that > $1 that
an other > another
[Tt]he both > both
[Ee]very time when > whenever
[Ii]n (?:the )?same time > at the same time
[Aa]t same time > at the same time
at (?:the )?phone(?=[.,;]|$| (?:and|with|to)\\b) > on the phone
(answer|answered|answering|speak|talk|talked|spoke) (?:at|in|with) (?:the )?(?:tele)?phone > $1 on the phone
(go|went|going|drive|drove|come|came) to home > $1 home
until end of > until the end of
[Aa]t end of > at the end of
[Aa]t beginning of > at the beginning of
[Ii]n (?:the )?beginning of (?=(?:my|the|this|19|20|\\w+day)\\b) > at the beginning of 
from beginning > from the beginning
(?:how|so) (fast|soon|good|quick|quickly|well|early|much) (?:as|like) possible > as $1 as possible
(two|three|four|five|six|\\d+)[- ]years (contract|apprenticeship|training|course|degree|programme|program|education|study|studies) > $1-year $2
(two|three|four|five|six|\\d+)[- ]months (contract|apprenticeship|training|course|programme|program|internship|trial) > $1-month $2
(two|three|four|five|six|\\d+)[- ]weeks (training|course|programme|program|internship|trial) > $1-week $2
a half year > half a year
one and half years? > one and a half years
(two|three|four|five) and half years? > $1 and a half years
one half year > half a year
ago,? I have (\\w+ed) > ago I $1
(don't|do not) can > can't
(doesn't|does not) can > can't
(didn't|did not) can > couldn't
I no have > I do not have
I no speak > I do not speak
(I|we|they|We|They|you) not (have|speak|know|want|like|need|work|understand|think|smoke|drink|mind) > $1 do not $2
(he|she|it|He|She|It) not (have|speak|know|want|like|need|work|understand|think) > $1 does not $2
is depends? (?:of|on|from) > depends on
[Tt]here have (many|some|a lot|no|several) > there are $1
[Tt]here has (many|some|a lot|several) > there are $1
[Tt]here has (a|an|no) > there is $1
[Ii]t has (many|a lot of) (customers|people|guests|tasks) (?=(?:in|at|on|every)\\b) > there are $1 $2 
am having (?=(?:\\d|a (?!problem|good time|break|great time)|an|good|great|experience|knowledge|more|over|two|three|four|five|the|very)) > have 
am wanting to > want to
am needing > need
am liking > like
am owning > own
am belonging to > belong to
am believing > believe
am thinking that > think that
(?:am|stand|stay|be) (?:gladly )?(?:to|at|in) your disposal > am available
[Ww]ith (?:friendly|kind|best) greetings > Kind regards
[Ff]riendly greetings > Kind regards
[Ww]ith (?:friendly|kind) regards > Kind regards
[Ww]ith (?:lovely|dear) greetings > Kind regards
[Tt]hank you for your attention and (?:I )?wait for > Thank you for your attention. I look forward to
[Tt]hanks? (?:you )?(?:in )?before(?=[.,;!]|$) > thank you in advance
Thanks you > Thank you
thanks you > thank you
(?:in|with) hope (?:for|of|on) (?:a )?(positive|good|quick) (?:answer|reply) > I hope to hear from you soon
[Hh]oping for (?:a )?positive answer > I hope to hear from you soon
get to know you personally > meet you in person
know you personally > meet you in person
(would like|like|want|love) to know you(?=[.,;]|$| (?:in|and)\\b) > $1 to meet you
(looking|look) forward (?:for|to) your positive > $1 forward to your
interested (?:for|on|to) (?:the|this|your) (job|position|vacancy|offer) > interested in the $1
the job (?:like|for) an? (?=\\w+) > the job as a 
job of (assistant|driver|cook|cleaner|waiter|waitress|nurse|cashier|manager|receptionist|secretary|teacher) > job of $1
position (?:like|for) an? > position as a
(good|better|best) in (mathematics|maths|physics|school|computers?|computer work|drawing|communication|teamwork|team work|kitchen work) > $1 at $2
with (difficult|angry|elderly|sick|new|old|young|disabled|foreign|international|different|happy|rude|small|important) (customer|guest|client|patient|colleague|student|visitor)(?=[.,;]|$| (?:and|in|on|at|or|too)\\b) > with $1 $2s
(for|help|serve|served|helped|serving|helping) (difficult|elderly|sick|new|old|young|disabled|foreign|international|different) (customer|guest|client|patient|student|visitor)(?=[.,;]|$| (?:and|in|on|at|or|with|to)\\b) > $1 $2 $3s
(?:in|on) (?:the )?public transports? > by public transport
with public transports? > by public transport
take care (?:for|about|on) > take care of
taking care (?:for|about|on) > taking care of
took care (?:for|about|on) > took care of
look after of > look after
looked after of > looked after
part of (?:the|a) team player > team player
(?:made|did) (?:the )?cash ?desk > worked at the cash desk
make (?:the )?cash > handle cash
(sit|sat|work|worked) (?:at|on|in) (?:the )?cash(?=[.,;]|$| (?:and|in|at|of|desk)\\b)(?! desk) > $1 at the cash desk
make the cleaning > do the cleaning
made the cleaning > did the cleaning
make cleaning > do the cleaning
made cleaning > did the cleaning
make (?:the )?cooking > do the cooking
make (?:the )?shopping > do the shopping
made (?:the )?shopping > did the shopping
make (?:the )?ironing > do the ironing
make (?:the )?paper ?work > do the paperwork
make (?:the )?office work > do office work
make overtime > work overtime
made overtime > worked overtime
do overtime > work overtime
make (?:night|day|early|late) shifts? > work shifts
make a good work > do good work
made a good work > did good work
make (?:my )?(?:the )?work (?=(?:good|well|with|careful|carefully|fast)\\b) > do my work 
made (?:my |the )?work (?=(?:good|well|with|careful|carefully|fast)\\b) > did my work 
do a good work > do good work
did a good work > did good work
did a mistake > made a mistake
do (?:a |any )?mistakes? > make mistakes
did mistakes > made mistakes
do a decision > make a decision
(?:say|said) (?:me|him|her|us|them) (?=(?:that|what|how|to)\\b) > told me 
said to me that > told me that
explain me > explain to me
explained me > explained to me
explain you > explain to you
showed to me > showed me
describe you > describe to you
suggest you > suggest
recommended me to > advised me to
asked to me > asked me
asked from me > asked me
gave to me (?=(?:the|a|many|good)\\b) > gave me 
offered to me (?=(?:the|a|many|good)\\b) > offered me 
since I (?:am|was) (\\d+)(?: years old)? > since I was $1
since I am (a child|a kid|young|small|little|in Germany|here) > since I was $1
(I|We|we|he|she|He|She) (have|has|had) been (worked|studied|lived|learned|cooked|driven) (in|at|for|as|with|here) > $1 $2 $3 $4
(have|has|had) (woke|broke|took|gave|wrote|spoke|drove|chose|began|went|did|saw|came|knew|grew|ate|forgot|became|ran|flew|showed me) > $1 €$2
(I|We|we) (searching|looking|working|living|learning|studying|speaking|writing|applying|waiting|hoping|planning) (?=(?:for|in|at|as|to|on|here|with|German|English)\\b) > $1 am $2 
(I|we) (?:am|was|'m) (?:right|best|perfect|ideal) person > $1 am the right person
(am|be|are|is) (right|best|ideal) (person|candidate|choice|employee|match)(?= for\\b) > $1 the $2 $3
in the (?:night|nights) > at night
in the night shift > on the night shift
strong interested > very interested
high motivated > highly motivated
high qualified > highly qualified
good organi([sz])ed > well organi$1ed
well skilled > skilled
hardly working person > hard-working person
work hardly > work hard
works hardly > works hard
worked hardly > worked hard
finished (?:the )?school with (\\d+)(?: years)? > finished school at $1
with (\\d+) years(?=,| I (?:started|moved|came|left|finished|began)\\b) > at $1
my mother language > my native language
[Mm]y mother language > My native language
(develop|improve|educate|train|introduce|integrate) me(?=$|[.,;]| (?:further|in|and|more|professionally|personally|as|to you|quickly|well)\\b) > $1 myself
(present|prove) me(?=$|[.,;]) > $1 myself
(start|begin|work|available|free) (?:to work )?(?:from|since) (?:the )?(\\d{1,2}(?:st|nd|rd|th)?(?: of)? (?:January|February|March|April|May|June|July|August|September|October|November|December)|January|February|March|April|May|June|July|August|September|October|November|December) on > $1 from $2
(am|is) (available|free|ready) since > $1 $2 from
(available|free|start|begin) since (?=(?:the )?(?:\\d|next|January|February|March|April|May|June|July|August|September|October|November|December|now|tomorrow)) > $1 from 
stand up early > get up early
standing up early > getting up early
(did|do|made|make|have|had|clean|cleaned|check|checked|prepare|prepared|sell|sold|serve|served|cook|cooked) every (day|week|month) (the|my|our|a|many|a lot of|different) (\\w+(?: \\w+)?)(?=[.,;]|$) > $1 $3 $4 every $2
(\\w+ed) (always|often|also|usually|never|sometimes)(?=[.,;]|$) > $2 $1
the (best|only|fastest|youngest|oldest|first|worst) (\\w+) from (my|the|our|all|this) > the $1 $2 of $3
[Ii] hope that I could (convince|help|show|give|arouse|explain) > I hope that I was able to $1
could (convince|awaken) you > was able to $1 you
collected? (?:many |a lot of |much |some )?(experiences?) > gained experience
collected (many|a lot of|much|some|lots of) (experiences?) > gained a lot of experience
collect (?:many |more |new |some )experiences? > gain experience
collecting (?:many |more |new |some )?experiences? > gaining experience
made (?:many |a lot of |much |good |some |lots of )?experiences?(?= (?:in|with|as|at)\\b) > gained experience
make (?:many |a lot of |much |good |some |new )?experiences?(?= (?:in|with|as|at)\\b) > gain experience
make (?:new|many) experiences > gain new experience
because everyday > because every day
[Ee]veryday is > Every day is
an? (mother|father|parent) from (\\w+) (children|kids|sons|daughters) > a $1 of $2 $3
(mother|father) from > $1 of
an? (education|formation) as > training as
(?:have|had) no education in > have no training in
driver licen[cs]e > driving licence
car licen[cs]e > driving licence
have interest (?:to|for) (work|learn|work with|do|help|become) > am interested in €g$1
have (?:a |an )?interest to (\\w+) > am interested in €g$1
have (?:a )?big interest (?:to|for) (\\w+) > am very interested in €g$1
any kinds of (\\w+[a-rt-z])(?=[.,;]|$| and\\b) > any kind of $1
all kind of > all kinds of
in different kind of > in different kinds of
many kind of > many kinds of
working as cashier > working as a cashier
in the storage > in the warehouse
in storage room > in the storage room
in the near of > near
in near of > near
in the meantime I > meanwhile I
next to my (?:job|work|studies|study|school)(?= I\\b) > alongside my studies
beside my (job|work|studies|study|school) > alongside my $1
besides my (job|work|studies|study|school) > alongside my $1
(have|has|had) made (?:my|the|a|an) (?:driving|driver'?s?) licen[cs]e > have got my driving licence
make (?:my|the|a) driving licen[cs]e > get my driving licence
made (?:my|the|a) driving licen[cs]e > got my driving licence
make sport > do sport
make sports > do sports
make party > have a party
make (?:a )?photos? > take photos
make (?:my |the )?homeworks? > do my homework
make an? (internship|apprenticeship|course) > do an $1
made an? (internship|apprenticeship|traineeship) > did an $1
made an? (course|training) > did a $1
have made an? (internship|apprenticeship|traineeship) > have done an $1
have made an? (course|training) > have done a $1
absolved an? (internship|apprenticeship|traineeship) > completed an $1
absolved > completed
visited (?:the )?(?:school|university|high school|college)(?= (?:in|from|until|for)\\b) > attended school
visit(ed|ing)? (?:the )?(school|university|high school|college|kindergarten)(?= (?:in|from|until|for)\\b) > attend$1 $2
learned (?:the )?(profession|job|trade) of > trained in the $1 of
learned as an? > trained as a
studied as an? > trained as a
learned (?:for |the )?(\\w+) as profession > trained as a $1
(?:have|had) no fear (?:of|from|to|for) > am not afraid of
(?:have|had) fear (?:of|from) > am afraid of
(?:have|had) (?:the )?possibility to > have the opportunity to
give me (?:the )?possibility to > give me the opportunity to
give me (?:a |the )?(chance|opportunity|possibility) for (\\w+ing) > give me the chance to €b$2
give me (?:a |the )?possibility > give me the opportunity
the possibility for (\\w+ing) > the opportunity of $1
(?:have|had) the chance for (\\w+ing) > have the chance to €b$1
write (?:you )?an application > apply
get the (?:invitation|invite) for > be invited to
(?:for|about) an invitation to (?:a )?(?:job )?(?:interview|talk|conversation) (?:I )?would (?:be|I be) happy > I would be happy to be invited to an interview
(?:happy|glad|pleased) (?:about|over|for) (?:a personal|a) (?:talk|conversation|meeting|interview) > happy to meet you in person
a personal (?:talk|conversation) > a personal interview
personally talk > talk in person
speak with you personally > speak to you in person
introduce myself personally > introduce myself in person
present myself personally > introduce myself in person
come to a (?:talk|conversation|presentation talk|speaking) > come to an interview
job (?:talk|conversation) > job interview
presentation talk > interview
test working > a trial shift
probe working > a trial shift
probe day > trial day
trial work > a trial shift
in the attachment you (?:can )?find > attached you will find
in the attachment > attached
as attachment > attached
in the annex > attached
in attached > attached
I attached you > I have attached
on your homepage > on your website
in your homepage > on your website
in your website > on your website
in internet > on the internet
in the internet > on the internet
at internet > on the internet
on internet > on the internet
in the newspaper from > in the newspaper of
(read|saw|seen|found) (your (?:advert|advertisement|job offer|job ad|offer|ad)) (?:at|by|in) (LinkedIn|Indeed|Facebook|StepStone|Stepstone|Xing) > $1 $2 on $3
with this letter I (?:want|would like) to apply > I would like to apply
[Hh]ereby I (?:want to |would like to )?(apply|send|confirm) > I hereby $1
[Hh]ereby I am applying > I am applying
[Hh]erewith I (apply|send) > I hereby $1
I apply (?:here(?:by|with) )?for > I am applying for
I apply as an? > I am applying as a
your esteemed (?=(?:company|organi[sz]ation|firm)) > your 
your respected (?=(?:company|organi[sz]ation|firm)) > your 
in your reputed (?=(?:company|organi[sz]ation|firm)) > in your well-known 
reputed (company|organi[sz]ation|firm) > well-known $1
do the needful > take care of it
revert back > reply
revert to me > reply to me
kindly (?=(?:give|consider|send|call|contact|allow|let|find|accept|grant)\\b) > please 
I have passed (?:my )?(S\\.?S\\.?C|H\\.?S\\.?C|bachelor|masters?|graduation) > I completed my $1
passed out (?:from|of) > graduated from
passed out (?=in (?:19|20)\\d\\d) > graduated 
pursuing my graduation > studying for my degree
did my graduation > completed my degree
done my graduation > completed my degree
completed my graduation > completed my degree
my graduation in > my degree in
(\\d+) years back > $1 years ago
(two|three|four|five|six|ten) years back > $1 years ago
out of station > out of town
good in shape > in good shape
give (?:an |the )?exam > take an exam
gave (?:an |the )?exam > took an exam
giving (?:an |the )?exam > taking an exam
discuss about > discuss
order for (?=(?:a|the|new)\\b) > order 
cope up with > cope with
coped up with > coped with
comprises of > comprises
comprise of > comprise
return back > return
returned back > returned
repeat again > repeat
repeat it again > repeat it
join in your > join your
join to your > join your
join with your > join your
enter into your company > join your company
married with > married to
divorced from my > divorced from my
in my opinion I think > I think
according to me > in my opinion
according to my opinion > in my opinion
to my opinion > in my opinion
from my opinion > in my opinion
after my opinion > in my opinion
from my side > on my part
for my side > for my part
on this way > in this way
on the first view > at first sight
at the first time > at first
at first time > at first
for the first I > first I
in first line > above all
in the first line > above all
above all things > above all
since the last (year|month|week|summer) > since last $1
[Ii]n last (year|month|week|summer)(?= I\\b) > last $1
in the last (year|month|week) I > last $1 I
in next (year|month|week|summer) > next $1
on last (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|week) > last $1
at the (Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) > on $1
from Monday until Friday > from Monday to Friday
between Monday to Friday > from Monday to Friday
from (\\d{1,2}) until (\\d{1,2}) o'?clock > from $1 to $2 o'clock
between (\\d+) to (\\d+) > between $1 and $2
from (\\d{4}) until (\\d{4}) > from $1 to $2
from (\\d{4}) till (\\d{4}) > from $1 to $2
from (\\d{4}) (?=(?:\\d{4})\\b) > from $1 to 
on the year (\\d{4}) > in $1
at (\\d{4})(?= I\\b) > in $1
by the way of > by
free place > vacancy
free job > vacancy
free position > vacancy
free work place > vacancy
open place > vacancy
work place > workplace
working place > workplace
working time > working hours
working times > working hours
in shift work > in shifts
in three shift > in three shifts
in 3 shift > in 3 shifts
in two shift > in two shifts
work colleagues > colleagues
work colleague > colleague
working colleagues > colleagues
working experience > work experience
working experiences > work experience
work experiences > work experience
job experiences > work experience
professional experiences > professional experience
practical experiences > practical experience
first experiences > first experience
make (?:good|great) experiences > have good experiences
computer knowledges? > computer skills
language knowledges? > language skills
English knowledges? > English skills
German knowledges? > German skills
PC knowledges? > computer skills
team ability > teamwork
team capable > a good team player
team player person > team player
ability of team working > teamwork skills
team working > teamwork
(?:am|be) teamable > am a good team player
stress resistant > able to work under pressure
stress-resistant > able to work under pressure
stressproof > able to work under pressure
stress resistance > ability to work under pressure
load(?:able| capable) > able to work under pressure
resilient under stress > able to work under pressure
can (?:handle|manage) (?:the )?stress good > handle stress well
self-?dependent > independent
self standing > independent
selfstanding > independent
self-standing > independent
self responsible > independent
self-responsible > independent
independent working > working independently
to work self > to work independently
(work|working|worked) alone and self > $1 independently
to my tasks belong(?:s|ed)? > my tasks included
to my duties belong(?:s|ed)? > my duties included
(\\w+) belong(?:s|ed)? to my (strengths|hobbies) > $1 is one of my $2
my strongness > my strength
my strongnesses > my strengths
my weakness is that I am > my weakness is that I am
with (big|high|a big|a high) interest > with great interest
visit(ing|ed)? (?=(?:a|an|the|my) (?:\\w+ )?(?:course|class|training|seminar)\\b) > attend$1 
no problems? to (?=(?:work|learn|travel|start|stand|lift|drive)\\b) > no problem to 
appl(y|ied|ying) (?:me|myself) (?:for|as|to)?(?=\\s*\\b) > appl$1 for
prefer (\\w+ing) (?:more )?than > prefer $1 to
by the help of > with the help of
(?:in|with) the age of(?= \\d) > at the age of
by foot > on foot
with (?:the|my) (car|bus|train|bike|bicycle|truck)(?=[.,;]|$| (?:to|every|from)\\b) > by $1
always in time(?=[.,;]|$| (?:and|for)\\b) > always on time
never late to > never late for
in the last (?:time|times)(?=[.,;]|$| I\\b) > recently
(?:all|every) the days > every day
every days > every day
until now(?= I (?:have|had|work)) > so far
in the weekends? > at the weekend
(have|had|with|has) (?:a )?big (interest|pleasure|respect|patience|motivation|importance) > $1 great $2
high motivation > great motivation
big knowledge > good knowledge
big experience > a lot of experience
(\\w+ing) (?:makes|gives|make|give) me (?:a lot of |much |big |so much |really )?(?:fun|joy) > I enjoy $1
[Ii]t (?:makes|gives) me (?:a lot of |much |big |so much )?(?:fun|joy) to (\\w+) > I enjoy to $1
(?:the|my) best(?= I can do is) > the best
enough (strong|good|old|big|fast|experienced|qualified|flexible|patient|motivated|tall|young|fit|clever|smart|brave) > $1 enough
(?:am|was) born(?= in (?:\\w+ )?(?:19|20)\\d\\d) > was born
(I|and) am born > $1 was born
find attach(?:ment)? > find attached
(?:[Pp]lease )?find in the attachment > please find attached
(a|my|new) proof of > $1 proof of
to proof (?=(?:my|that|you|it|the|this)\\b) > to prove 
do (?:my|the) best to > do my best to
(try|tries|tried|trying) (?:do|give) (my|his|her|our) best > $1 to do $2 best
quited > quit
leaved > left
(a|one|the|this|new|permanent|good|regular|steady|full-time|part-time) work with(?= (?:regular|flexible|good|fixed|people|children)\\b) > $1 job with
(need|want|find|found|get|got|looking for|have|had|search for) a work(?=$|[.,;]| (?:in|at|as|with|where|that|which|near|and|for)\\b) > $1 a job
near to (?=(?:your|my|the|our)\\b) > near 
very content with > very satisfied with
(?:fits?|suits?) (?:perfect|perfectly|good|well) (?:to|for) me > suits me perfectly
fits? to me > suits me
fits? (?:perfect|perfectly|good|well) (?:to|for) (my \\w+) > fits $1 perfectly
suits? to (?=(?:me|my|your)\\b) > suits 
have a look on > have a look at
(answer|reply) on (?=(?:my|your|the|this)\\b) > $1 to 
(I|we|We) have (not|no) much > $1 do not have much
(I|we|We) have not (any|enough|many|a lot of) > $1 do not have $2
(I|we|We) am not have > $1 do not have
(?:did|made) (my|the|a) (?:school )?(?:graduation|degree|certificate|diploma|Abitur|abitur) > received $1 certificate
in this moment > at the moment
in the moment(?=[.,;]|$| (?:I|we|he|she)\\b) > at the moment
at the moment being > at the moment
as next > next
as first > first
how it (works|looks|goes) like > what it $1 like
how (?:it|this|that) looks like > what it looks like
how (?:do|does) (\\w+) looks? like > what does $1 look like
according (?:with|for) > according to
(?:with|in) best regards > best regards
in all cases > in any case
since long time > for a long time
since a long time > for a long time
from (\\d+) years > for $1 years
(\\w+) by myself alone > $1 on my own
(help|helped|support|supported) (him|her|them|people|customers|colleagues) by (?=(?:their|his|her|the) (?:work|homework|problems|questions)\\b) > $1 $2 with 
(\\d+|two|three|four|five|six|ten) persons > $1 people
(?:am|'m|’m) since (\\d{4}|two years|\\w+ years) (?=(?:in|a|at)\\b) > have been here since $1 `.split('\n').map(l => { const [a, b] = l.split(' > '); return [new RegExp(`\\b(?:${a})${/ $|\(\?[=!]/.test(a) ? '' : '(?!\\w)'}`, 'g'), /[€%]\$|€g|€b/.test(b) ? (...m) => b.replace(/%\$(\d)/g, (_, n) => many(m[n])).replace(/€(g|b)?\$(\d)/g, (_, k, n) => k === 'g' ? ing(m[n]) : k === 'b' ? fromIng(m[n]) || m[n].slice(0, -3) : PART[m[n]] || m[n]).replace(/\$(\d)/g, (_, n) => m[n] ?? '') : b, 'Usual wording']; });
  const G = [
    // order of time and place, and more verbs
    [/\b(I|We|we) (?:am|are) since ((?:\w+ )?(?:19|20)\d\d|\w+ years) (in|at|a|an) /g, (m, a, t, p) => `${a} have been ${p} `, ''],
    [/\b[Ii]n ((?:\w+ )?(?:19|20)\d\d),? (I|we|he|she) (start|work|move|finish|join|come|begin|go|become|get|make|do|take|leave|open|complete|change|help|learn|graduate|decide)\b/g, (m, d, s, v) => `In ${d} ${s} ${{ come: 'came', begin: 'began', go: 'went', become: 'became', get: 'got', make: 'made', do: 'did', take: 'took', leave: 'left' }[v] || (/e$/.test(v) ? v + 'd' : v + 'ed')}`, 'A finished time: simple past'],
    [/\b(start|starts|started|begin|began|continue|continued|like|love|hate|prefer) to ([a-z]+ing)\b/g, (m, a, w) => { const b = fromIng(w) || (/^(?:working|learning|cleaning|training|reading|writing|teaching|planning)$/.test(w) ? base(w) : ''); return b ? `${a} to ${b}` : m; }, '"to" + simple form'], [/\bresponsible (?:to|for) ([a-z]+)\b(?= (?:the|a|orders|goods|customers|rooms|new|all|our)\b)/g, (m, v) => isBase(v) ? `responsible for ${ing(v)}` : m, 'responsible for + -ing'], [/\b(responsible for [a-z]+ing(?: [\w-]+){1,4}|in charge of [a-z]+ing(?: [\w-]+){1,4}) and (?:to )?([a-z]+)(?= (?:the|a|orders|goods|customers|rooms|new|all|our|calls|bills)\b)/g, (m, a, v) => isBase(v) ? `${a} and ${ing(v)}` : m, 'Same form after "and"'],
    [/\b(was|were) ([a-z]+ing)((?: [\w-]+){1,4}) and to ([a-z]+)\b/g, (m, a, g, r, v) => isBase(v) && base(g) ? `${a} ${g}${r} and ${ing(v)}` : m, 'Same form after "and"'], [/\b([Tt])he ((?:work|talk|deal|contact|communicat|cooperat)ing) with\b/g, (m, a, g) => a === 'T' ? g[0].toUpperCase() + g.slice(1) + ' with' : `${g} with`, 'No "the" before -ing'],
    [/\bworking by (?=(?:a|an|the|my)\b)/g, 'working for ', 'work for a company'], [/\b(worked|work|works|job) by (?=(?:a|an|the) (?:\w+ )?(?:company|firm|shop|restaurant|hotel|hospital|bakery|supermarket|agency|school)\b)/g, '$1 at ', 'work at'], [/\b(can|could|will|would) (work|start|help|speak|drive|do) also\b/g, '$1 also $2', 'Word order'], [/\b(I|we|We) (?:am|are) (?:also )?convinced to be\b/g, '$1 am convinced that I am', '"convinced that"'],
    [/\b(use|work with|using) (?:the )?computer\b(?=$|[.;]| (?:and|very|well|good|every)\b)/g, '$1 a computer', '"a" is missing'], [/\b(give|send|write|get|receive|expect|wait for|for) (me |us )?((?:positive|quick|fast|short|early|soon) )(answer|reply|response|feedback|email|call)\b/g, (m, v, x = '', adj, n) => n === 'feedback' ? m : `${v} ${x}${/^e/.test(adj) ? 'an' : 'a'} ${adj}${n}`, '"a" is missing'], [/\bas (?=(?:engineer|architect|accountant|teacher|nurse|electrician|mechanic|economist|lawyer|doctor|translator)\b(?=$|[.,;]| (?:in|at|for|and|with)\b))/g, (m, at, s) => `as ${/^[aeio]/.test(s.slice(at + m.length)) ? 'an' : 'a'} `, '"a" is missing'],
    [/\b([Mm]ost of the|[Aa]ll the|[Mm]any|[Ss]ome of the|[Aa]ll|[Bb]oth|[Mm]ost) (customers|clients|guests|people|colleagues|patients|children|students|employees|tasks|orders) (was|is|has)\b/g, (m, a, n, v) => `${a} ${n} ${{ was: 'were', is: 'are', has: 'have' }[v]}`, 'More than one'], [/\b(am|is|was) ((?:[a-z]+ and )?[a-z]+) (persons|people|workers|employees|teachers|cooks|drivers)\b(?=[.,;]|$| (?:who|with|and)\b)/g, (m, a, adj, n) => /^(?:the|my|our|among|with|two|three|for|of|in|one)\b/.test(adj) ? m : `${a} ${/^[aeio]/.test(adj) ? 'an' : 'a'} ${adj} ${{ people: 'person', persons: 'person' }[n] || n.slice(0, -1)}`, 'One person'], [/\b(a|an) ((?:[a-z]+ and )?[a-z]+) (persons|people)\b(?=[.,;]|$| (?:who|with|and)\b)/g, (m, a, adj) => /^(?:lot|few|couple|number|group|team|million|hundred|of)\b/.test(adj) ? m : `${a} ${adj} person`, 'One person'],
    [/\b([Ii]f) (I|you|we|they|he|she|it) would (get|have|be|know|find|work|need|give|invite|offer|see|come|let|receive)\b(?! (?:to|like))/g, (m, a, p, v) => `${a} ${p} ${{ get: 'got', have: 'had', be: 'were', know: 'knew', find: 'found', give: 'gave', see: 'saw', come: 'came', let: 'let', invite: 'invited', receive: 'received' }[v] || v + 'ed'}`, 'No "would" after if'], [/\bwould be (happy|glad|pleased|grateful|very happy|very glad|very grateful) if you (give|invite|offer|send|contact|call|let|consider)\b/g, (m, a, v) => `would be ${a} if you ${{ give: 'gave', send: 'sent', let: 'let', offer: 'offered', invite: 'invited', contact: 'contacted', call: 'called', consider: 'considered' }[v]}`, 'After "would": if you gave'],
    [/\b(I|we|We) (had|have|served|made|got|sold|helped|received|checked|cleaned|cooked|prepared) every ?day ((?:more than |over |about |up to |around )?\d+ \w+)/g, '$1 $2 $3 every day', 'Word order'], [/\b(until|when|because) the (company|shop|restaurant|hotel|store) was closing\b/g, '$1 the $2 closed', 'Simple past'], [/\b(have|has) (a|an) (good|great|bad|excellent) knowledge in\b/g, '$1 $2 $3 knowledge of', 'knowledge of'], [/\b(offer|have|has|bring) (?:you )?(?:a )?(good|very good|great|solid|basic|excellent) knowledges? in (?=[a-z]+(?:ing|ics|s|y)\b)/g, '$1 $2 knowledge of ', 'knowledge of'],
    [/\b(speak|speaks|write|have) an? (good|very good|fluent|perfect|excellent) (?=(?:English|German|French|Spanish|Italian|Arabic|Turkish|Russian)\b)/g, '$1 $2 ', 'No "a" before a language'], [/\bat (?=(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)days?\b(?!['’]))/g, 'on ', 'on Monday'], [/\b[Tt]o my (tasks|duties|responsibilities) belong(?:s|ed)?(?: also)? /g, (m, n, at) => `${at ? 'my' : 'My'} ${n} included `, 'Usual wording'],
    [/\bresponsible that\b/g, 'responsible for making sure that', 'responsible for'], [/\b(task|job|duty|goal|aim|role|responsibility|plan|dream|idea) (is|was) to ([a-z]+ing)\b/g, (m, a, b, w) => { const v = fromIng(w) || base(w); return v ? `${a} ${b} to ${v}` : m; }, '"to" + simple form'],
    [/(^|[.!?] )(The|My|Our|This|Your) ([a-z]+) (with|of|in|to|for|between|from) ((?:the |my |our |your |all |new |old |other )?[a-z]+s) (are|were|have)\b/g, (m, s, d, n, p, x, v) => /s$|^(?:number|majority|lot|variety|range|couple|rest|group|team|people|staff|half|part|children|women|men|police|series|pair|family|quality)$/.test(n) ? m : `${s}${d} ${n} ${p} ${x} ${{ are: 'is', were: 'was', have: 'has' }[v]}`, 'One thing: is, was, has'],
    [/\b((?:Before|After|When|While|As) (?:I|we) (?:\w+ed|came|went|was|were|had|got|left|began|lived|took|made)\b[^.,;!?]{0,40}?),? (I|we) have ([a-z]+ed)\b/g, '$1, $2 $3', 'A finished time: simple past'], [/\b(like|love|want|hope|plan|prefer|need|able|tried|started) to ([a-z]+)((?: [\w'’-]+){0,4}?) and ([a-z]+ing)(?= (?:to|with|the|my|music|books|new|people|in|on|for|a|languages|things|customers|sports?|games)\b)/g, (m, a, v, r, w) => { const b = fromIng(w) || base(w); return isBase(v) && b ? `${a} to ${v}${r} and ${b}` : m; }, 'Same form after "and"'],
    [/\b(I|We|we|he|she|He|She) ([a-z]+ed)\b([^.;!?]{3,80}?) and (make|take|give|write|speak|teach|sell|bring|drive|help|clean|prepare|check|serve|cook|answer|wash|pack|sort|sell|load|repair|organise|organize|keep|do) (?=(?:the|a|my|our|their|new|all|food|orders|customers|people|guests)\b)/g, (m, s, v, r, w) => base(v) && !/\b(?:to|can|could|will|would|how|must|should|that|who|which|let|help(?:ed)?)\b/.test(r) ? `${s} ${v}${r} and ${{ make: 'made', take: 'took', give: 'gave', write: 'wrote', speak: 'spoke', teach: 'taught', sell: 'sold', bring: 'brought', drive: 'drove', keep: 'kept', do: 'did', prepare: 'prepared', serve: 'served', organise: 'organised', organize: 'organized', pack: 'packed' }[w] || (/e$/.test(w) ? w + 'd' : w + 'ed')} ` : m, 'Same time after "and"'],
    [/(^|[.,;] |\b(?:and|but|that|because|so|when|while|if|since|now|also|where) )(I|we|he|she|they|We|He|She|They) ([a-z]+ing)\b(?! (?:is|was)\b)/g, (m, s, p, w) => base(w) && base(w) !== w || /^(?:working|learning|living|teaching|reading|writing|planning|training|cleaning)$/.test(w) ? `${s}${p} ${{ i: 'am', he: 'is', she: 'is' }[p.toLowerCase()] || 'are'} ${w}` : m, 'A word is missing: am, is, are'],
    [/\b(am|was|is) not (?=(?:lazy|bad|new|slow|shy|young|old|perfect|typical|normal|professional|difficult|good|easy)(?: \w+)? (?:man|woman|person|worker|driver|cook|problem|job|speaker|learner)\b)/g, '$1 not a ', '"a" is missing'],
    [/\b((?:able|want|wants|wanted|need|needed|duty|task|job|role|duties|was|had|have|has|like|try|tried|hope|order|possible|important|easy|ready|happy|how)(?: is| was| were)?) to ([a-z]+ed)\b(?! (?:goods|items|products|data|by)\b)/g, (m, a, w) => { const b = base(w); return b && b !== w && !/^(?:need|bed|red|feed|speed|embed|proceed|succeed|exceed)$/.test(w) ? `${a} to ${b}` : m; }, '"to" + simple form'],
    [/\b([Ii])n ((?:\w+ )?(?:19|20)\d\d),? (I|we) have ([a-z]+)\b/g, (m, i, y, p, v) => { const irr = { gone: 'went', done: 'did', made: 'made', begun: 'began', left: 'left', got: 'got', taken: 'took', written: 'wrote', given: 'gave', become: 'became', been: 'was', found: 'found', come: 'came', built: 'built', learnt: 'learnt', met: 'met', lost: 'lost', won: 'won', sold: 'sold', had: 'had' }[v]; return irr || /ed$/.test(v) && base(v) ? `${i}n ${y} ${p} ${irr || v}` : m; }, 'A finished time: simple past'],
    [/\b((?:my|My|the|The|a|our|his|her) (?:\w+ )?(?:uncle|aunt|father|mother|brother|sister|friend|boss|manager|colleague|husband|wife|son|daughter|person|man|woman|company|customer|teacher|neighbour|team|chef),?) who (have|are|were|do)\b/g, (m, a, v) => `${a} who ${{ have: 'has', are: 'is', were: 'was', do: 'does' }[v]}`, 'One person: verb with -s'],
    [/\b(My|Our|His|Her|The|Your) (wife|husband|boss|son|daughter|father|mother|brother|sister|teacher|friend|manager|chef) (work|live|speak|say|have|like|need|want|know|help|think|give|trust)\b/g, (m, d, n, v) => `${d} ${n} ${third(v)}`, 'One person: verb with -s'],
    [/\b([Tt]he|[Tt]his|[Mm]y|[Oo]ur|[Yy]our) (work|information|equipment|advice|furniture|knowledge|experience|training|money|food|homework|communication|atmosphere|salary|quality|job|weather|English|German) (are|were|have)\b/g, (m, d, n, v) => `${d} ${n} ${{ are: 'is', were: 'was', have: 'has' }[v]}`, 'One thing: is, was, has'],
    [/(^|[.!?] )([A-Z][a-z]+ing (?:[a-z]+ ){0,4}?[a-z]+) (make|give|help|are|bring|need|mean|have)(?= (?:me|a|an|my|very|important|not|fun|to|the|good|great)\b)/g, (m, s, a, v) => /^(?:Morning|Evening|During|Nothing|Something|Everything)/.test(a) || /\b(?:who|that|which|and|to|can|will|people who)$/.test(a) || /\b(?:who|that|which)\b/.test(a) ? m : `${s}${a} ${v === 'are' ? 'is' : third(v)}`, 'An activity is one thing: verb with -s'],
    // since and for
    [new RegExp(`\\b(I|We|we) (?:am|are) ((?:${LONG})\\b[^.,;!?]{0,60}?) (since (?!\\w+ (?:it|I|we|they))|for (?=(?:the last |the past |more than |over |about |almost |nearly )?${N} (?:years|months|weeks)\\b))`, 'g'), '$1 have been $2 $3', 'Still going on: "have been"'],
    [new RegExp(`\\b(I|We|we) (work|live|learn|study|speak|drive|teach|manage) ((?:(?!that|when|because)[\\w'’-]+ ){0,6}?)(since (?=(?:19|20)\\d\\d|my|last|${N} ))`, 'g'), (m, a, v, r, s) => `${a} have been ${ing(v)} ${r}${s}`, 'Still going on: "have been"'],
    [new RegExp(`\\bsince ((?:about |almost |more than |over |nearly )?(?!a )${N}) (years|months|weeks|days)\\b(?! ago)`, 'g'), 'for $1 $2', 'since + date, for + length of time'], [new RegExp(`\\bduring ((?:about |almost |more than |over )?${N}) (${SPAN})\\b`, 'g'), 'for $1 $2', '"for" + length of time'],
    [/\b(I|We|we) (?:have|had) (finished|completed|started|worked|graduated|joined|moved|passed|attended|changed|learned|studied|organised|organized|managed|opened|received|obtained|stopped|decided|visited|lived|launched|founded|founded|introduced|earned)\b([^.,;!?]{0,70}?) (in (?:\w+ )?(?:19|20)\d\d|last (?:year|month|week|summer|winter)|(?:\w+ )?(?:years|months|weeks) ago|yesterday)\b(?! (?:and|until|to|when) (?:now|today|still|I have))/g, '$1 $2$3 $4', 'A finished time: simple past'],
    [new RegExp(`\\b(I|We|we) have (gone|done|made|begun|left|got|taken|written|given|been|become) ([^.,;!?]{0,50}?)(in (?:19|20)\\d\\d|last (?:year|month|week)|(?:\\w+ )?years ago)\\b`, 'g'), (m, a, v, r, t) => v === 'been' ? m : `${a} ${{ gone: 'went', done: 'did', made: 'made', begun: 'began', left: 'left', got: 'got', taken: 'took', written: 'wrote', given: 'gave', become: 'became' }[v]} ${r}${t}`, 'A finished time: simple past'],
    [/\b(\d+\+?|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|many|several|some) years?(?:['’]s?)? experiences?\b(?! (?:level|curve))/gi, (m, n) => /['’] ?experience$/.test(m) ? m : `${n} years of experience`, '"years of experience"'], [/\b(one|1|a) year experience\b/gi, "$1 year of experience", '"year of experience"'],
    // to and -ing
    [/\b(would like|want|wanted|need|needed|able|hope|hoped|plan|planned|decided|try|tried|pleasure|happy|glad|ready|going|had|have|possible|important|easy|difficult|dream|goal|aim|wish|nice|great|kind|better|best|hard|opportunity|chance|ability|willing|motivated|allowed|like|learned) to ([a-z]+ing)\b/gi, (m, a, w) => { const b = fromIng(w); return b ? `${a} to ${b}` : /^(?:working|learning|living|teaching|reading|writing|planning|changing|leading|testing|cleaning|training|building|meeting)$/.test(w) && !/^(?:important|had|have|possible)$/i.test(a) ? `${a} to ${base(w) || w.slice(0, -3)}` : m; }, '"to" + simple form'],
    [/\b((?:I|[Ww]e|[Hh]e|[Ss]he) ?(?:am|is|are|was|were|get|got|'m|’m|'re|’re)(?: \w+ly| also| very| well| not)? used) to ([a-z]+)\b/g, (m, a, v) => isBase(v) && !/^(?:people|teams?|stress|pressure)$/.test(v) ? `${a} to ${ing(v)}` : m, '"used to" + -ing'], [/\b(look(?:ing|s)? forward) to ([a-z]+)\b/g, (m, a, v) => isBase(v) && !/^(?:work|contact|support|change|challenge|start|interview|visit|call|answer|offer|help)$/.test(v) ? `${a} to ${ing(v)}` : m, '"look forward to" + -ing'], [/\b(look(?:ing|s)? forward) to (work|contact|start|visit|help|support|offer|answer) (?=(?:with|for|in|at|you|your|the|my|a|as|on|there)\b)/g, (m, a, v) => `${a} to ${ing(v)} `, '"look forward to" + -ing'],
    [/\b(can|could|will|would|must|should|cannot|can't|couldn't) to ([a-z]+)\b/g, (m, a, v, at, s) => isBase(v) && !/\b(?:all|everything|anything|whatever|what|much|best) (?:that )?\w+ $/i.test(s.slice(0, at)) ? `${a} ${v}` : m, 'No "to" here'], [/\b(make|makes|made|let|lets) (me|him|her|us|them|you|people|customers|guests) to ([a-z]+)\b/g, (m, a, b, v) => isBase(v) ? `${a} ${b} ${v}` : m, 'No "to" here'],
    [/\b(I|we|We|and|also|really|they|They|people) (want|wants|wanted|hope|decided|plan) ([a-z]+)\b(?! (?:from|for) (?:me|you|us))/g, (m, a, v, w) => WANT.has(w) && !(NOUNY.has(w) && !/^(?:decided|hope)$/.test(v)) ? `${a} ${v} to ${w}` : m, '"to" is missing'], [/\b(I|we|We) (need|would like|'d like|’d like) ([a-z]+)\b(?= (?:my|a|an|the|your|more|new|in|for|at|with|as|better|you|to)\b)/g, (m, a, v, w) => WANT.has(w) && !(NOUNY.has(w) && v === 'need') ? `${a} ${v} to ${w}` : m, '"to" is missing'],
    [/\b((?:I|we|We|they)(?: also| really)?|and|also) (like|love) (meet|work|learn|cook|talk|teach|read|play|solve|organise|organize|drive|help|travel|meet|make|write|take|do|be)\b(?= (?:with|in|new|people|for|at|on|the|my|a|an|to|and|other|things|languages|problems|together|part|care|sure)\b)/g, '$1 $2 to $3', '"to" is missing'], [/\b(enjoy|enjoyed|enjoys|avoid|avoided|finish|finished|practise|practised|practiced|miss|mind|keep|kept) to ([a-z]+)\b/g, (m, a, v) => isBase(v) ? `${a} ${ing(v)}` : m, `-ing after this word`],
    [/\b(interested|experienced|specialised|specialized|good|skilled|successful|excellent|involved) (in|at) ([a-z]+)\b(?=[.!?]|$| (?:the|a|an|my|your|our|new|people|customers|guests|patients|children|orders|food|how|with|in|for|and [a-z]+(?:ing)?[.!?]|(?!sales|goods|operations|systems|works|logistics|news|sports)[a-z]{3,}(?:[^s]s))\b(?! and [a-z]+ing))/g, (m, a, b, v) => isBase(v) && !/^(?:work|design|research|contact|sport|sports|report|support|service|market|control|study|help|test|change|finance|film|art|sales|care|project|process|practice|trade|travel|play|time|drawing|house|cooking|love|point|risk|stock|export|import|school|staff|press|phone|chat|email|mail|post|paper|water|food|team|group|shift|store|shop|retail|plant|field|bar|guest|event|farm|garden|fashion|sound|light|film|book|record|test|cash|crew|word|web)$/.test(v) ? `${a} ${b} ${ing(v)}` : m, '-ing after a small word'], [/\b(without|before|after|by|instead of|thanks for|thank you for|responsible for|charge of|idea of|way of|experience in|experience with) (make|do|take|give|have|be|get|go|know|see|become|learn|bring|write|speak|teach|keep|sell|buy|send|meet|lose|check|clean|prepare|serve|manage|organise|organize|read|invite|consider|solve|create|develop|improve|use|ask|pay|install|repair|wash|cook|deliver|answer|handle)\b(?= (?:the|a|an|my|your|our|me|it|them|this|new|any|with|all|food|people|customers|guests|orders|care|\w+s)\b)/g, (m, a, v) => `${a} ${ing(v)}`, '-ing after a small word'],
    [/\b(motivated|happy|ready|glad|willing|prepared|allowed|required) for ([a-z]+)\b(?= (?:the|a|an|my|your|our|new|with|in|at|more|and|people)\b)/g, (m, a, v) => isBase(v) && !/^(?:work|change|service|contact)$/.test(v) ? `${a} to ${v}` : m, '"to" + simple form'], [/\bfor to ([a-z]+)\b/g, (m, v) => isBase(v) ? `to ${v}` : m, '"to" is enough'], [/\bfor (improve|learn|get|become|help|find|make|develop|gain|have|meet|understand|solve|show|do|know|be) (?=(?:my|the|a|an|your|better|new|more|their|our|people|customers|it|this)\b)/g, 'to $1 ', '"to" tells the purpose'],
    // small words
    [/\b(am|is|are|was|were|'m|’m)( very| really| also| highly| especially| particularly| extremely)? interesting (?=in\b)/g, '$1$2 interested ', 'You are interested, the job is interesting'], [/\b(am|'m|’m|feel|felt|was)( very| really| so| not)? (boring|exciting|motivating|satisfying|tiring|confusing) (?=(?:by|with|about|of|at|when|after|to)\b)/g, (m, a, b = '', c) => `${a}${b} ${c === 'confusing' ? 'confused' : c.replace(/ing$/, 'ed')} `, 'How a person feels: -ed'],
    [/\b([Dd])espite of\b/g, '$1espite', 'No "of" after despite'], [/\b([Ii])n spite the\b/g, '$1n spite of the', '"in spite of"'], [/\bbecause of (?=(?:I|he|she|they|we)\b|it (?:is|was|has)\b|there (?:is|are|was)\b|you (?:are|have|can)\b)/g, 'because ', '"because" before a sentence'], [/\b([Dd])uring (?=(?:I|he|she|they|we) (?:was|were|worked|studied|had|did|am|are|work|study|have)\b)/g, (m, d) => d === 'D' ? 'While ' : 'while ', '"while" before a sentence'],
    [new RegExp(`\\b(inform|informed|informing|tell|told|telling|ask|asked|asking|advise|advised|advising|contacted|contacting|thank|thanked|supported|visit|visited|phone|phoned|emailed|helped|helping|helps|assist|assisted|assisting|answered|join|joined|enter|entered|reach|reached) to (?=(?:(?:the|my|our|their|his|her|your|all|other|old|many) )?(?:${PEOPLE}|him|them|me|us)\\b)`, 'g'), '$1 ', 'No "to" here'], [/\b(discuss|discussed|discussing|mention|mentioned|explain|describe|described|emphasi[sz]e|emphasi[sz]ed|contacted|answered|enter|entered|join|joined|attended|request|requested|consider|considered|lack|marry|approached|controlled|influenced) (about|with|on|into|to|for|at|in) (?=(?:the|a|an|my|our|your|their|this|new|customers?|clients?|people|problems)\b)/g, (m, v, p) => ({ about: /^(?:disc|ment|expl|desc|emph|cons|cont|cons)/, on: /^(?:emph|infl)/, with: /^(?:contact|marr)/, into: /^enter/, to: /^(?:contact|answer|attend|join|approach|enter)/, for: /^request/, at: /^attend/, in: /^join/ }[p].test(v) ? `${v} ` : m), 'No small word here'],
    [/\b(work|works|worked|working|job|jobs|employed|started)( before| there| also)? like (?=(?:a|an) )/g, '$1$2 as ', 'work as a …'], [new RegExp(`\\b(work|worked|working|job|started) as (?=(?:(?:junior|senior|assistant|freelance|private|part-time|full-time|qualified|professional|kitchen|bus|taxi|truck|hotel|school) )?(?:${JOB})\\b(?! (?:manager|assistant|leader)s?\\b))`, 'g'), (m, a) => `${a} as `, ''],
    [/\b(reach|contact|call|phone|find|available|reached|contacted) (me )?under (?=(?:this|the|my|the following|that|these)\b)/g, (m, a, b = '') => `${a} ${b}at `, 'at this number'], [/\b(married|agree|agreed) with (?=(?:two children)\b)/g, '$1 with ', ''], [/\b(arrive|arrived|arriving) to\b/g, '$1 at', 'arrive at'], [/\b(on|at) the (morning|afternoon|evening|weekends?)\b(?! (?:shift|train|flight|team|news|market|round|tour|run|service|of|bus|before|after))/g, (m, p, w) => p === 'on' && /morning|afternoon|evening/.test(w) || p === 'at' && /morning|afternoon|evening/.test(w) ? `in the ${w}` : m, 'in the morning'], [/\b(good|bad|excellent|very good|great) in (?=(?:maths?|English|German|languages|sports?|organi[sz]ing|teamwork|working|communicating|selling|solving|planning|cooking|explaining|listening|writing|handling|dealing|speaking|managing)\b)/g, '$1 at ', 'good at'],
    [/\b(\w+) (?:I am|I'm) agree\b/g, '$1 I agree', '"agree" is a verb'], [/\b(I|we|We) (?:am|are|'m) agree\b/g, '$1 agree', '"agree" is a verb'], [/\b(on|in) my own responsibility\b/g, 'independently', 'Everyday English'], [/\bin the (?:near )?next (?:time|future)\b/g, 'in the near future', 'Usual wording'], [/\b(on|in) (?:the )?first (?:line|place) (?=(?:the|I|we)\b)/g, 'first of all ', 'Usual wording'],
    // one or many, a or the
    [/\b(m|M)any (experience|information|knowledge|money|time|advice|equipment|training|help|fun|support|software|feedback|responsibility|work|stress|practice|patience|interest|passion|energy|motivation|confidence)\b(?! \w+s\b)/g, (m, a, w) => (a === 'M' ? 'A' : 'a') + ` lot of ${w}`, 'No plural: a lot of'], [/\b(a|an|one) (advice|equipment|knowledge|homework|furniture|luggage|software) (?=(?:in|at|that|which|where|as|for|about|on)\b)/g, (m, a, w) => ({ advice: 'some advice ', information: 'some information ' }[w] || `${w} `), 'No "a" before this word'], [/\bovertimes\b/g, 'overtime', 'No plural'], [/\bhomeworks\b/g, 'homework', 'No plural'], [/\b(knowledges|informations|equipments|softwares|trainings|furnitures|luggages|evidences|machineries|feedbacks|moneys|musics|advices)\b/g, (m, w) => ({ moneys: 'money', machineries: 'machinery' }[w] || w.slice(0, -1)), 'No plural'],
    [/\b(most|more) (best|better|biggest|bigger|easier|easiest|faster|fastest|highest|higher|happier|oldest|cheaper|cheapest|worst|worse|largest|nicest|greatest|smaller|stronger|quicker|earlier)\b/g, '$2', 'Once is enough'], [/\b([Mm])ost of (people|customers|clients|guests|companies|employees|colleagues|students|children|patients)\b/g, '$1ost $2', 'most people, or most of the people'], [/\b([Aa])lmost (people|customers|clients|guests|companies|employees|colleagues|students|children|patients|tasks|problems|orders|products)\b/g, (m, a, w) => `${a === 'A' ? 'Almost' : 'almost'} all ${w}`, '"almost all"'],
    [/\b([Tt])he most (important|difficult|interesting|beautiful) (is|was) (?=(?:to|that|the|my|when|for)\b)/g, '$1he most $2 thing $3 ', 'A word is missing'], [/\b(a) (person|man|woman|someone|somebody|employee|worker|colleague|team player|student|professional|leader|manager|teacher) (who|that) ([a-z]+)\b/g, (m, a, w, q, v) => isBase(v) && !/^(?:let)$/.test(v) ? `${a} ${w} ${q} ${third(v)}` : m, 'One person: verb with -s'], [/\b(someone|somebody|everyone|everybody|nobody|anyone|he|she) (who |that )([a-z]+)\b/g, (m, a, q, v) => isBase(v) ? `${a} ${q}${third(v)}` : m, 'One person: verb with -s'],
    [/\b(am|was|'m|’m) (?=(?:very |a very )?(?:hard[- ]?working|friendly|reliable|motivated|quick|fast|young|good|honest|open[- ]minded|responsible|creative|experienced|positive|punctual|ambitious|flexible|patient|qualified|trained|skilled|professional|calm|organised|organized|dedicated|loyal|serious|communicative|energetic|passionate|active) (?:and (?!a )\w+ )?(?:person|worker|employee|learner|colleague|team player|man|woman|student|leader|listener|driver|cook|nurse|teacher|waiter|cleaner|seller|mechanic|engineer|developer|manager|assistant)\b)(?!a |an )/g, (m, a, at, s) => { const w = s.slice(at + m.length).match(/^\w+/)[0]; return `${a} ${/^(?:honest|[aeio])/i.test(w) ? 'an' : 'a'} `; }, '"a" is missing'],
    [new RegExp(`\\b(am|was|'m|’m|become|became|be|being) (?=(?:${JOB}|person|child|kid|member|teenager|boy|girl|beginner|perfectionist|team player|mother|father)\\b(?!-| (?:to|number|one)\\b))`, 'g'), (m, a, at, s) => `${a} ${/^[aeio]/i.test(s.slice(at + m.length)) ? 'an' : 'a'} `, '"a" is missing'], [/\b(look|looking|search|searching|apply|applying) for ((?:new|permanent|full[- ]time|part[- ]time|challenging|good|better|stable|long[- ]term|suitable|interesting|different|responsible|exciting|secure|similar) (?:and (?:new|permanent|full[- ]time|part[- ]time|challenging|good|better|stable|long[- ]term|interesting|exciting|secure) )?)?(challenge|job|position|role|opportunity|employer|company|workplace|apprenticeship|internship|career|environment|place|chance)\b(?! (?:opportunities|offers|openings|adverts|security|satisfaction|training|environment|ads))/g, (m, a, adj = '', n) => `${a} for ${/^[aeio]/i.test(adj || n) ? 'an' : 'a'} ${adj}${n}`, '"a" is missing'],
    [/\b(is|was|be|been|has|have|had|offers|gives|need|needs|got|with) (important|good|great|big|new|nice|small|difficult|different|interesting|friendly|hard|modern|clear|strong|valuable|special|positive|perfect|large|huge|high|long|short|serious|wonderful|fantastic|excellent|unique|successful|international|professional|famous|useful|better|quiet|real|key|major) (step|part|role|team|company|job|place|chance|opportunity|challenge|problem|experience|way|reason|idea|goal|task|person|reputation|result|example|choice|decision|project|tool|product|skill|advantage|mistake|environment|atmosphere|workplace|hotel|restaurant|school|hospital|shop|topic|question|reference|qualification|smile|personality|attitude|memory|eye|relationship|day|year|start|solution|feature|foundation|basis|education|understanding|overview|impression|influence|effect|impact|salary)\b(?=$|[.,;!?]| (?:for|in|of|to|and|with|on|at|that|which|because|as|from|towards|about|where|when|by|but)\b)/g, (m, a, adj, n, at, s) => /^(?:time|experience|education|influence)$/.test(n) && /^(?:has|have|had|good|with)$/.test(a) || a === 'with' && !/^(?:team|company|reputation|smile|personality|attitude|person)$/.test(n) || /\b(?:a|an|the|my|our|your|their|his|her|no|any|every|each|this|that|one|some)\s$/.test(s.slice(0, at)) ? m : `${a} ${/^(?:honest|[aeio]|u(?!ni|se))/i.test(adj) ? 'an' : 'a'} ${adj} ${n}`, '"a" is missing'],
    [/\b(finish|finished|left|leave|after) the school\b(?! (?:of|in [A-Z]|where|which|as|is|was|for|building|year|trip|gate|yard))/g, '$1 school', 'No "the" before school'], [/\bin the (nature|public)\b(?=[.,;]|$)/g, 'in $1', 'No "the" here'],
    // a comma after the first half
    [/^((?:If|When|Although|While|As soon as|After|Before|Even though|Even if|Once|Because) (?:(?!\b(?:that|because|if|when|and|or|but|who|which|what|how|where)\b)[\w'’ -]){8,70}?) (I|we|you|they|he|she|please) (?=(?:will|would|can|could|must|should|am|ought|always|try|tried|need|decided|thought|call|contact|let|send|write|feel|felt)\b)/g, (m, a, s) => /\b(?:the|a|an|my|your|our|of|in|on|at|for|to|with|than|as|not|people|things?|way|person|one|company|job|work|everything|something|anything|what|think|know|believe|hope|say|said|sure|tools?|tasks?|customers?|colleagues?|do|did|does|will|would|can|could|is|are|was|were|am)$/i.test(a) || a.split(' ').length < 4 ? m : `${a}, ${s} `, 'Comma after the first half'],
    // order and other habits
    [new RegExp(`\\b(speak|speaks|spoke|speaking|understand|know|write|learn|learned) (very good|very well|well|good|fluently|fluent|perfectly|perfect|a little|a bit) (${NAME}(?:(?:, ${NAME})*,? and ${NAME})?)`, 'g'), (m, v, h, l) => `${v} ${l} ${{ good: 'well', 'very good': 'very well', fluent: 'fluently', perfect: 'perfectly' }[h] || h}`, 'Word order'], [new RegExp(`\\b(speak|speaks|spoke|speaking|write) (${NAME}(?:(?:, ${NAME})*,? and ${NAME})?) (very good|good|fluent|perfect)(?=$|[.,;]| (?:and|but)\\b)`, 'g'), (m, v, l, h) => `${v} ${l} ${{ good: 'well', 'very good': 'very well', fluent: 'fluently', perfect: 'perfectly' }[h]}`, 'How you do it: well, fluently'],
    [/\b(like|love|enjoy|enjoyed|liked|loved) very much ((?:my|the|this|your|our|to|working|cooking|teaching|helping)\b[^.,;!?]{0,45})(?=[.,;!?]|$)/g, '$1 $2 very much', 'Word order'], [/\b(like|love|enjoy) (always|also|often|really) (?=(?:to|my|the|working)\b)/g, '$2 $1 ', 'Word order'],
    [new RegExp(`\\b(${FREE})( very| really| always| more| so)? (${Object.keys(LY).join('|')})(?=$|[.,;!?]| (?:and|but|with|in|under|even|at|on|to)\\b)`, 'g'), (m, v, x = '', a) => /^(?:help|read|answer|plan|think|respond|clean|act)$/.test(v) && /^(?:good|professional|responsible|safe|clear|perfect|correct|clean)$/.test(a) && !x || v === 'works' && a === 'good' && 0 || /^more$/.test(x.trim()) && a === 'good' ? m : `${v}${x} ${LY[a]}`, 'How you do it: -ly'], [/\b(I) (also |always |often |usually |really |never |still |already )?([a-z]+s)\b/g, (m, a, x = '', v) => { const b = base(v); return b && b !== v && third(b) === v && !/^(?:was|is|has|does)$/.test(v) ? `${a} ${x}${b}` : m; }, 'I: verb without -s'],
    [/(?<!\b(?:wonder|ask|asked|know|see|sure|unclear|question|decide|tell|wondered|whether) )\b([Ii]f) (you|I|we|they|he|she|it|there) will (be|[a-z]+)\b/g, (m, a, p, v) => v === 'be' ? `${a} ${p} ${{ I: 'am', he: 'is', she: 'is', it: 'is', there: 'is' }[p] || 'are'}` : isBase(v) ? `${a} ${p} ${/^(?:he|she|it)$/.test(p) ? third(v) : v}` : m, 'No "will" after if'], [/\b([Ii]f) (you|I|we|they|he|she|it) would (have|be|need|like|know)\b(?! (?:to|like))/g, (m, a, p, v) => /like/.test(v) ? m : `${a} ${p} ${{ have: 'had', be: 'were', need: 'needed', know: 'knew' }[v]}`, 'No "would" after if'],
    [/\b(for|in|of|to|with|at|from|about|on) you (time|attention|consideration|company|team|reply|answer|help|support|interest|restaurant|hotel|shop|website|email|letter|advertisement|ad|offer|store|school|hospital|office|department|project|invitation|understanding|cooperation|business|customers|clients|staff)\b/g, '$1 your $2', '"your" shows whose it is'], [/\byou'?re (company|team|hotel|restaurant|offer|website|advertisement|reply|answer|time|school|shop|store|interest|attention|job)\b/g, 'your $1', '"your" shows whose it is'],
    [/\b(The|My|Our|This) (work|job|team|company|restaurant|hotel|boss|manager|customer|colleague|experience|position|training|course|school|shop|task|project) (make|give|help|need|show|include|offer|want|have|require|start|mean|bring|consist|take|come|go|work|seem|look|feel)\b(?! \w+ed\b)/g, (m, d, n, v, at, s) => /\b(?:let|help|make|made|see|did|does|do|can|could|will|would|should|must|may)\s$/i.test(s.slice(0, at)) || n === 'team' && v === 'work' ? m : `${d} ${n} ${third(v)}`, 'One: verb with -s'], [/\b([Tt]his|[Tt]hat|[Ii]t|[Hh]e|[Ss]he) (make|give|help|need|show|include|offer|want|have|require|mean|bring|take|come|go|work|seem|look|feel)\b(?= (?:me|us|you|my|a|an|the|to|very|good|for|in|that|it|people|customers)\b)/g, (m, d, v, at, s) => /\b(?:let|lets|help|helps|make|makes|made|see|saw|did|does|do|can|could|will|would|should|must|may|might|to|not|and|or|if|than|that|like|of|with|by|how|didn't|doesn't|don't|won't|recommend|suggest|suggested|insist)\s$/i.test(s.slice(0, at)) || /that/i.test(d) && at ? m : `${d} ${third(v)}`, 'He, she, it: verb with -s'],
    [/\bI ([a-z]+ed) to can\b/g, 'I $1 to be able to', '"can" has no "to" form'], [/\bto can\b/g, 'to be able to', '"can" has no "to" form'], [/\b(have|has|had) (\d+|two|three|four) (years|children) old\b/g, 'am $2 $3 old', 'I am … years old'], [/\bI have (\d\d) years(?=[.,;]|$| and\b)/g, 'I am $1 years old', 'I am … years old'], [/\b(did|do|made|make) (?:a |the |my )?(photos|a photo|party|a party|a mistake|mistakes|homework|a decision|decisions|an appointment|appointments|sport|a break|breaks|an exam|exams|a course)\b/g, (m, v, n) => { const past = /^(?:did|made)$/.test(v), w = { photo: 'take', party: 'have', mistake: 'make', homework: 'do', decision: 'make', appointment: 'make', sport: 'do', break: 'take', exam: 'take', course: 'do' }[n.replace(/^an? /, '').replace(/s$/, '').replace('partie', 'party')]; if (!w || w === (past ? { did: 'do', made: 'make' }[v] : v)) return m; return (past ? { take: 'took', have: 'had', make: 'made', do: 'did' }[w] : w) + m.slice(v.length); }, 'These words belong together'],
    [/\b([Ii])t (gives|gave) (?=(?:many|a lot|some|no|different|several|two|three)\b)/g, (m, i, v) => `${i === 'I' ? 'There' : 'there'} ${v === 'gave' ? 'were' : 'are'} `, 'There is, there are'], [/(?<!\b(?:of|indigenous|native|many|first|different|ancient) )\bpeoples\b(?!['’])/g, 'people', 'No plural'], [/\b(childs|childrens)\b(?!['’])/g, 'children', 'One child, two children'], [/\bmens\b/g, 'men', 'No plural'], [/\b(a|one) people\b/g, '$1 person', 'One person'], [/\b(two|three|four|five|six|seven|eight|nine|ten|\d+|many|several|some|few) persons\b/g, '$1 people', 'people, not persons'], [/\b(have|has|had) work (?=(?:as|in|at|with|for|on|there|here|together|hard)\b(?! hand))/g, '$1 worked ', 'Verb form after have'], [/\b(have|has|had) (learn|finish|manage|help|improve|develop|organise|organize|gain|receive|apply|attend|decide|start|move|live|study|graduate|pass|achieve|earn|train|prepare|serve|clean|cook|play|use|ask|try) (?!(?:text|book|center|centre|time|date|line|and|or|up)\b)/g, (m, a, v) => `${a} ${/[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : /e$/.test(v) ? v + 'd' : v + 'ed'} `, 'Verb form after have']
  ];
  // small pieces: what is wrong, what it should be, why
  function check(text) {
    const out = []; let now = text;
    for (const [re, to, why] of [...TURNS, ...PAIRS, ...G, ...G]) for (let k = 0; k < 6; k++) {
      let m = null, fix = ''; for (const x of now.matchAll(re)) { fix = typeof to === 'string' ? to.replace(/\$(\d)/g, (_, n) => x[n] ?? '') : to(...x, x.index, now); if (fix !== x[0]) { m = x; break; } } if (!m) break;
      // the piece takes its neighbours along until it stands there only once
      let word = m[0], a = m.index, b = a + word.length;
      while (now.split(word).length > 2 || word.trim().length < 4) { const r = now.slice(b).match(/^\s*[^\s]+/), l = now.slice(0, a).match(/[^\s]+\s*$/); if (r) { fix += r[0]; b += r[0].length; } else if (l) { fix = l[0] + fix; a -= l[0].length; } else break; word = now.slice(a, b); }
      out.push({ word, fix, why, raw: true, k: 'L' }); now = now.slice(0, a) + fix + now.slice(b);
    }
    return out;
  }
  return { check };
})();
