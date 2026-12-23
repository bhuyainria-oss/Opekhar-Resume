// Writing help by job. All text is original. [Brackets] mark facts the person has to fill in; the resume check flags any left over.
const Roles = (() => {
  const r = (name, words, profile, skills, points) => ({ name, words: words.split(','), profile, skills, points: points.split('\n').map(x => x.trim()).filter(Boolean) });
  const LIST = [
    r('Office administrator', 'office,admin,secretary,receptionist,assistant,clerk', 'Office administrator with [number] years of experience keeping calendars, records and visitors in order. I like clear systems and quick answers.', 'Calendar planning, Microsoft Office, Filing, Phone support, Invoicing, Minute taking',
      `Managed calendars and travel for [number] managers
      Answered around [number] calls and emails a day
      Set up a shared filing system that cut search time by [number]%
      Prepared invoices and tracked payments in [software]
      Organised meetings for up to [number] people, from room to minutes`),
    r('Sales assistant', 'sales,shop,retail,store,cashier,verkäufer', 'Sales assistant with [number] years in [type of shop]. I listen first, know the stock and keep the till right.', 'Customer advice, Cash handling, Stock control, Visual merchandising, Complaint handling, Teamwork',
      `Advised around [number] customers a day in a [type] shop
      Handled the till and closed daily takings of about [amount]
      Raised add-on sales by [number]% by suggesting matching products
      Restocked shelves and checked deliveries against orders
      Showed [number] new colleagues how the shop runs`),
    r('Customer service agent', 'customer,support,call,service desk,helpdesk', 'Customer service agent who stays calm and finishes the case. [Number] years on phone, chat and email.', 'Phone and chat support, CRM software, Complaint handling, Clear writing, Multitasking, Product knowledge',
      `Solved about [number] customer requests a day by phone, chat and email
      Kept customer satisfaction at [number]% over [period]
      Cut repeat calls by writing [number] short help articles
      Took over difficult cases from the team and settled them
      Logged every case in [CRM system]`),
    r('Software developer', 'software,developer,engineer,programmer,web,frontend,backend,entwickler', 'Software developer with [number] years of experience in [languages]. I write tested code and explain it plainly.', 'JavaScript, Python, SQL, Git, Testing, API design, Code review',
      `Built [feature or product] used by [number] people
      Cut page load time from [number] to [number] seconds
      Raised automated test coverage from [number]% to [number]%
      Moved [system] to [platform] without downtime
      Reviewed code and mentored [number] junior developers`),
    r('Nurse', 'nurse,nursing,care,carer,pflege', 'Registered nurse with [number] years in [ward or setting]. Careful with details, calm in emergencies, kind with families.', 'Patient care, Medication administration, Wound care, Documentation, Infection control, Shift handover',
      `Cared for up to [number] patients per shift on a [type] ward
      Gave medication and recorded it in [system]
      Trained [number] students and new nurses on the ward
      Helped introduce [procedure], which reduced [problem]
      Explained treatment and home care to patients and families`),
    r('Teacher', 'teacher,tutor,lehrer,education,kindergarten,trainer', 'Teacher of [subject] with [number] years of experience. I plan lessons with a clear goal and room for questions.', 'Lesson planning, Classroom management, Assessment, Parent meetings, Digital learning tools, Differentiation',
      `Taught [subject] to [number] classes of up to [number] pupils
      Raised the pass rate from [number]% to [number]%
      Planned lessons for mixed ability groups
      Ran an after-school [club or project] for [number] pupils
      Held regular meetings with parents and colleagues`),
    r('Accountant', 'account,bookkeep,finance,buchhalt,payroll,tax', 'Accountant with [number] years of experience in [type of company]. Accurate, on time and easy to work with at year end.', 'Bookkeeping, Month-end closing, VAT returns, DATEV, Excel, Payroll, Reconciliation',
      `Closed monthly accounts for [number] companies within [number] working days
      Prepared VAT returns and the annual accounts
      Found and corrected errors worth [amount]
      Moved paper invoices to [software], saving [number] hours a month
      Handled payroll for [number] employees`),
    r('Project manager', 'project,product manager,scrum,programme', 'Project manager with [number] years of experience leading teams of up to [number]. I keep scope, budget and people in view.', 'Project planning, Budget control, Risk management, Stakeholder communication, Agile methods, Jira',
      `Led [project] with a budget of [amount] and a team of [number]
      Delivered [number] projects on time and within budget
      Shortened delivery time by [number]% by changing [process]
      Reported progress and risks to [audience] every [period]
      Negotiated with [number] suppliers`),
    r('Warehouse worker', 'warehouse,logistic,picker,forklift,lager,packer', 'Warehouse worker with [number] years in [type of goods]. Reliable, quick and strict about safety.', 'Order picking, Forklift licence, Barcode scanners, Goods inwards, Stock counts, Workplace safety',
      `Picked and packed about [number] orders per shift
      Unloaded deliveries and checked them against the paperwork
      Drove forklifts without an accident for [period]
      Reduced picking mistakes by [number]% by relabelling shelves
      Helped with the yearly stock count of [number] items`),
    r('Server or barista', 'waiter,waitress,server,barista,restaurant,kellner,bar,hotel', 'Friendly server with [number] years in busy [type of place]. I remember orders and keep my tables happy.', 'Table service, Cash handling, Coffee making, Food hygiene, Reservations, Teamwork',
      `Looked after up to [number] tables per shift
      Took orders and payments with [till system]
      Raised drink sales by [number]% with daily suggestions
      Trained [number] new staff in service and hygiene
      Opened and closed the [restaurant or bar] on my own`),
    r('Cook', 'cook,chef,kitchen,koch,baker', 'Cook with [number] years of experience in [cuisine]. Clean station, steady pace, good food.', 'Food preparation, Menu planning, Food hygiene (HACCP), Stock ordering, Grill and sauce station, Teamwork',
      `Cooked for up to [number] guests per evening
      Ran the [station] station in a team of [number]
      Cut food waste by [number]% through better ordering
      Created [number] new dishes for the seasonal menu
      Kept the kitchen ready for every hygiene check`),
    r('Driver', 'driver,delivery,courier,fahrer,truck,bus', 'Driver with a [class] licence and [number] years on the road. Punctual, careful and polite at the door.', 'Licence class [class], Route planning, Load securing, Vehicle checks, Customer contact, Digital tachograph',
      `Delivered about [number] parcels or loads a day in [area]
      Drove [number] km a year without an accident
      Checked the vehicle and secured the load before every trip
      Planned routes with [app] and saved [number] minutes a day
      Handled payments and delivery papers`),
    r('Marketing manager', 'marketing,social media,content,seo,brand,communication', 'Marketer with [number] years of experience in [industry]. I test, measure and keep what works.', 'Campaign planning, Social media, SEO, Google Analytics, Copywriting, Newsletters, Budget planning',
      `Grew [channel] from [number] to [number] followers in [period]
      Planned campaigns with a yearly budget of [amount]
      Raised newsletter open rates from [number]% to [number]%
      Brought in [number] new enquiries a month through [channel]
      Worked with designers and agencies on [project]`),
    r('Electrician', 'electric,technician,mechanic,plumber,craft,elektriker,mechatronic', 'Qualified [trade] with [number] years of experience in [homes, industry or construction]. Tidy work that passes inspection.', 'Installation, Fault finding, Reading technical drawings, Maintenance, Safety rules, Customer contact',
      `Installed and tested [systems] in [number] buildings
      Found and repaired faults in [equipment]
      Carried out yearly maintenance for [number] customers
      Led a crew of [number] on site
      Kept test reports and documentation complete`),
    r('Student or first job', 'student,intern,trainee,apprentice,werkstudent,praktik,azubi', '[Subject] student looking for [type of job]. I learn quickly, turn up on time and like working with people.', 'Microsoft Office, Teamwork, Research, Presentations, Social media, Quick learner',
      `Completed a [number] week internship at [company]
      Worked [number] hours a week alongside my studies
      Organised [event] for [number] people with a student group
      Wrote a [project or paper] on [topic], graded [grade]
      Tutored younger students in [subject]`)
  ];
  const match = t => { t = (t || '').toLowerCase(); return t.trim() ? LIST.find(x => x.words.some(w => t.includes(w))) : null; };
  return { LIST, match };
})();
