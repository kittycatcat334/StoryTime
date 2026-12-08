import type { StoryGenre } from '../types';

export interface StarterStorySeed {
  id: string;
  title: string;
  deck: string;
  genre: StoryGenre;
  authorName: string;
  authorNote: string;
  contentWarning: string;
  coverImage: string;
  featured: boolean;
  body: string;
}

export const STARTER_STORIES: StarterStorySeed[] = [
  {
    id: 'the-keeper-of-false-bearings',
    title: 'The Keeper of False Bearings',
    deck: 'Every autumn, the headland light blinked a second slower than the charts claimed, and only one cartographer noticed why.',
    genre: 'Literary',
    authorName: 'Clara Vance',
    authorNote: 'Written after spending a wet November week in a borrowed fisherman’s cottage north of Berwick.',
    contentWarning: '',
    coverImage: '/src/assets/images/lead_story_lighthouse_1796762158029.jpg',
    featured: true,
    body: `By the time the harbour master finally sent someone up the headland path to inspect the lamp, the fog had already settled into the granite cracks like cold tallow. Arthur carried his brass pocket chronometer in his wool coat and kept one hand on his satchel of Admiralty charts, though he knew the peninsula well enough to walk it blindfolded.

Upstairs in the lantern room, the old keeper—Elias Ward, sixty-eight years old and three winters past retirement—was wiping soot from the Fresnel prism with a square of chamois leather. Neither man spoke until the clockwork weight dropped another inch inside its iron tube.

"Fourteen seconds," Arthur said, clicking the chronometer shut. "The chart says twelve. Twice a minute, you are giving every vessel east of the shoal a different coastline than the one printed on paper."

Elias held the chamois to the oil flame to inspect it, then folded it carefully into his apron pocket. "Paper doesn't move when the sandbar shifts," he replied. "The winter gales pushed the outer spit forty yards south in January. A skipper trusting twelve seconds and clean ink will put his keel right into the shingle before he hears the bell."

Arthur opened his satchel and spread the linen-backed survey across the narrow oak desk. The ink was immaculate—copperplate soundings, crisp contour lines, every depth sounded in calm July water. Looking at it beside the salt-stained glass of the lantern room, the map felt less like an instrument than a polite fiction.

"Did you send notice to the Trinity House clerk?" Arthur asked.

"Twice," Elias said, turning the brass regulating screw a fraction of a turn toward slow. "The first letter came back marked 'Awaiting Triennial Survey.' The second never came back at all. Meanwhile the colliers come down from Sunderland in the dark, and they watch the flash, not the calendar."

Outside, the tide turned with a hollow thud against the lower cliff. Far down in the grey water, a coastal steamer showed two faint masthead lights, holding well clear of the invisible shoal as the great lens swept overhead—once, twice, fourteen quiet seconds apart.

Arthur picked up his pencil, hesitated over the clean margin of the Admiralty sheet, and then drew a small, steady note beside the headland beacon: Observed interval, 14s. Keepers' correction for southern spit.

"I'll sign the field revision tonight," Arthur said, rolling the linen tightly before the damp could take it. "Until the new plates are engraved, leave the screw where it sits."`,
  },
  {
    id: 'platform-four-bookshop',
    title: 'The Bookshop on Platform Four',
    deck: 'A missed midnight connection leaves a reluctant traveler inside the only lighted room left in the station.',
    genre: 'Slice of Life',
    authorName: 'Julian Mercer',
    authorNote: 'Inspired by the vanished railway kiosks that used to stay open until the last mail train cleared the viaduct.',
    contentWarning: '',
    coverImage: '/src/assets/images/story_rain_library_1796762158535.jpg',
    featured: false,
    body: `The 23:18 to Bristol left without me because I stopped to tie a wet shoelace under the iron awning, and by the time I reached the barrier, only the red tail-lamp remained, dissolving into the rain like an ember dropped in water.

The concourse emptied in five minutes. Shutters rattled down over the tea kiosk and the newsstand, leaving only the narrow oak-framed corner shop between Platform Four and the goods siding, where two shaded brass lamps burned behind glass streaked with drizzle.

Inside, it smelled of damp wool, cedar shelving, and old glue. A woman in a belted cardigan was sorting paperbacks into a wooden crate marked HALF PRICE BEFORE DAWN.

"Missed the Bristol?" she asked without looking up.

"By forty seconds," I said, shaking my umbrella into the brass stand by the door. "Is there anything else tonight?"

"Milk train at half past four, if you don't mind riding with churns and newspapers. Until then, you're welcome to the stove, provided you don't rearrange the history shelf."

There were no bestsellers in the window—only railway timetables from the sixties, battered Penguins with orange spines, and a shelf of small-press poetry whose covers had faded from cobalt to slate. I picked up a clothbound volume of sea essays and discovered a dried fern pressed neatly between pages eighty-two and eighty-three, along with a pencil note in the margin: Read on the night crossing, Dover–Calais, 1974.

"People leave things in them," the bookseller said, pouring black coffee from a dented thermos into two mismatched china cups. She set one beside the till. "Train tickets, grocery lists, photographs of dogs nobody remembers the names of. Half my customers buy a book just to find out who held it before them."

For two hours the rain drummed on the slate canopy while we spoke scarcely thirty words between us. Around two o'clock a goods engine rolled past the glass, its firebox throwing a brief orange flare across the wet flagstones and the rows of spines.

When the milk train finally hissed into Platform Two, I bought the book of sea essays—and left my unused Bristol ticket tucked gently inside page eighty-four for the next stranded passenger.`,
  },
  {
    id: 'calibration-of-small-losses',
    title: 'The Calibration of Small Losses',
    deck: 'A watchmaker accepts a broken pocket watch whose mainspring refuses to run forward.',
    genre: 'Speculative',
    authorName: 'Nadia Okafor',
    authorNote: 'Part of a linked cycle of stories set along Market Lane.',
    contentWarning: '',
    coverImage: '/src/assets/images/story_clockmaker_atelier_1796762160046.jpg',
    featured: false,
    body: `The watch arrived in a tin lozenge box lined with green baize, accompanied by a calling card that gave only an address on Bell Street and the sentence: Keeps yesterday accurately; cannot manage tomorrow.

Henrik assumed it was a joke from his apprentice until he lifted the silver hunting case under his loupe. The balance wheel was spotless. Not a speck of verdigris touched the brass train, yet when he wound the crown three turns, the second hand ticked backward—steady, crisp, and indifferent to the escapement geometry he had studied for forty years.

He spent the morning stripping it down to the mainplate. Every jewel sat true in its chaton. Every pinion tooth carried the exact polish of a Geneva bench. Yet whenever he reassembled the gear train, the pallet fork reversed its swing as soon as the afternoon sun cleared the chimney across the street.

At four o'clock he opened his leather ledger—the thick ruled book where he recorded every mainspring tension and balance amplitude—and drew a diagram of the watch as he had found it. Halfway across the page, he noticed the ink from his fountain pen drying lighter than usual, as though the afternoon light were pulling the moisture straight back up the nib.

He stopped trying to force the watch forward. Instead, he adjusted the hairspring stud by a hair's breadth to match the backward beat and timed it against his wall regulator for an entire hour.

It did not lose a tenth of a second.

When the owner—an elderly violinist in a grey herringbone coat—returned the following Tuesday, Henrik placed the silver case gently on the leather pad.

"I couldn't make it keep Tuesday," Henrik admitted, folding his hands. "Only Monday, in reverse."

The violinist smiled, slipped the chain through his waistcoat buttonhole, and listened to the crisp retrograde tick against his palm. "Thank goodness," he murmured. "I only ever needed it for rehearsals I wished I had played better."`,
  },
  {
    id: 'glasshouse-in-january',
    title: 'Glasshouse in January',
    deck: 'Two estranged sisters meet once a year to winterize the conservatory their grandfather built.',
    genre: 'Flash Fiction',
    authorName: 'Soren Lindqvist',
    authorNote: '',
    contentWarning: '',
    coverImage: '/src/assets/images/story_greenhouse_winter_1796762159985.jpg',
    featured: false,
    body: `They never wrote during the summer, when the town was loud with ferries and bright linen. Their truce belonged strictly to the third Saturday of January, when frost feathered the iron ribs of the old conservatory and someone had to bleed the cast-iron radiator pipes before they split.

Mara arrived first with the brass key and two pairs of canvas gardening gloves. By the time Elin pushed open the swollen timber door, steam was already rising in thin ribbons from the peat beds.

"The maidenhair survived," Elin said, touching a pale frond near the south pane.

"Only because you wrapped the pipe joints in burlap last year," Mara answered, handing her the tin watering can without looking directly at her face.

For an hour they worked at opposite ends of the aisle, scraping moss from terracotta pots and wiping condensation from the low glass where lichen always crept inward from the garden wall. Neither mentioned the house in town, nor the solicitor's letters stacked unopened on Mara's kitchen table.

When the sun dropped behind the birch trees at three, the glasshouse turned blue as river ice. Elin set down her trowel and stood beside the central bench, watching her breath dissolve into the warm fern air.

"Same Saturday next winter?" she asked.

Mara latched the iron vent window, checked the thermometer hanging from its copper nail, and nodded once. "Bring thicker twine," she said. "The jasmine has outgrown the trellis again."`,
  },
];
