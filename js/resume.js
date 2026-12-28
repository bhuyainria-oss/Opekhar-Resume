// Shared resume engine: data model, templates, page splitting. Used by the home page and the editor.
const Resume = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);

  // side: which column short sections go to. head: where the name sits.
  const TEMPLATES = [
    { id: 'clear', name: 'Clear', note: 'One quiet column. Safest for screening software.', font: 'Source Sans', color: '#1f5f8b', g: 's' },
    { id: 'rhine', name: 'Rhine', note: 'Compact and formal. Every point starts with a bold label.', font: 'Carlito', color: '#141414', plain: true, g: 'f' },
    { id: 'awning', name: 'Awning', note: 'A bold colour field with a scalloped edge.', font: 'Figtree', color: '#b3321f', g: 'c' },
    { id: 'ledger', name: 'Ledger', note: 'Dates in the margin, easy to scan.', font: 'Source Serif', color: '#231a35', g: 'f' },
    { id: 'shoreline', name: 'Shoreline', note: 'Soft tinted column on the left.', font: 'Figtree', color: '#0f6e78', side: true, g: 'm', ph: true, pos: 'left' },
    { id: 'lantern', name: 'Lantern', note: 'Solid column on the right, large photo.', font: 'Source Sans', color: '#4a2545', side: true, g: 'm', ph: true },
    { id: 'column', name: 'Column', note: 'Centred and bookish.', font: 'Source Serif', color: '#7a4a12', g: 'f' },
    { id: 'kite', name: 'Kite', note: 'A folded corner of colour, plain below.', font: 'Figtree', color: '#0f6e78', g: 'c' },
    { id: 'poster', name: 'Poster', note: 'A very large name. Good for short resumes.', font: 'Gabarito', color: '#8c1d4f', g: 'c' },
    { id: 'tabs', name: 'Tabs', note: 'Section headings on coloured tabs.', font: 'Source Sans', color: '#34406e', g: 'm' },
    { id: 'fold', name: 'Fold', note: 'Two columns split by a fine line.', font: 'Source Serif', color: '#1f5f8b', side: true, g: 'f', ph: true },
    { id: 'spine', name: 'Spine', note: 'A band of colour down the edge.', font: 'Figtree', color: '#4a2545', g: 'm' },
    { id: 'card', name: 'Card', note: 'Your name on a soft tinted card.', font: 'Figtree', color: '#0f6e78', g: 'm' },
    { id: 'signal', name: 'Signal', note: 'A thick coloured line, then plain text.', font: 'Gabarito', color: '#b3321f', g: 'm' },
    { id: 'gallery', name: 'Gallery', note: 'Section titles in their own narrow column.', font: 'Source Sans', color: '#231a35', g: 's' },
    { id: 'harbour', name: 'Harbour', note: 'Solid column on the left, calm on the right.', font: 'Source Serif', color: '#1f5f8b', side: true, g: 'm', ph: true, pos: 'left' },
    { id: 'compact', name: 'Compact', note: 'Fits a long career on fewer pages.', font: 'Source Sans', color: '#231a35', g: 's' },
    { id: 'atelier', name: 'Atelier', note: 'Name on the left, contact on the right.', font: 'Figtree', color: '#231a35', g: 'm' },
    { id: 'marquee', name: 'Marquee', note: 'Solid header above two columns.', font: 'Source Sans', color: '#0f6e78', side: true, top: true, g: 'm', ph: true },
    { id: 'timeline', name: 'Timeline', note: 'Your jobs along one line.', font: 'Figtree', color: '#b3321f', g: 'm' },
    { id: 'folio', name: 'Folio', note: 'Centred between fine rules, like a title page.', font: 'Source Serif', color: '#231a35', g: 'f' },
    { id: 'satchel', name: 'Satchel', note: 'Contact and skills on a rounded card.', font: 'Figtree', color: '#34406e', side: true, g: 'c', ph: true },
    { id: 'ribbon', name: 'Ribbon', note: 'Contact details on a coloured ribbon.', font: 'Source Sans', color: '#8c1d4f', g: 'c' },
    { id: 'terrace', name: 'Terrace', note: 'Wide header, narrow column on the left.', font: 'Source Serif', color: '#0f6e78', side: true, top: true, g: 'f', pos: 'left' },
    { id: 'bars', name: 'Bars', note: 'Section titles on solid bars.', font: 'Source Sans', color: '#1f5f8b', g: 's' },
    { id: 'monolith', name: 'Monolith', note: 'A dark block for the name, strict and calm.', font: 'Gabarito', color: '#231a35', g: 'm', ph: true },
    { id: 'avenue', name: 'Avenue', note: 'Two open columns, no colour fields.', font: 'Figtree', color: '#7a4a12', side: true, top: true, g: 'm' },
    { id: 'underscore', name: 'Underscore', note: 'Short thick lines under the titles.', font: 'Figtree', color: '#0f6e78', g: 's' },
    { id: 'frame', name: 'Frame', note: 'A thin border around every page.', font: 'Source Serif', color: '#7a4a12', g: 'f' },
    { id: 'beacon', name: 'Beacon', note: 'Clean header, solid column on the left.', font: 'Source Sans', color: '#34406e', side: true, top: true, g: 'm', ph: true, pos: 'left' },
    { id: 'pillbox', name: 'Pillbox', note: 'Rounded titles, friendly look.', font: 'Gabarito', color: '#8c1d4f', g: 'c', ph: true },
    { id: 'starboard', name: 'Starboard', note: 'Name and contact on the right.', font: 'Source Sans', color: '#1f5f8b', g: 's' },
    { id: 'mist', name: 'Mist', note: 'Titles on pale bands.', font: 'Figtree', color: '#4a2545', g: 's' },
    { id: 'vellum', name: 'Vellum', note: 'Light serif with plenty of air.', font: 'Source Serif', color: '#8c1d4f', g: 'f' },
    { id: 'mezzanine', name: 'Mezzanine', note: 'Tinted header and column, one soft field.', font: 'Figtree', color: '#b3321f', side: true, top: true, g: 'm', ph: true, pos: 'left' },
    // Built from parts: hd header, h headings, sd side column, deco shapes. One call per design.
    ...((N, V) => [
      N('quay', 's', 'Quay', 'Two fine bands down the edge.', 'Lato', '#1f5f8b', { deco: ['leftduo'], h: 'plain', ink: 1 }),
      N('plainsong', 's', 'Plainsong', 'Small capitals over fine lines.', 'Lato', '#231a35', { h: 'line', caps: 1, ink: 1 }),
      N('notebook', 's', 'Notebook', 'Dates on the left, one thin line on top.', 'Open Sans', '#1f5f8b', { hd: 'thin', h: 'plain', when: 'left' }),
      N('paperclip', 's', 'Paperclip', 'A hairline of colour, dark titles.', 'Inter', '#b3321f', { deco: ['topfine'], h: 'above', ink: 1, size: .96 }),
      N('minute', 's', 'Minute', 'Dense and tidy, contact on the right.', 'Arimo', '#26242b', { hd: 'split', h: 'line', tight: 1 }),
      N('linen', 's', 'Linen', 'A pale header, soft letters.', 'Nunito', '#0f6e78', { hd: 'tint', h: 'plain' }),
      N('daybreak', 's', 'Daybreak', 'A bar of colour beside your name.', 'Jost', '#c4542c', { hd: 'accent', h: 'plain' }),
      N('clearing', 's', 'Clearing', 'Wide margins, very calm.', 'DM Sans', '#5b5f66', { h: 'plain', caps: 1, m: 1.3, gap: 1.2, ns: .92 }),
      N('index', 's', 'Index', 'Titles on pale bands, contact with icons.', 'Work Sans', '#34406e', { h: 'tint', icons: 'contact', size: .96 }),
      N('tally', 's', 'Tally', 'Fits a lot, with a bar at each title.', 'Roboto', '#2f6b3a', { h: 'bar', tight: 1, hd: 'thin' }),
      N('envelope', 's', 'Envelope', 'Your name in a fine box.', 'IBM Plex Sans', '#231a35', { hd: 'box', h: 'plain', caps: 1 }),
      N('pebble', 's', 'Pebble', 'Rounded and friendly, skills as labels.', 'Nunito', '#7a4a12', { hd: 'boxsoft', h: 'tint', skills: 'chips' }),
      N('chancery', 'f', 'Chancery', 'Centred, with your contact between rules.', 'EB Garamond', '#231a35', { hd: 'rules', align: 'center', h: 'line', caps: 1, ink: 1, size: 1.12 }),
      N('registry', 'f', 'Registry', 'Double rules around your name.', 'PT Serif', '#1f3f6b', { hd: 'double', h: 'above', caps: 1, size: .98 }),
      N('counsel', 'f', 'Counsel', 'Employer first, in a bookish serif.', 'Libre Baskerville', '#5a1f2b', { hd: 'line', h: 'plain', first: 'org', size: .88, ns: .9 }),
      N('colonnade', 'f', 'Colonnade', 'A fine frame on every page.', 'Cormorant Garamond', '#4a3a1e', { deco: ['frame'], align: 'center', h: 'plain', caps: 1, size: 1.18, m: 1.2, ns: 1.1 }),
      N('lectern', 'f', 'Lectern', 'For study and research, with numbered pages.', 'Crimson Pro', '#0f4d56', { hd: 'thin', h: 'line', when: 'left', foot: 'name', size: 1.12 }),
      N('protocol', 'f', 'Protocol', 'Strict, black and compact.', 'Tinos', '#141414', { align: 'center', h: 'line', caps: 1, tight: 1, size: 1.12, ns: .85 }),
      N('ivory', 'f', 'Ivory', 'An elegant name over quiet text.', 'Lora', '#7a5a1e', { font2: 'Playfair Display', hd: 'rules', align: 'center', h: 'plain', size: .97, ns: 1.1 }),
      N('heirloom', 'f', 'Heirloom', 'Two corner marks, plenty of air.', 'EB Garamond', '#7a2331', { deco: ['brackets'], align: 'center', h: 'plain', size: 1.12, m: 1.2, ns: 1.1 }),
      N('treasury', 'f', 'Treasury', 'Solid and sober, contact on the right.', 'Merriweather', '#1d4d3a', { hd: 'split', h: 'above', size: .9, ns: .92 }),
      N('broadsheet', 'f', 'Broadsheet', 'Like the front page of a newspaper.', 'PT Serif', '#141414', { font2: 'Playfair Display', hd: 'double', align: 'center', h: 'above', cols: 'mix', ns: 1.35, size: .97 }),
      N('runway', 'm', 'Runway', 'A solid header, clean lines below.', 'Montserrat', '#1b3a5c', { hd: 'band', h: 'line', size: .92 }, V.photo),
      N('skyline', 'm', 'Skyline', 'A row of blocks along the top.', 'Poppins', '#0f6e78', { deco: ['tiles'], h: 'short', ink: 1, icons: 'contact', size: .92 }),
      N('bulletin', 'm', 'Bulletin', 'Your name on a block of colour.', 'Roboto', '#b3321f', { font2: 'Oswald', hd: 'tag', h: 'plain', caps: 1, hs: 1.12 }),
      N('circuit', 'm', 'Circuit', 'Made for technical work.', 'IBM Plex Sans', '#0b7285', { hd: 'accent', h: 'bar', skills: 'chips', icons: 'contact' }),
      N('loft', 'm', 'Loft', 'First name light, last name bold.', 'Jost', '#7b3f98', { duo: 1, h: 'short', ink: 1, ns: 1.15 }),
      N('lattice', 'm', 'Lattice', 'Skills in three neat columns.', 'Work Sans', '#1f5f8b', { hd: 'line', h: 'above', skills: 'grid', size: .96 }),
      N('placard', 'm', 'Placard', 'Your name on a rounded, solid card.', 'DM Sans', '#34406e', { hd: 'card', h: 'plain' }, V.photo),
      N('platform', 'm', 'Platform', 'Tall letters, strong lines.', 'Roboto', '#26242b', { font2: 'Oswald', hd: 'band', h: 'above', caps: 1, hs: 1.12 }),
      N('northlight', 'm', 'Northlight', 'An icon at every title.', 'Lato', '#1f6f8b', { hd: 'tint', duo: 1, h: 'plain', icons: 'all' }, V.photo),
      N('overlook', 'm', 'Overlook', 'Half a page of pale colour behind the top.', 'Inter', '#34406e', { deco: ['half'], h: 'line', size: .96 }),
      N('girder', 'm', 'Girder', 'A bar above and one below.', 'Work Sans', '#231a35', { deco: ['top', 'bottom'], hd: 'split', h: 'line', size: .96 }),
      N('hinge', 'm', 'Hinge', 'Everything turns to the right edge.', 'DM Sans', '#b3321f', { deco: ['right'], align: 'right', h: 'plain' }),
      N('quarterdeck', 'm', 'Quarterdeck', 'Short sections share a row.', 'Open Sans', '#1d4d3a', { hd: 'band', h: 'tint', cols: 'mix', size: .96 }),
      N('tandem', 'm', 'Tandem', 'One column on top, two at the bottom.', 'Rubik', '#1f5f8b', { hd: 'line', h: 'plain', cols: 'mix', levels: 'dots', size: .95 }),
      N('sunrise', 'c', 'Sunrise', 'A round sun in the corner.', 'Poppins', '#e07a5f', { deco: ['sun'], h: 'plain', size: .92 }),
      N('tide', 'c', 'Tide', 'Your name on a wave.', 'Nunito', '#0f6e78', { deco: ['wave'], on: 1, h: 'plain' }, V.photo),
      N('lagoon', 'c', 'Lagoon', 'Two waves in two shades.', 'Lato', '#1f5f8b', { deco: ['waves'], on: 1, h: 'short', ink: 1, icons: 'contact' }, V.photo),
      N('canyon', 'c', 'Canyon', 'A bold slope across the top.', 'Montserrat', '#a8432a', { deco: ['slope'], on: 1, h: 'plain', caps: 1, size: .92 }),
      N('summit', 'c', 'Summit', 'Two slopes that cross.', 'Jost', '#34406e', { deco: ['slopes'], on: 1, h: 'bar' }, V.photo),
      N('pennant', 'c', 'Pennant', 'The header points to your story.', 'Poppins', '#4a2545', { deco: ['arrow'], on: 1, align: 'center', h: 'plain', size: .92 }),
      N('bubbles', 'c', 'Bubbles', 'Playful, with rounded titles.', 'Rubik', '#b8377a', { deco: ['bubbles'], h: 'pill', skills: 'chips', size: .95 }),
      N('mosaic', 'c', 'Mosaic', 'Small squares in the corner.', 'DM Sans', '#0b7285', { deco: ['steps'], h: 'plain', skills: 'chips', levels: 'dots' }),
      N('origami', 'c', 'Origami', 'Two folded corners.', 'Work Sans', '#6b4fa0', { deco: ['corners'], h: 'short', ink: 1, size: .96 }),
      N('meadow', 'c', 'Meadow', 'A soft green hill, icons at the titles.', 'Nunito', '#2f6b3a', { deco: ['tintwave'], h: 'plain', icons: 'all', skills: 'chips' }, V.photo),
      N('crescent', 'c', 'Crescent', 'Two circles, one light and one dark.', 'Jost', '#4a2545', { deco: ['moons'], duo: 1, h: 'line' }),
      N('bookmark', 'c', 'Bookmark', 'A ribbon hangs from the top.', 'Lora', '#7a2331', { deco: ['flag'], h: 'plain', size: .97 }),
      N('picket', 'c', 'Picket', 'Three stripes of different length.', 'DM Sans', '#c98a1b', { deco: ['stripes'], h: 'bar', ink: 1 }),
      N('letterpress', 'c', 'Letterpress', 'Slab letters and solid titles.', 'Source Sans', '#26242b', { font2: 'Roboto Slab', hd: 'under', h: 'solid' }),
      N('gumdrop', 'c', 'Gumdrop', 'A bright card with dark letters.', 'Poppins', '#ffc42e', { hd: 'card', h: 'tint', skills: 'chips', size: .92 }, V.photo),
      N('alcove', 'm', 'Alcove', 'Name, photo and contact on a dark column.', 'Lato', '#1b3a5c', { sd: 'solid', inSide: 1, icons: 'contact', levels: 'dots', h: 'line', shape: 'round' }, V.left, V.photo),
      N('veranda', 'm', 'Veranda', 'Dark column on the right, levels as bars.', 'Montserrat', '#1d4d3a', { sd: 'solid', inSide: 1, levels: 'bars', h: 'plain', size: .92, icons: 'contact' }, V.right, V.photo),
      N('pantry', 'c', 'Pantry', 'A pale column with skills as labels.', 'Nunito', '#b3321f', { sd: 'tint', inSide: 1, skills: 'chips', h: 'plain', shape: 'soft' }, V.left, V.photo),
      N('cabinet', 's', 'Cabinet', 'A grey column, small capitals.', 'Open Sans', '#231a35', { sd: 'grey', h: 'line', caps: 1, ink: 1, size: .96 }, V.left),
      N('hallway', 's', 'Hallway', 'Only a hairline between the columns.', 'Jost', '#5b5f66', { sd: 'line', h: 'plain', caps: 1 }, V.right),
      N('pergola', 'c', 'Pergola', 'Details on a rounded card.', 'Poppins', '#c4542c', { sd: 'card', h: 'plain', skills: 'chips', shape: 'soft', size: .92 }, V.left, V.photo),
      N('loggia', 'f', 'Loggia', 'A thin box beside a classic serif.', 'PT Serif', '#7a4a12', { sd: 'box', h: 'plain', size: .96, shape: 'square' }, V.right, V.photo),
      N('greenhouse', 'm', 'Greenhouse', 'Icons everywhere, levels as dots.', 'DM Sans', '#2f6b3a', { sd: 'tint', icons: 'all', levels: 'dots', h: 'plain', shape: 'round' }, V.right, V.photo),
      N('observatory', 'c', 'Observatory', 'A bright column with dark letters.', 'Rubik', '#ffc42e', { sd: 'solid', h: 'short', ink: 1, shape: 'round', size: .95 }, V.left, V.photo),
      N('library', 'f', 'Library', 'A quiet grey margin for the short facts.', 'Merriweather', '#5a1f2b', { sd: 'grey', h: 'line', size: .88 }, V.right),
      N('workshop', 'm', 'Workshop', 'Charcoal column, skills as labels.', 'IBM Plex Sans', '#33373d', { sd: 'solid', skills: 'chips', h: 'plain', caps: 1, icons: 'contact' }, V.left, V.photo),
      N('gatehouse', 'f', 'Gatehouse', 'Narrow facts on the left, story on the right.', 'EB Garamond', '#1f3f6b', { sd: 'line', h: 'plain', size: 1.12, sw: .88, ns: 1.1 }, V.left),
      N('belfry', 'f', 'Belfry', 'An elegant name on a pale column.', 'Lora', '#4a2545', { font2: 'Playfair Display', sd: 'tint', inSide: 1, h: 'line', size: .96, shape: 'round' }, V.left, V.photo),
      N('foundry', 'm', 'Foundry', 'Black, white and bars.', 'Roboto', '#141414', { sd: 'solid', h: 'short', levels: 'bars', icons: 'contact', shape: 'square' }, V.right, V.photo),
      N('boulevard', 'm', 'Boulevard', 'Solid header, two open columns.', 'Montserrat', '#0f6e78', { hd: 'band', sd: 'line', h: 'plain', size: .92 }, V.top, V.photo),
      N('plaza', 's', 'Plaza', 'Pale header, short facts first.', 'Open Sans', '#1f5f8b', { hd: 'tint', h: 'above', size: .96 }, V.topLeft),
      N('crossing', 'c', 'Crossing', 'Two cards: your name and your facts.', 'DM Sans', '#4a2545', { hd: 'card', sd: 'card', h: 'plain', levels: 'dots' }, V.top, V.photo),
      N('esplanade', 'c', 'Esplanade', 'A slope above two columns.', 'Poppins', '#34406e', { deco: ['slope'], on: 1, h: 'line', size: .92 }, V.top, V.photo),
      N('causeway', 's', 'Causeway', 'Compact, with a grey column.', 'Inter', '#26242b', { hd: 'thin', sd: 'grey', h: 'plain', caps: 1, tight: 1 }, V.top),
      N('promenade', 'm', 'Promenade', 'Contact on the right, lines above the titles.', 'Work Sans', '#7a4a12', { hd: 'split', h: 'above', caps: 1, size: .95 }, V.topLeft),
      N('arcade', 'm', 'Arcade', 'Slab titles, solid header, pale column.', 'Source Sans', '#8c1d4f', { font2: 'Roboto Slab', hd: 'band', sd: 'tint', h: 'plain' }, V.topLeft, V.photo),
      N('jetty', 'c', 'Jetty', 'A wave above, a hairline between.', 'Nunito', '#1f5f8b', { deco: ['wave'], on: 1, sd: 'line', h: 'plain', icons: 'contact' }, V.top, V.photo),
      N('bazaar', 'c', 'Bazaar', 'Coloured blocks and rounded titles.', 'Rubik', '#b3321f', { deco: ['tiles'], sd: 'tint', h: 'pill', size: .94 }, V.top),
      N('atrium', 'f', 'Atrium', 'Centred name, light columns.', 'Cormorant Garamond', '#1d4d3a', { hd: 'rules', align: 'center', sd: 'line', h: 'plain', caps: 1, size: 1.18, ns: 1.1 }, V.top),
      N('embassy', 'f', 'Embassy', 'Double rules over two columns.', 'EB Garamond', '#141414', { hd: 'double', align: 'center', h: 'line', size: 1.1 }, V.topLeft),
      N('courtyard', 'c', 'Courtyard', 'Everything rounded, nothing loud.', 'Nunito', '#0f6e78', { hd: 'boxsoft', sd: 'card', h: 'plain', skills: 'chips' }, V.topLeft, V.photo),
      N('belvedere', 'm', 'Belvedere', 'Tall name on a block, grey column.', 'Open Sans', '#1b3a5c', { font2: 'Oswald', hd: 'tag', sd: 'grey', h: 'plain', caps: 1, hs: 1.12, size: .96 }, V.topLeft),
      N('rotunda', 'c', 'Rotunda', 'Two circles and two columns.', 'Jost', '#c4542c', { deco: ['moons'], h: 'plain', skills: 'chips', duo: 1 }, V.top),
      N('stairwell', 'm', 'Stairwell', 'Stepped squares, bars for languages.', 'IBM Plex Sans', '#34406e', { deco: ['steps'], sd: 'line', h: 'plain', levels: 'bars' }, V.top),
      N('parlour', 'f', 'Parlour', 'A classic name with a coloured bar.', 'Source Sans', '#7a2331', { font2: 'Libre Baskerville', hd: 'accent', sd: 'tint', h: 'plain', ns: .85, hs: .92 }, V.top, V.photo),
      N('drawbridge', 'm', 'Drawbridge', 'Charcoal header, grey column.', 'Lato', '#33373d', { hd: 'band', sd: 'grey', h: 'line', caps: 1, icons: 'contact' }, V.topLeft, V.photo),
      N('dockyard', 's', 'Dockyard', 'The most text on one page, in two columns.', 'Arimo', '#1f3f6b', { hd: 'line', h: 'plain', tight: 1, sw: .92 }, V.top),
      N('almanac', 's', 'Almanac', 'Dates on the left, a line above every title.', 'Inter', '#1d4d3a', { h: 'above', when: 'left', size: .95 }),
      N('signpost', 's', 'Signpost', 'Short thick lines, contact with icons.', 'Arimo', '#b3321f', { hd: 'thin', h: 'short', ink: 1, icons: 'contact' }),
      N('ruler', 's', 'Ruler', 'A line under your name, bars at the titles.', 'Lato', '#34406e', { hd: 'line', h: 'bar', caps: 1 }),
      N('margin', 's', 'Margin', 'Two fine bands and pale titles.', 'DM Sans', '#7a4a12', { deco: ['leftduo'], h: 'tint', size: .96 }),
      N('postcard', 'c', 'Postcard', 'Two folded corners, skills as labels.', 'Nunito', '#0b7285', { deco: ['corners'], hd: 'thin', h: 'plain', skills: 'chips' }, V.photo),
      N('sonata', 'f', 'Sonata', 'Centred serif between two bars.', 'Crimson Pro', '#4a2545', { deco: ['top', 'bottom'], align: 'center', h: 'line', caps: 1, size: 1.12 }),
      N('magistrate', 'f', 'Magistrate', 'Solid titles under a double rule.', 'Tinos', '#1f3f6b', { hd: 'double', h: 'solid', size: 1.1, ns: .9 }),
      N('quill', 'f', 'Quill', 'Light first name, dates on the left.', 'Lora', '#1d4d3a', { duo: 1, h: 'line', when: 'left', size: .96 }),
      N('archive', 'f', 'Archive', 'A fine frame, a bar beside your name.', 'IBM Plex Serif', '#5a1f2b', { deco: ['frame'], hd: 'accent', h: 'above', size: .94, m: 1.1 }),
      N('concourse', 'm', 'Concourse', 'Solid header, short lines, skills in columns.', 'Rubik', '#1f3f6b', { hd: 'band', h: 'short', skills: 'grid', size: .95 }, V.photo),
      N('turbine', 'm', 'Turbine', 'Stripes in the corner, tall titles.', 'Roboto', '#0b7285', { font2: 'Oswald', deco: ['stripes'], h: 'line', caps: 1, hs: 1.1 }),
      N('keystone', 'm', 'Keystone', 'Name on a block, dates on the left.', 'Work Sans', '#4a2545', { hd: 'tag', h: 'short', when: 'left', size: .95 }),
      N('mainsail', 'm', 'Mainsail', 'A slope on top, icons at every title.', 'Open Sans', '#1b3a5c', { deco: ['slope'], on: 1, h: 'above', icons: 'all', size: .95 }, V.photo),
      N('causerie', 'm', 'Causerie', 'Pale header, bars, short sections in one row.', 'Lato', '#8c1d4f', { hd: 'tint', h: 'bar', cols: 'mix' }, V.photo),
      N('firefly', 'c', 'Firefly', 'A sun in the corner, dots for languages.', 'Rubik', '#c98a1b', { deco: ['sun'], h: 'pill', ink: 1, levels: 'dots', size: .94 }),
      N('carousel', 'c', 'Carousel', 'Waves on top, rounded labels.', 'Poppins', '#6b4fa0', { deco: ['waves'], on: 1, h: 'pill', skills: 'chips', size: .92 }, V.photo),
      N('orchard', 'c', 'Orchard', 'A green hill and pale titles.', 'Jost', '#2f6b3a', { deco: ['tintwave'], h: 'tint', levels: 'dots' }, V.photo),
      N('compass', 'm', 'Compass', 'Dark column on the left, icons everywhere.', 'Inter', '#0f4d56', { sd: 'solid', inSide: 1, icons: 'all', h: 'tint', levels: 'bars', size: .95, shape: 'round' }, V.left, V.photo),
      N('annex', 's', 'Annex', 'A thin box for the short facts.', 'Arimo', '#33373d', { sd: 'box', h: 'line', caps: 1, tight: 1 }, V.left),
      N('conservatory', 'f', 'Conservatory', 'A pale column with a bookish serif.', 'Crimson Pro', '#0f6e78', { sd: 'tint', h: 'above', size: 1.1, levels: 'dots', shape: 'soft' }, V.right, V.photo),
      N('gazebo', 'c', 'Gazebo', 'Bubbles above two columns.', 'Nunito', '#b8377a', { deco: ['bubbles'], sd: 'card', h: 'plain', skills: 'chips' }, V.topLeft),
      N('forum', 'm', 'Forum', 'Name on a card, hairline between the columns.', 'Work Sans', '#1d4d3a', { hd: 'card', sd: 'line', h: 'short', size: .95, icons: 'contact' }, V.topLeft, V.photo),
      N('citadel', 'f', 'Citadel', 'Centred name in a box, fine line between.', 'PT Serif', '#26242b', { hd: 'box', align: 'center', sd: 'line', h: 'line', size: .96 }, V.topLeft),
      N('viaduct', 's', 'Viaduct', 'Contact on the right, a boxed column.', 'IBM Plex Sans', '#1f5f8b', { hd: 'split', sd: 'box', h: 'plain', tight: 1 }, V.top)
    ])((id, g, name, note, font, color, k, ...more) => ({ id, name, note, font, color, g, k, ...Object.assign({}, ...more) }), { photo: { ph: true }, left: { side: true, pos: 'left' }, right: { side: true, pos: 'right' }, top: { side: true, top: true, pos: 'right' }, topLeft: { side: true, top: true, pos: 'left' } })
  ];
  // The gallery opens with a mix of styles, so nobody has to scroll far to see the range
  const LEAD = 'clear,alcove,runway,lagoon,plainsong,shoreline,chancery,gumdrop,circuit,greenhouse,loft,awning,registry,placard,mosaic,harbour,minute,boulevard,rhine,sunrise,cabinet,ivory,skyline,crossing,index,summit,belfry,compact,observatory,lattice,mezzanine,letterpress'.split(',');
  TEMPLATES.sort((a, b) => (LEAD.indexOf(a.id) + 1 || 999) - (LEAD.indexOf(b.id) + 1 || 999));
  // Sans first, then serif. The Word file uses the nearest font every computer has.
  const WORD = { Carlito: 'Calibri', 'Source Sans': 'Segoe UI', Figtree: 'Segoe UI', Gabarito: 'Trebuchet MS', Lato: 'Calibri', 'Open Sans': 'Segoe UI', Roboto: 'Arial', Montserrat: 'Verdana', Poppins: 'Century Gothic', Inter: 'Arial', Jost: 'Century Gothic', Nunito: 'Trebuchet MS', 'Work Sans': 'Arial', 'IBM Plex Sans': 'Arial', 'DM Sans': 'Arial', Rubik: 'Trebuchet MS', Arimo: 'Arial', Oswald: 'Arial Narrow',
    'Source Serif': 'Cambria', 'IBM Plex Serif': 'Cambria', 'PT Serif': 'Georgia', Merriweather: 'Georgia', Lora: 'Georgia', 'EB Garamond': 'Garamond', 'Libre Baskerville': 'Book Antiqua', 'Playfair Display': 'Georgia', 'Crimson Pro': 'Garamond', 'Roboto Slab': 'Rockwell', 'Cormorant Garamond': 'Garamond', Tinos: 'Times New Roman' };
  const FONTS = Object.keys(WORD);
  // What a person can change on top of any template. The first value always means "as in the template".
  const PICK = { cols: ['auto', 'one', 'left', 'right', 'mix'], align: ['auto', 'left', 'center', 'right'], icons: ['auto', 'none', 'contact', 'all'], skills: ['auto', 'text', 'chips', 'grid'], levels: ['auto', 'words', 'dots', 'bars'], when: ['auto', 'right', 'left', 'under'], first: ['auto', 'role', 'org'], shape: ['auto', 'round', 'soft', 'square'], foot: ['auto', 'none', 'num', 'name'], lead: ['auto', 'on', 'off'], heads: ['auto', 'plain', 'line', 'bar', 'caps', 'above', 'solid', 'tint', 'pill', 'short'], dates: ['typed', 'short', 'long', 'number'] };
  const DIAL = { size: [.8, 1.25], lh: [1.1, 1.8, 1.42], margin: [.6, 1.4], gap: [.5, 1.6], ns: [.6, 1.5], hs: [.75, 1.5], ps: [.6, 1.6], sw: [.75, 1.3] };
  const COLORS = ['#231a35', '#1f5f8b', '#0f6e78', '#4a2545', '#b3321f', '#7a4a12', '#8c1d4f', '#34406e', '#2f6b3a', '#5b5f66', '#c98a1b', '#e07a5f', '#1b3a5c', '#6b4fa0', '#141414'];
  const PAPER = { a4: ['210mm', '297mm'], letter: ['215.9mm', '279.4mm'] };

  // form: entries | tags | levels | text
  const KINDS = {
    work: { form: 'entries', en: 'Experience', de: 'Berufserfahrung', f: ['Job title', 'Employer'] },
    edu: { form: 'entries', en: 'Education', de: 'Ausbildung', f: ['Degree or course', 'School'] },
    skills: { form: 'tags', en: 'Skills', de: 'Kenntnisse', side: true },
    langs: { form: 'levels', en: 'Languages', de: 'Sprachen', side: true },
    projects: { form: 'entries', en: 'Projects', de: 'Projekte', f: ['Project', 'Client or team'] },
    certs: { form: 'entries', en: 'Certificates', de: 'Zertifikate', f: ['Certificate', 'Issued by'] },
    volunteer: { form: 'entries', en: 'Volunteering', de: 'Ehrenamt', f: ['Role', 'Organisation'] },
    interests: { form: 'text', en: 'Interests', de: 'Interessen', side: true },
    refs: { form: 'text', en: 'References', de: 'Referenzen' },
    custom: { form: 'entries', en: 'More', de: 'Weiteres', f: ['Title', 'Subtitle'] }
  };
  const WORDS = { en: { summary: 'Profile', contact: 'Contact' }, de: { summary: 'Profil', contact: 'Kontakt' } };

  const item = (o = {}) => ({ id: uid(), role: '', org: '', place: '', from: '', to: '', text: '', name: '', level: '', ...o });
  const section = (kind, o = {}) => ({ id: uid(), kind, title: '', hidden: false, col: '', items: KINDS[kind].form === 'entries' || KINDS[kind].form === 'levels' ? [item()] : [], text: '', ...o });
  const blank = () => ({
    id: uid(), title: 'My resume', tpl: 'clear', color: '#1f5f8b', font: 'Source Sans', size: 1, lh: 1.42, paper: 'a4', lang: 'en', showPhoto: true, margin: 1, gap: 1, font2: '', ns: 1, hs: 1, ps: 1, sw: 1, ...Object.fromEntries(Object.entries(PICK).map(([k, v]) => [k, v[0]])),
    p: { name: '', role: '', email: '', phone: '', city: '', link1: '', name1: '', link2: '', name2: '', photo: '' }, summary: '',
    sections: ['work', 'edu', 'skills', 'langs'].map(k => section(k)),
    letter: { to: '', date: '', subject: '', body: '', close: '' }, ad: '', job: { role: '', org: '', url: '' }, prep: {}
  });
  const sample = () => ({ ...blank(), title: 'Example resume',
    p: { name: 'Mira Lindqvist', role: 'Operations coordinator', email: 'mira@example.com', phone: '+49 555 0142', city: 'Leipzig, Germany', link1: 'example.com/mira', link2: '', photo: '' },
    summary: 'Operations coordinator with six years in food logistics. I plan delivery routes, train warehouse teams and turn messy spreadsheets into schedules people follow.',
    sections: [
      section('work', { items: [
        item({ role: 'Operations coordinator', org: 'Kornblume Foods', place: 'Leipzig', from: 'Mar 2022', to: 'Present', text: 'Plan 40 daily delivery routes for three depots\nCut late deliveries from 9% to 4% by moving loading to the evening shift\nTrain new dispatch staff and wrote the depot handbook' }),
        item({ role: 'Warehouse team lead', org: 'Nordlicht Lager', place: 'Halle', from: 'Aug 2019', to: 'Feb 2022', text: 'Led a shift team of 12 people\nIntroduced barcode picking, which halved packing mistakes\nHandled stock counts and supplier returns' })] }),
      section('edu', { items: [item({ role: 'BA Logistics management', org: 'Saale College', place: 'Halle', from: '2016', to: '2019', text: 'Final project on cold-chain planning for small bakeries' })] }),
      section('skills', { text: 'Route planning, Excel, SAP, Shift scheduling, Forklift licence, Staff training' }),
      section('langs', { items: [item({ name: 'Swedish', level: 'Native' }), item({ name: 'German', level: 'C1' }), item({ name: 'English', level: 'C1' })] })],
    letter: { to: 'Hiring team\nBirkenhof Bakery Group\nDresden', date: '', subject: 'Application: Logistics planner', body: 'Dear hiring team,\n\nYour bakeries need bread on the shelf by six. For the past three years I have planned early routes for a food supplier, and I would like to do the same for you.\n\nAt Kornblume Foods I plan 40 routes a day. Moving loading to the evening shift cut our late deliveries by more than half. I also train new dispatch staff, so I know how to explain a plan as well as make one.\n\nI would be glad to talk through how your depots work today and where I could help first.', close: 'Kind regards' } });

  // Anything loaded from a file or storage is rebuilt field by field.
  const S = (v, n = 20000) => typeof v === 'string' ? v.slice(0, n) : '';
  const num = (v, a, b, d) => (v = Number(v), v >= a && v <= b ? v : d);
  const fix = (o, base) => Object.fromEntries(Object.keys(base).map(k => [k, S(o?.[k], k === 'photo' ? 2e6 : 20000)]));
  function clean(d) {
    const b = blank();
    if (!d || typeof d !== 'object') return b;
    const o = { ...b, id: /^\w{3,20}$/.test(d.id) ? d.id : b.id, title: S(d.title, 200) || b.title, summary: S(d.summary), ad: S(d.ad),
      tpl: TEMPLATES.some(t => t.id === d.tpl) ? d.tpl : 'clear', color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : b.color,
      font: FONTS.includes(d.font) ? d.font : b.font, font2: FONTS.includes(d.font2) ? d.font2 : '', ...Object.fromEntries(Object.entries(DIAL).map(([k, [lo, hi, x = 1]]) => [k, num(d[k], lo, hi, x)])), ...Object.fromEntries(Object.entries(PICK).map(([k, v]) => [k, v.includes(d[k]) ? d[k] : v[0]])),
      paper: PAPER[d.paper] ? d.paper : 'a4', lang: WORDS[d.lang] ? d.lang : 'en', showPhoto: d.showPhoto !== false,
      p: fix(d.p, b.p), letter: fix(d.letter, b.letter), job: fix(d.job, b.job),
      prep: Object.fromEntries(Object.entries(d.prep && typeof d.prep === 'object' && !Array.isArray(d.prep) ? d.prep : {}).slice(0, 80).map(([k, v]) => [S(k, 300), S(v, 4000)]).filter(x => x[0] && x[1])) };
    if (!/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(o.p.photo)) o.p.photo = '';
    o.sections = (Array.isArray(d.sections) ? d.sections : []).slice(0, 40).filter(s => s && Object.hasOwn(KINDS, s.kind)).map(s => ({
      id: uid(), kind: s.kind, title: S(s.title, 200), text: S(s.text), hidden: s.hidden === true, col: ['side', 'main'].includes(s.col) ? s.col : '',
      items: (Array.isArray(s.items) ? s.items : []).slice(0, 80).map(i => { const c = item(); return { ...fix(i, c), id: c.id }; }) }));
    return o;
  }

  // **bold** is the only formatting inside text. The rest is always escaped.
  const rich = t => esc(t).replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<b>$1</b>'), bare = t => t.replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '$1');
  const at = (path, html, line) => `<div data-f="${path}"${line === undefined ? '' : ` data-l="${line}"`}>${html}</div>`;   // lets the editor jump from page to field
  // The template's own parts, with the person's choices on top
  const NO_LEFT = ['gallery', 'timeline', 'tabs'];                          // these already use the space on the left
  function look(d) {
    const T = TEMPLATES.find(t => t.id === d.tpl), k = T.k || {}, own = T.pos || (T.side ? 'right' : ''), v = (key, x) => d[key] && d[key] !== 'auto' ? d[key] : k[key] || x;
    let side = !!T.side, top = !!T.top, pos = own; const cols = d.cols === 'auto' ? k.cols || '' : d.cols;
    if (cols === 'one' || cols === 'mix') side = false;
    if (cols === 'left' || cols === 'right') { if (!side) side = top = true; pos = cols; }
    return { T, k, side, top, pos, moved: side && (pos !== own || !T.side), flat: !!T.side && !side, mix: cols === 'mix', align: v('align', ''), icons: v('icons', 'none'), skills: v('skills', 'text'), levels: v('levels', 'words'), when: (w => w === 'left' && NO_LEFT.includes(T.id) ? '' : w)(v('when', T.id === 'ledger' ? '' : 'right')), first: v('first', 'role'), shape: v('shape', ''), foot: v('foot', 'none'), lead: v('lead', T.id === 'rhine' ? 'on' : 'off') === 'on',
      heads: d.heads === 'auto' || d.heads === 'caps' ? k.h || 'auto' : d.heads, caps: d.heads === 'caps' || (d.heads === 'auto' && !!k.caps) };
  }
  const isShort = s => (s.col || (KINDS[s.kind].side ? 'side' : 'main')) === 'side';
  const inSide = (d, s) => look(d).side && isShort(s);
  const noWord = ['awning', 'ledger', 'kite', 'tabs', 'spine', 'gallery', 'timeline', 'frame', 'satchel', 'atelier', 'folio', 'card'];        // shapes Word can't draw the same way
  const sameInWord = t => t.k ? !(t.k.deco || []).some(x => x !== 'half') && !['card', 'boxsoft'].includes(t.k.hd) && t.k.when !== 'left' && !['card', 'box'].includes(t.k.sd) : !noWord.includes(t.id);
  const FILTERS = [['all', 'All', () => true], ['safe', 'Safest for online forms', t => !t.side], ['two', 'Two columns', t => t.side], ['photo', 'With photo', t => t.ph], ['word', 'Same look in Word', sameInWord], ['s', 'Simple'], ['m', 'Modern'], ['c', 'Creative'], ['f', 'Formal'], ['tight', 'Fits a lot', t => t.id === 'compact' || t.id === 'rhine' || t.k?.tight]].map(([id, name, f]) => ({ id, name, has: f || (t => t.g === id) }));
  // A colour people can read: white or dark letters on it, and a darker shade of it for text on white
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), lum = c => rgb(c).map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  const onColor = c => 1.05 / (lum(c) + .05) >= 3.6 ? '#ffffff' : '#231f2b';
  const inkColor = c => { let x = c; for (let i = 0; i < 24 && 1.05 / (lum(x) + .05) < 4.5; i++) x = '#' + rgb(x).map(v => Math.round(v * .93).toString(16).padStart(2, '0')).join(''); return x; };
  // Drawn as plain shapes (M, L, H, V, C, Z only), so the PDF writer can copy them
  const O = (x, y, r) => { const k = r * .5523, f = v => +v.toFixed(2); return `M${f(x)} ${f(y - r)}C${f(x + k)} ${f(y - r)} ${f(x + r)} ${f(y - k)} ${f(x + r)} ${f(y)}C${f(x + r)} ${f(y + k)} ${f(x + k)} ${f(y + r)} ${f(x)} ${f(y + r)}C${f(x - k)} ${f(y + r)} ${f(x - r)} ${f(y + k)} ${f(x - r)} ${f(y)}C${f(x - r)} ${f(y - k)} ${f(x - k)} ${f(y - r)} ${f(x)} ${f(y - r)}Z`; };
  const ICONS = {
    mail: ['M1 4H23V20H1Z M3 7.400V18H21V7.400L12 14Z M4.600 6L12 11.500L19.400 6Z'], phone: ['M6 1H18V23H6Z M8 4V18H16V4Z M11 19.500H13V21.300H11Z'],
    pin: ['M12 1C7.600 1 4 4.600 4 9C4 15 12 23 12 23C12 23 20 15 20 9C20 4.600 16.400 1 12 1Z ' + O(12, 9, 3)], web: [O(12, 12, 11) + O(12, 12, 9), 'M12 1C15.500 3 17 7 17 12C17 17 15.500 21 12 23C8.500 21 7 17 7 12C7 7 8.500 3 12 1Z M12 3.500C10 5 9 8 9 12C9 16 10 19 12 20.500C14 19 15 16 15 12C15 8 14 5 12 3.500Z', 'M2 11H22V13H2Z'],
    summary: [O(12, 7, 5), 'M2 22.500C2 16.500 6.500 13.800 12 13.800C17.500 13.800 22 16.500 22 22.500Z'], work: ['M8 2H16V6H23V12.500H1V6H8Z M10 4V6H14V4Z', 'M1 14H10V16.500H14V14H23V21.500H1Z'], edu: ['M12 3L23.500 9L12 15L.5 9Z', 'M5 13L12 16.700L19 13V17.500C17 20 14.500 21 12 21C9.500 21 7 20 5 17.500Z'],
    skills: ['M12 1L15.200 8.300L23 9.100L17.100 14.300L18.800 22L12 18L5.200 22L6.900 14.300L1 9.100L8.800 8.300Z'], langs: ['M1 3H23V17.500H12.500L6.500 23V17.500H1Z M5.500 7V9H18.500V7Z M5.500 11.500V13.500H14V11.500Z'], projects: ['M1 4H10L12.500 7H23V20.500H1Z'], certs: [O(12, 8.500, 7.500) + O(12, 8.500, 3.500), 'M7.500 16L5.500 23.500L12 20.500L18.500 23.500L16.500 16C15.200 16.800 13.600 17.300 12 17.300C10.400 17.300 8.800 16.800 7.500 16Z'],
    volunteer: ['M12 21.500C4.500 16 1.500 12.500 1.500 8.200C1.500 5 4 2.800 6.900 2.800C9 2.800 11 4 12 6C13 4 15 2.800 17.100 2.800C20 2.800 22.500 5 22.500 8.200C22.500 12.500 19.500 16 12 21.500Z'], interests: [O(12, 12, 11) + O(8, 9.500, 1.700) + O(16, 9.500, 1.700) + 'M6 13.500H18C17.500 17 15 19 12 19C9 19 6.500 17 6 13.500Z'],
    refs: ['M2 5H10V12.500C10 16.500 8 19 4 20V17C6 16.200 7 14.700 7 13H2Z', 'M14 5H22V12.500C22 16.500 20 19 16 20V17C18 16.200 19 14.700 19 13H14Z'], custom: ['M2 4H6V8H2Z M9 5H22V7H9Z M2 10H6V14H2Z M9 11H22V13H9Z M2 16H6V20H2Z M9 17H22V19H9Z']
  };
  const icon = k => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k].map(p => `<path fill-rule="evenodd" d="${p}"/>`).join('')}</svg>`;
  // How far a language level goes, in fifths. Words the list doesn't know get no dots, only the word.
  const LV = [[/native|mother|mutter|bilingual|c2/, 5], [/fluent|c1|verhandlung|fließend|fliessend|proficient|advanced/, 4], [/b2|very good|sehr gut|professional|upper/, 4], [/b1|good|gut|intermediate|conversational|working/, 3], [/a2|elementary|school|schul/, 2], [/a1|basic|beginner|grund/, 1]];
  const rank = l => (LV.find(([re]) => re.test(l.toLowerCase())) || [0, 0])[1];
  const lines = t => S(t).split('\n').map(x => x.replace(/^\s*(?:[-•]|\*(?!\*))\s*/, '').trim()).filter(Boolean);
  // Skills can be a plain list or lines with a label, such as "MS Office: Excel, Word"
  const LABEL = /^\s*[-•*]?\s*([^,:\n|]{2,45}):\s+(?=\S)/, grouped = t => S(t).split('\n').some(l => LABEL.test(l));
  const tags = t => S(t).split('\n').map(l => l.replace(LABEL, '')).join('\n').split(grouped(t) ? /[,;](?![^(]*\))|\n|\s\|\s/ : /[,\n]/).map(x => x.trim()).filter(Boolean);
  const heading = (s, lang) => s.title.trim() || KINDS[s.kind][lang];
  // Rewrites dates such as "03/2022", "March 2022" or "2022-03" in one style. Anything it can't read stays as typed.
  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MON_DE = { mär: 2, mrz: 2, mai: 4, okt: 9, dez: 11 };
  function date(s, style, lang) {
    s = s.trim(); if (style === 'typed' || !s) return s;
    const a = s.match(/^(\p{L}+)\.?\s+((?:19|20)\d\d)$/u), b = s.match(/^(\d{1,2})[./-]((?:19|20)\d\d)$/), c = s.match(/^((?:19|20)\d\d)-(\d{1,2})$/), k = a && a[1].toLowerCase().slice(0, 3);
    const m = a ? (MONTHS.indexOf(k) >= 0 ? MONTHS.indexOf(k) : MON_DE[k] ?? -1) : b ? b[1] - 1 : c ? c[2] - 1 : -1, y = a ? a[2] : b ? b[2] : c ? c[1] : '';
    if (m < 0 || m > 11) return s;
    return style === 'number' ? String(m + 1).padStart(2, '0') + '/' + y : new Date(+y, m, 15).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { month: style, year: 'numeric' }).replace('Sept', 'Sep');
  }
  const dates = (i, style = 'typed', lang = 'en') => [i.from, i.to].map(x => date(x, style, lang)).filter(Boolean).join(' – ');
  // The newest job without an end date is the current one
  const span = (s, i, style = 'typed', lang = 'en') => dates(s.kind === 'work' && i.from.trim() && !i.to.trim() && s.items.find(full) === i ? { ...i, to: lang === 'de' ? 'heute' : 'Present' } : i, style, lang);
  const where = i => [i.org, i.place].map(x => x.trim()).filter(Boolean).join(', ');
  const full = i => i.role.trim() || i.org.trim() || i.text.trim() || dates(i);
  // A link shows its short address, or the word chosen for it: "LinkedIn", with the address behind
  const web = u => /^https?:\/\//i.test(u.trim()) ? u.trim() : 'https://' + u.trim(), shown = u => u.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  const SITES = [['LinkedIn', /(?:^|\.)linkedin\.com$|^lnkd\.in$/], ['GitHub', /(?:^|\.)github\.com$|\.github\.io$/], ['GitLab', /(?:^|\.)gitlab\.com$/], ['Xing', /(?:^|\.)xing\.(?:com|to)$/], ['Behance', /(?:^|\.)behance\.net$/], ['Dribbble', /(?:^|\.)dribbble\.com$/], ['Stack Overflow', /(?:^|\.)stackoverflow\.com$/], ['Medium', /(?:^|\.)medium\.com$/], ['Kaggle', /(?:^|\.)kaggle\.com$/], ['ORCID', /(?:^|\.)orcid\.org$/], ['Google Scholar', /^scholar\.google\./], ['ResearchGate', /(?:^|\.)researchgate\.net$/], ['YouTube', /(?:^|\.)youtube\.com$|^youtu\.be$/], ['Instagram', /(?:^|\.)instagram\.com$/], ['Facebook', /(?:^|\.)facebook\.com$/], ['Vimeo', /(?:^|\.)vimeo\.com$/]];
  const site = u => { const h = shown(u || '').split(/[/?#:]/)[0].toLowerCase(); return SITES.find(s => s[1].test(h))?.[0] || ''; };
  const links = p => [1, 2].filter(n => (p['link' + n] || '').trim()).map(n => ({ url: web(p['link' + n]), name: (p['name' + n] || '').trim(), text: (p['name' + n] || '').trim() || shown(p['link' + n]) }));
  const link = l => `<a href="${esc(l.url)}"${l.name ? ' class="nm"' : ''}>${esc(l.text)}</a>`;
  const contact = (p, T = {}, ic = false) => T.plain && !ic ? [[esc(p.city), esc(p.phone)], [p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`, ...links(p).map(link)]].map(l => l.filter(Boolean).join('\u00a0 | \u00a0')).filter(Boolean).map(x => `<span>${x}</span>`).join('')
    : [['mail', p.email && `<a href="mailto:${esc(p.email)}">${esc(p.email).replace('@', '<wbr>@')}</a>`], ['phone', esc(p.phone)], ['pin', esc(p.city)], ...links(p).map(l => ['web', link(l)])].filter(x => x[1]).map(([k, x]) => ic ? `<span class="wi">${icon(k)}<span>${x}</span></span>` : `<span>${x}</span>`).join('');

  // The points of an entry as they are shown. With "bold starts" on, a label typed before a colon is bold, and a point without one gets a fitting label.
  const TYPED = /^\s*(?:\*\*)?(?!https?:)([\p{L}\d][^:*.|[\]]{1,42}):(?:\*\*)?\s+(?=\S)/u;
  function points(d, s, i, on = look(d).lead) {
    const l = lines(i.text); if (!on || !['work', 'projects', 'volunteer'].includes(s.kind)) return l;
    const used = new Set(l.map(x => x.match(TYPED)?.[1].toLowerCase()).filter(Boolean)), auto = typeof Lead !== 'undefined' && (l.length > 1 || s.kind === 'work');
    return l.map(x => { const m = x.match(TYPED); if (m) return `**${m[1].trim()}:** ${x.slice(m[0].length)}`; if (!auto || /^\s*\*\*/.test(x) || l.length === 1 && x.length > 220) return x; const h = Lead.of(bare(x), used); if (!h) return x; used.add(h.toLowerCase()); return `**${h}:** ${x}`; });
  }
  const find = (q, l = TEMPLATES) => {
    const flat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), words = flat(q).split(/[^a-z\d]+/).filter(w => w && !/^(?:the|a|an|with|for|and|in|of|template|templates|design|style|cv|resume|like|my)$/.test(w)); if (!words.length) return l;
    const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const x = a.slice(i), y = b.slice(i); return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2); };
    const hue = c => { const [r, g, b] = rgb(c), M = Math.max(r, g, b), m = Math.min(r, g, b), s = M - m, h = !s ? 0 : ((M === r ? (g - b) / s : M === g ? 2 + (b - r) / s : 4 + (r - g) / s) * 60 + 360) % 360; return M < 48 || s < 22 ? (M < 90 ? 'black dark' : 'grey gray') : h < 15 || h >= 345 ? 'red' : h < 45 ? (M < 150 ? 'brown' : 'orange') : h < 70 ? 'yellow gold' : h < 165 ? 'green' : h < 195 ? 'teal turquoise green' : h < 250 ? 'blue' + (M < 90 ? ' navy' : '') : h < 295 ? 'purple violet' : 'pink purple'; };
    const say = { s: 'simple clean plain minimal minimalist basic', m: 'modern fresh', c: 'creative colourful colorful bold playful', f: 'formal classic professional serious traditional elegant' };
    const info = t => flat([t.note, t.font, t.k?.font2 || '', hue(t.color), say[t.g] || '', t.side ? 'two 2 columns column sidebar side' : 'one 1 single column ats safe', t.ph ? 'photo picture image' : '', sameInWord(t) ? 'word docx' : '', t.id === 'compact' || t.id === 'rhine' || t.k?.tight ? 'compact dense fits a lot small tight' : '', t.id === 'rhine' ? 'bold points bullet bullets label labels lead' : ''].join(' ')).split(/[^a-z\d]+/);
    const rate = t => { const n = flat(t.name).split(/[^a-z\d]+/), all = info(t); let sum = 0; for (const w of words) { const s = n.some(x => x === w) ? 9 : n.some(x => x.startsWith(w)) ? 7 : w.length > 2 && n.some(x => x.includes(w)) ? 5 : all.some(x => x === w) ? 3 : w.length > 2 && all.some(x => x.startsWith(w) || w.length > 4 && w.startsWith(x) && x.length > 3) ? 2 : n.some(x => near(w, x)) ? 2.5 : all.some(x => near(w, x)) ? 1 : 0; if (!s) return 0; sum += s; } return sum; };
    const r = l.map((t, i) => ({ t, i, n: rate(t) })).filter(x => x.n).sort((a, b) => b.n - a.n || a.i - b.i), top = r[0]?.n || 0; return (top >= 5 * words.length ? r.filter(x => x.n >= 5 * words.length) : top < 3 * words.length ? r.filter(x => x.n === top) : r).map(x => x.t);
  };

  // A section becomes small blocks, so long jobs can run over a page break.
  function blocks(s, lang, narrow, k, style, L) {
    const out = [], form = KINDS[s.kind].form, T = L.T, chips = L.skills === 'chips' || L.skills === 'grid';
    const list = (t, comma) => `<ul class="tg">${t.map((x, n) => `<li>${esc(x)}${!comma || n === t.length - 1 ? '' : ','}</li>`).join('')}</ul>`;
    if (form === 'entries') for (const i of s.items.filter(full)) {
      const q = `${k}.items.${s.items.indexOf(i)}`, l = L.lead ? points(null, s, i, true) : lines(i.text), li = l.map((x, n) => at(q + '.text', l.length > 1 ? `<ul><li>${rich(x)}</li></ul>` : `<p>${rich(x)}</p>`, n));
      const swap = L.first === 'org' && i.org.trim() && i.role.trim(), a = swap ? i.org : i.role || i.org, o = swap ? [i.role, i.place] : i.role ? [i.org, i.place] : [i.place], under = o.map(x => x.trim()).filter(Boolean).join(T.plain ? ' | ' : ', ');
      out.push(['', `<div class="eh" data-f="${q}.role"><span class="r">${esc(a)}</span>${dates(i) ? `<span class="d">${esc(span(s, i, style, lang))}</span>` : ''}${under ? `<span class="o">${esc(under)}</span>` : ''}</div>${li[0] || ''}`]);
      li.slice(1).forEach(x => out.push(['c', x]));
    }
    else if (form === 'tags' && grouped(s.text)) lines(s.text).forEach((x, n) => {
      const g = x.match(/^([^,:|]{2,45}):\s+(.*)$/);
      out.push([n ? 'c' : '', at(k + '.text', chips && g ? `<div class="kl lb">${esc(g[1])}</div>${list(tags(g[2]))}` : `<p>${esc(x).replace(/^([^,:|]{2,45}):\s+/, '<span class="kl">$1:</span> ')}</p>`, n)]);
    });
    else if (form === 'tags') { const t = tags(s.text); for (let n = 0, step = narrow ? 8 : 400; n < t.length; n += step) out.push([n ? 'c' : '', at(k + '.text', list(t.slice(n, n + step), !narrow && !chips))]); }
    else if (form === 'levels' && T.plain && L.levels === 'words') { const t = s.items.filter(i => i.name.trim()); if (t.length) out.push(['', `<p>${t.map(i => esc(i.name + (i.level ? ' – ' + i.level : ''))).join(' | ')}</p>`]); }
    else if (form === 'levels') { const t = s.items.filter(i => i.name.trim()), mark = l => { const n = rank(l); return L.levels === 'dots' && n ? `<span class="dt" aria-hidden="true">${[1, 2, 3, 4, 5].map(x => `<b class="${x <= n ? 'on' : ''}"></b>`).join('')}</span>` : L.levels === 'bars' && n ? `<span class="br" aria-hidden="true"><b style="width:${n * 20}%"></b></span>` : ''; }; if (t.length) out.push(['', `<ul class="lv">${t.map(i => `<li data-f="${k}.items.${s.items.indexOf(i)}.name"><span>${esc(i.name)}</span> <i>${esc(i.level)}</i>${mark(i.level)}</li>`).join('')}</ul>`]); }
    else lines(s.text).forEach((x, n) => out.push([n ? 'c' : '', at(k + '.text', `<p>${rich(x)}</p>`, n)]));
    if (out.length) out[0] = ['s', `<h2 data-f="${k}.title">${L.icons === 'all' ? icon(s.kind) : ''}${esc(heading(s, lang))}</h2>${out[0][1]}`];
    return out;
  }

  // Decoration is always a real element, so page, print and PDF show the same shapes. "all" repeats on every page.
  const wavy = (a, b, n = 28) => `polygon(0% 0%,100% 0%,${Array.from({ length: n + 1 }, (_, i) => `${100 - 100 * i / n}% ${(a + b * Math.sin(i / n * Math.PI * 2)).toFixed(2)}%`).join(',')})`;
  const DECO = {
    top: ['all', '<i style="left:0;top:0;right:0;height:4mm"></i>'], topfine: ['all', '<i style="left:0;top:0;right:0;height:1.600mm"></i>'], bottom: ['all', '<i style="left:0;bottom:0;right:0;height:4mm"></i>'], left: ['all', '<i style="left:0;top:0;bottom:0;width:6mm"></i>'], right: ['all', '<i style="right:0;top:0;bottom:0;width:6mm"></i>'],
    leftduo: ['all', '<i style="left:0;top:0;bottom:0;width:4mm"></i><i class="m" style="left:4mm;top:0;bottom:0;width:2mm"></i>'], frame: ['all', '<i class="f" style="inset:7mm"></i>'], brackets: ['all', '<i style="left:8mm;top:8mm;width:22mm;height:.900mm"></i><i style="left:8mm;top:8mm;width:.900mm;height:22mm"></i><i style="right:8mm;bottom:8mm;width:22mm;height:.900mm"></i><i style="right:8mm;bottom:8mm;width:.900mm;height:22mm"></i>'],
    corner: ['one', '<i style="right:0;top:0;width:46mm;height:46mm;clip-path:polygon(0% 0%,100% 0%,100% 100%)"></i>'], corners: ['one', '<i style="right:0;top:0;width:40mm;height:40mm;clip-path:polygon(0% 0%,100% 0%,100% 100%)"></i><i class="m" style="left:0;bottom:0;width:30mm;height:30mm;clip-path:polygon(0% 0%,100% 100%,0% 100%)"></i>'],
    sun: ['one', '<i style="right:-24mm;top:-24mm;width:62mm;height:62mm;border-radius:50%"></i>'], moons: ['one', '<i class="t" style="right:-30mm;top:-34mm;width:86mm;height:86mm;border-radius:50%"></i><i style="right:-16mm;top:-20mm;width:46mm;height:46mm;border-radius:50%"></i>'], bubbles: ['one', '<i style="right:12mm;top:11mm;width:20mm;height:20mm;border-radius:50%"></i><i class="m" style="right:27mm;top:24mm;width:11mm;height:11mm;border-radius:50%"></i><i class="t" style="right:6mm;top:30mm;width:14mm;height:14mm;border-radius:50%"></i>'],
    slope: ['one', '<i style="left:0;top:0;right:0;height:60mm;clip-path:polygon(0% 0%,100% 0%,100% 72%,0% 100%)"></i>'], slopes: ['one', '<i class="m" style="left:0;top:0;right:0;height:64mm;clip-path:polygon(0% 0%,100% 0%,100% 100%,0% 74%)"></i><i style="left:0;top:0;right:0;height:60mm;clip-path:polygon(0% 0%,100% 0%,100% 72%,0% 96%)"></i>'], arrow: ['one', '<i style="left:0;top:0;right:0;height:62mm;clip-path:polygon(0% 0%,100% 0%,100% 80%,50% 100%,0% 80%)"></i>'],
    wave: ['one', `<i style="left:0;top:0;right:0;height:60mm;clip-path:${wavy(86, 12)}"></i>`], waves: ['one', `<i class="m" style="left:0;top:0;right:0;height:64mm;clip-path:${wavy(86, -12)}"></i><i style="left:0;top:0;right:0;height:60mm;clip-path:${wavy(84, 12)}"></i>`], tintwave: ['one', `<i class="t" style="left:0;top:0;right:0;height:62mm;clip-path:${wavy(86, 11)}"></i>`],
    steps: ['one', [[0, 0, ''], [1, 0, 'm'], [2, 0, 't'], [0, 1, 'm'], [1, 1, 't'], [0, 2, 't']].map(([x, y, c]) => `<i class="${c}" style="right:${x * 11}mm;top:${y * 11}mm;width:11mm;height:11mm"></i>`).join('')], tiles: ['one', Array.from({ length: 10 }, (_, i) => `<i class="${['', 'm', 't'][(i * 7 + 1) % 3]}" style="left:${i * 21.6}mm;top:0;width:21.700mm;height:7mm"></i>`).join('')], stripes: ['one', '<i style="right:8mm;top:0;width:5mm;height:34mm"></i><i class="m" style="right:15mm;top:0;width:5mm;height:26mm"></i><i class="t" style="right:22mm;top:0;width:5mm;height:18mm"></i>'],
    half: ['one', '<i class="t" style="left:0;top:0;right:0;height:52mm"></i>'], block: ['one', '<i style="left:0;top:0;right:0;height:34mm"></i>'], notch: ['one', '<i style="left:0;top:0;width:44mm;height:9mm;border-radius:0 0 4mm 0"></i>'], flag: ['one', '<i style="right:16mm;top:0;width:16mm;height:36mm;clip-path:polygon(0% 0%,100% 0%,100% 100%,50% 80%,0% 100%)"></i>']
  };

  // Returns an array of finished .sheet elements. What you see is exactly what prints.
  // ghost: parts that only show how it will look and don't belong to the person yet
  function pages(d, view = 'resume', ghost = null) {
    const L = look(d), { T, k } = L, W = WORDS[d.lang], p = d.p, gh = f => ghost?.has(f) ? ' gh' : '', ic = L.icons !== 'none', head2 = (f, kind, t) => `<h2${f}>${L.icons === 'all' ? icon(kind) : ''}${t}</h2>`;
    const photo = d.showPhoto && p.photo ? `<img class="ph" alt="" src="${esc(p.photo)}">` : '', nm = p.name || 'Your name', cut = nm.trim().lastIndexOf(' ');
    const name = `<h1 class="${gh('name')}" data-f="p.name">${k.duo && cut > 0 ? `${esc(nm.slice(0, cut))} <b>${esc(nm.trim().slice(cut + 1))}</b>` : esc(nm)}</h1>${p.role ? `<p class="ro${gh('role')}" data-f="p.role">${esc(p.role)}</p>` : ''}`;
    const ct = contact(p, T, ic);
    let main = [], side = [];
    if (L.side && !L.top) {
      (k.inSide ? side : main).push(['nm', (k.inSide ? photo : '') + name]);
      if (photo && !k.inSide) side.push(['', photo]);
      if (ct) side.push(['s' + gh('contact'), `${head2('', 'mail', W.contact)}<div class="ct" data-f="p.email">${ct}</div>`]);
    }
    if (view === 'letter') {
      const L = d.letter;
      if (L.to.trim()) main.push(['s', at('letter.to', L.to.trim().split('\n').map(x => `<p>${esc(x)}</p>`).join(''))]);
      if (L.date.trim()) main.push(['', at('letter.date', `<p>${esc(L.date)}</p>`)]);
      if (L.subject.trim()) main.push(['s', at('letter.subject', `<p class="sj">${esc(L.subject)}</p>`)]);
      L.body.split('\n').filter(x => x.trim()).forEach((x, n) => main.push(['', at('letter.body', `<p>${rich(x)}</p>`, n)]));
      if (L.close.trim()) main.push(['s', at('letter.close', `<p>${esc(L.close)}</p><p>${esc(p.name)}</p>`)]);
    } else {
      if (d.summary.trim()) lines(d.summary).forEach((x, n) => main.push(n ? ['c' + gh('summary'), at('summary', `<p>${rich(x)}</p>`, n)] : ['s' + gh('summary'), at('summary', `${head2('', 'summary', W.summary)}<p>${rich(x)}</p>`, 0)]));
      let pair = [];                                                       // "mix": short sections share a row, two by two
      const flush = () => { for (let i = 0; i < pair.length; i += 2) main.push(['s mx', pair.slice(i, i + 2).map(b => `<div>${b.map(([c, h]) => `<div class="b ${c}">${h}</div>`).join('')}</div>`).join('')]); pair = []; };
      d.sections.forEach((s, n) => {
        if (s.hidden) return; const narrow = L.side && isShort(s), b = blocks(s, d.lang, narrow, 'sections.' + n, d.dates, L).map(([c, h]) => [c + gh(s.id), h]); if (!b.length) return;
        if (L.mix && isShort(s)) return pair.push(b); flush(); (narrow ? side : main).push(...b);
      });
      flush();
    }
    const stage = document.createElement('div');
    stage.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden';
    document.body.append(stage);
    const sheets = [], dark = L.side && (['lantern', 'harbour', 'beacon'].includes(T.id) || k.sd === 'solid');
    const cls = ['sheet', 't-' + d.tpl, 'h-' + L.heads, L.caps && 'h-caps', L.side && L.top && 'tp', L.moved && 'o-' + L.pos, L.flat && 'o-one', L.side && 'has2 at-' + L.pos, dark && 'dk', 'v-' + view, T.k && 'x hd-' + (k.hd || 'left'), k.sd && L.side && 'sd-' + k.sd, k.ink && 'ink', k.tight && 'tight', L.align && 'a-' + L.align, ic && 'ic-on', view === 'resume' && L.when && 'w-' + L.when, 's-' + L.skills, 'l-' + L.levels, L.shape && 'p-' + L.shape, L.foot !== 'none' && 'ft', k.duo && 'duo', k.on && 'onhead'].filter(Boolean).join(' ');
    const f2 = d.font2 || k.font2 || d.font;
    const sheet = n => {
      while (sheets.length <= n) {
        const e = document.createElement('div'), first = !sheets.length;
        e.className = cls + (first ? '' : ' nx');
        e.style.cssText = `--c:${d.color};--on:${onColor(d.color)};--ct:${inkColor(d.color)};--fs:${d.size * (k.size || 1)};--lh:${d.lh * (k.lh || 1)};--m:${d.margin * (k.m || 1)};--g:${d.gap * (k.gap || 1)};--ns:${d.ns * (k.ns || 1)};--hs:${d.hs * (k.hs || 1)};--ps:${d.ps * (k.ps || 1)};--sw:${d.sw * (k.sw || 1)};--ff:"${d.font}";--f2:"${f2}";--w:${PAPER[d.paper][0]};--h:${PAPER[d.paper][1]}`;
        const deco = (k.deco || []).map(x => DECO[x]).filter(x => first || x[0] === 'all').map(x => x[1]).join('');
        e.innerHTML = `${deco && `<div class="deco" aria-hidden="true">${deco}</div>`}${first && (!L.side || L.top) ? `<header><div>${name}<div class="ct${gh('contact')}" data-f="p.email">${ct}</div></div>${photo}</header>` : ''}<div class="cols"><div class="col main"></div>${L.side ? '<div class="col side"></div>' : ''}</div>`;
        stage.append(e); sheets.push(e);
        // a name in a coloured shape: the shape grows with the text, so nothing slips over its edge
        if (first && k.on && (!L.side || L.top)) { const mm = 96 / 25.4, H = e.querySelector('header'), low = Math.max(...[...H.querySelectorAll('h1,.ro,.ct,.ph')].map(x => x.getBoundingClientRect().bottom)) - e.getBoundingClientRect().top, h = Math.max(60 * mm, (low + 4 * mm) / .72); e.querySelectorAll('.deco i').forEach(i => { i.style.height = h * (i.classList.contains('m') ? 1.07 : 1) / mm + 'mm'; }); H.style.minHeight = h * .77 / mm + 'mm'; H.nextElementSibling.style.marginTop = h * .3 / mm - 4 + 'mm'; }
      }
      return sheets[n];
    };
    const flow = (list, cls) => {
      let n = 0;
      for (const [c, html] of list) {
        const b = document.createElement('div'); b.className = 'b ' + c; b.innerHTML = html;
        let col = sheet(n).querySelector('.' + cls); col.append(b);
        const limit = () => col.getBoundingClientRect().bottom - parseFloat(getComputedStyle(col).paddingBottom) + 1;
        if (b.getBoundingClientRect().bottom > limit() && col.children.length > 1) { col = sheet(++n).querySelector('.' + cls); col.append(b); }
      }
    };
    sheet(0); flow(main, 'main'); if (L.side) flow(side, 'side');
    if (L.foot !== 'none') sheets.forEach((e, i) => { const f = document.createElement('div'); f.className = 'pn'; f.innerHTML = `${L.foot === 'name' && p.name ? `<span>${esc(p.name)}</span>` : ''}<span>${i + 1} / ${sheets.length}</span>`; e.querySelector('.main').append(f); });
    stage.remove();
    return sheets;
  }
  // Empty parts borrowed from the example, so a design can be judged before anything is typed.
  // Returns the filled copy and the names of the borrowed parts.
  function filledUp(d, photo = '') {
    const x = sample(), o = { ...d, p: { ...d.p } }, g = new Set(), P = d.p;
    if (!P.name.trim()) { o.p.name = x.p.name; g.add('name'); } if (!P.role.trim()) { o.p.role = x.p.role; g.add('role'); }
    if (![P.email, P.phone, P.city, P.link1].some(v => v.trim())) { Object.assign(o.p, { email: x.p.email, phone: x.p.phone, city: x.p.city, link1: x.p.link1 }); g.add('contact'); }
    if (!P.photo && photo) o.p.photo = photo;
    if (!d.summary.trim()) { o.summary = x.summary; g.add('summary'); }
    o.sections = d.sections.map(s => { const e = x.sections.find(y => y.kind === s.kind); if (!e || s.hidden || s.text.trim() || s.items.some(i => full(i) || i.name.trim())) return s; g.add(s.id); return { ...s, items: e.items, text: e.text }; });
    return [o, g];
  }

  // Plain text version, also used for the checks and the keyword match.
  function text(d) {
    const W = WORDS[d.lang], p = d.p, o = [p.name, p.role, [p.email, p.phone, p.city, ...links(p).map(l => l.name ? `${l.name}: ${shown(l.url)}` : l.text)].filter(Boolean).join(' | ')];
    if (d.summary.trim()) o.push('', W.summary.toUpperCase(), d.summary.trim());
    for (const s of d.sections) {
      if (s.hidden) continue;
      const f = KINDS[s.kind].form, r = [];
      if (f === 'entries') s.items.filter(full).forEach(i => r.push([i.role, where(i), span(s, i, d.dates, d.lang)].filter(Boolean).join(' | '), ...points(d, s, i).map(x => '- ' + x), ''));
      else if (f === 'tags' && grouped(s.text)) r.push(...lines(s.text));
      else if (f === 'tags') r.push(tags(s.text).join(', '));
      else if (f === 'levels') r.push(s.items.filter(i => i.name.trim()).map(i => i.name + (i.level ? ` (${i.level})` : '')).join(', '));
      else r.push(...lines(s.text));
      if (r.join('').trim()) o.push('', heading(s, d.lang).toUpperCase(), ...r);
    }
    return bare(o.join('\n')).replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  // The text in the order it sits in the finished PDF, which is roughly what screening software receives.
  const readOrder = d => pages(d).map(s => [...s.querySelectorAll('h1,.ro,.ct>span,h2,.r,.d,.o,li,.b p,.kl.lb,.pn')].map(e => (e.tagName === 'H2' ? '\n' : e.matches('li') && !e.closest('.tg,.lv') ? '- ' : '') + e.textContent.trim().replace(/\s+/g, ' ')).join('\n')).join('\n\n').trim();
  const letterText = d => bare([d.p.name, '', d.letter.to, '', d.letter.date, '', d.letter.subject, '', d.letter.body, '', d.letter.close, d.p.name].join('\n')).replace(/\n{3,}/g, '\n\n').trim() + '\n';

  // Loads the web fonts a resume uses before measuring, otherwise page breaks land in the wrong place.
  const wants = d => [...new Set([d.font, d.font2 || TEMPLATES.find(t => t.id === d.tpl)?.k?.font2, 'Figtree'].filter(Boolean))].flatMap(f => [400, 700].map(w => `${w} 16px "${f}"`));
  const letters = d => [...new Set(JSON.stringify([d.p.name, d.p.role, d.p.city, d.p.name1, d.p.name2, d.summary, d.sections, d.letter]))].join('');
  // Vietnamese, Cyrillic, Greek and signs such as → or ≥ come from a second style sheet, added when a text needs it
  const HERE = document.currentScript?.src, MORE = /[‰µĈĉĔĕĜĝĤĥĦħĨĩĬĭĴĵŊŋŎŏŜŝŢţŦŧŨũŴŵŶŷĊċĠġ\u01a0\u01a1\u01af\u01b0\u0300-\u1fff\u2032\u2033\u2070-\u20ab\u20ad-\u2121\u2123-\u27ff]/; let extra = null;
  const extras = d => { if (extra || !HERE || !MORE.test(letters(d))) return extra; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('../css/fonts-more.css?v=33', HERE); return extra = new Promise(ok => { l.onload = ok; l.onerror = () => { extra = null; l.remove(); ok(); }; document.head.append(l); }); };
  const has = d => { const t = letters(d); if (!extra && MORE.test(t)) return false; return wants(d).every(f => document.fonts.check(f, t)); };
  const ready = async d => { d ||= blank(); await extras(d); await Promise.all(wants(d).map(f => document.fonts.load(f, letters(d)))).catch(() => {}); };
  return { points, find, links, site, siteNames: SITES.map(s => s[0]), esc, uid, TEMPLATES, FILTERS, sameInWord, FONTS, WORD, COLORS, PICK, DIAL, PAPER, KINDS, ICONS, item, section, blank, sample, filledUp, clean, lines, tags, grouped, heading, dates, span, where, full, rich, bare, look, inSide, isShort, rank, onColor, inkColor, readOrder, pages, text, letterText, ready, has };
})();
