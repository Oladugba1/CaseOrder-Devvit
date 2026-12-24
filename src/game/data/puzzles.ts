import type { Puzzle } from '../types';

/**
 * 谜题库。
 *
 * 约定：每道题的 `clues` 按「正确顺序」书写，`correctOrder` 由 definePuzzle 自动派生。
 * 玩家看到的初始顺序由每日种子打乱（见 lib/shuffle.ts），因此数据文件里的书写顺序
 * 不会泄露答案。新增谜题只需在数组末尾追加一条，无需改动任何界面代码。
 */
function definePuzzle(input: Omit<Puzzle, 'correctOrder'>): Puzzle {
  return { ...input, correctOrder: input.clues.map((clue) => clue.id) };
}

export const PUZZLES: Puzzle[] = [
  definePuzzle({
    id: 'vanishing-puddle',
    title: 'The Vanishing Puddle',
    premise: 'A puddle on the pavement is bone dry by noon. Nobody touched it.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'Overnight, the temperature drops below freezing.' },
      { id: 'c2', text: 'The puddle hardens into a thin sheet of ice.' },
      { id: 'c3', text: 'Morning sun clears the rooftops and reaches the pavement.' },
      { id: 'c4', text: 'The ice melts, and the thin film of water evaporates.' },
    ],
    explanation:
      'Freezing comes first, then the sun does the rest. The water never drained away — it left as vapour, which is why the pavement is dry rather than merely damp.',
  }),
  definePuzzle({
    id: 'cold-cup',
    title: 'The Cold Cup',
    premise: 'A glass of iced water sits on a dry counter. Ten minutes later the outside is wet.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'A glass of iced water is set down on the counter.' },
      { id: 'c2', text: 'The air touching the glass is chilled.' },
      { id: 'c3', text: 'Water vapour in that air condenses into droplets.' },
      { id: 'c4', text: 'Beads of water gather and run down the outside.' },
    ],
    explanation:
      'Nothing leaked through the glass. The water on the outside came out of the air, which can hold less vapour the colder it gets.',
  }),
  definePuzzle({
    id: 'lighthouse-dark',
    title: 'The Lighthouse That Went Dark',
    premise: 'A ship reaches harbour on a moonless night, though the lighthouse never shone.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A gale tears the power cable from the lighthouse generator.' },
      { id: 'c2', text: 'The great lamp sputters and goes dark.' },
      { id: 'c3', text: 'A lookout on a passing ship finds no beam on the horizon.' },
      { id: 'c4', text: 'The lookout checks the chart and picks the wider channel.' },
      { id: 'c5', text: 'The ship slips into harbour by dawn without the light.' },
    ],
    explanation:
      'The cable failed first, so the lamp failed, so the lookout had to navigate by chart alone. The ship arrived because of the detour, not despite the darkness.',
  }),
  definePuzzle({
    id: 'letter-long-way',
    title: 'The Letter That Went the Long Way',
    premise: 'A letter posted on Monday reaches a street four doors away the following Monday.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A clerk seals the letter and writes the address by hand.' },
      { id: 'c2', text: 'The letter is loaded onto the wrong coach.' },
      { id: 'c3', text: 'It travels two days in the wrong direction.' },
      { id: 'c4', text: 'A sorter notices the error and sends it back.' },
      { id: 'c5', text: 'The letter reaches the right street a week late.' },
    ],
    explanation:
      'The delay was not in the writing or the final delivery but in the middle: one wrong coach cost two days out and two days back.',
  }),
  definePuzzle({
    id: 'sourdough-starter',
    title: 'The Sourdough Starter',
    premise: 'A jar of flour and water is left on a counter and comes alive.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'Flour and water are mixed and left uncovered.' },
      { id: 'c2', text: 'Wild yeasts settle in and begin to feed on the flour.' },
      { id: 'c3', text: 'The mixture bubbles and lifts overnight.' },
      { id: 'c4', text: 'A spoonful is kept back to start the next loaf.' },
    ],
    explanation:
      'The lift is not added — it arrives. Wild yeast lands in the open jar, eats, and produces the gas that raises the dough.',
  }),
  definePuzzle({
    id: 'bell-rang-itself',
    title: 'The Bell That Rang Itself',
    premise: 'A bell sounds once on a still afternoon. The tower is empty and the rope never moved.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A bell is hung in a tower with a slightly loose clapper.' },
      { id: 'c2', text: 'A warm afternoon expands the iron a little.' },
      { id: 'c3', text: 'The clapper swings free in a rising draught.' },
      { id: 'c4', text: 'The bell sounds once, with nobody in the tower.' },
      { id: 'c5', text: 'The sexton climbs up and finds the rope untouched.' },
    ],
    explanation:
      'Heat loosened the clapper before the draught reached it. The bell rang from the inside, which is why the rope gives nothing away.',
  }),
  definePuzzle({
    id: 'ink-stain',
    title: 'The Ink Stain Confession',
    premise: 'A brown stain in a ledger turns out to be the most reliable date on the page.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A clerk signs the ledger with fresh iron-gall ink.' },
      { id: 'c2', text: 'A drop falls and spreads across the page.' },
      { id: 'c3', text: 'The clerk blots it with a folded sheet.' },
      { id: 'c4', text: 'Over the years the stain turns rusty brown.' },
      { id: 'c5', text: 'A historian dates the page by the colour of the stain.' },
    ],
    explanation:
      'Iron-gall ink darkens and browns as it oxidises, so the stain records its own age. Blotting changed its shape, not its chemistry.',
  }),
  definePuzzle({
    id: 'garden-moved',
    title: 'The Garden That Moved',
    premise: 'Seeds sown in a straight line come up in a curve.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'A gardener sows seeds in a straight row.' },
      { id: 'c2', text: 'Heavy rain washes the topsoil downhill.' },
      { id: 'c3', text: 'The seeds travel with the soil.' },
      { id: 'c4', text: 'The seedlings come up in a curve, not a row.' },
    ],
    explanation:
      'The row was straight when it was sown. The rain moved the soil — and the seeds inside it — before anything had roots to hold on.',
  }),
  definePuzzle({
    id: 'missing-hour',
    title: 'The Missing Hour',
    premise: "A traveller's watch loses eleven minutes in a single day and costs him a train.",
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A traveller sets his pocket watch by the town clock.' },
      { id: 'c2', text: 'The watch is carried in a warm pocket all day.' },
      { id: 'c3', text: 'Its balance spring softens and the watch runs slow.' },
      { id: 'c4', text: 'By evening the watch is eleven minutes behind.' },
      { id: 'c5', text: 'He misses his connection and blames the railway.' },
    ],
    explanation:
      'The watch was right at the start. Warmth softened the spring, the spring slowed the beat, and the error only showed up hours later.',
  }),
  definePuzzle({
    id: 'frozen-barge',
    title: 'The Frozen Barge',
    premise: 'A coal barge is locked in river ice overnight and floats free by morning.',
    difficulty: 'Hard',
    clues: [
      { id: 'c1', text: 'A river carries a barge loaded with coal downstream.' },
      { id: 'c2', text: 'A cold snap freezes the surface overnight.' },
      { id: 'c3', text: 'The barge is held fast in the ice.' },
      { id: 'c4', text: 'The crew waits for the tide to lift the hull.' },
      { id: 'c5', text: "Rising water loosens the ice's grip." },
      { id: 'c6', text: 'The barge floats free at dawn.' },
    ],
    explanation:
      'Waiting was the whole method. The tide lifted the hull before the ice could be broken, so nothing had to be cut or unloaded.',
  }),
  definePuzzle({
    id: 'faded-photograph',
    title: 'The Photograph That Faded',
    premise: 'A photograph left in a window is half pale blue a year later.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'A photograph is pinned in a sunny window.' },
      { id: 'c2', text: 'Sunlight breaks down the dyes in the paper.' },
      { id: 'c3', text: 'The colours drain from the sunlit side first.' },
      { id: 'c4', text: 'A year later the picture is half pale blue.' },
    ],
    explanation:
      'The fade follows the light. The shaded half kept its colour, which is why the damage has a straight edge.',
  }),
  definePuzzle({
    id: 'bread-wouldnt-rise',
    title: "The Bread That Wouldn't Rise",
    premise: 'A baker follows the same recipe twice. The second loaf comes out flat.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'A baker mixes dough with yeast and salt.' },
      { id: 'c2', text: 'The salt is poured straight onto the yeast.' },
      { id: 'c3', text: 'The yeast is killed before it can feed.' },
      { id: 'c4', text: 'The loaf comes out flat and dense.' },
    ],
    explanation:
      'Salt in the right amount seasons the bread; salt poured directly onto yeast stops it working. The recipe was the same — the order was not.',
  }),
  definePuzzle({
    id: 'key-in-lock',
    title: 'The Key in the Lock',
    premise: 'A key snaps in a door and the house is locked out of itself by nightfall.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A key is turned too hard and snaps inside the lock.' },
      { id: 'c2', text: 'The broken half blocks the barrel.' },
      { id: 'c3', text: 'The door can be neither locked nor opened.' },
      { id: 'c4', text: 'A locksmith drills out the barrel.' },
      { id: 'c5', text: 'A new lock is fitted before nightfall.' },
    ],
    explanation:
      'The snapped key caused the blockage, and the blockage caused the locksmith. The new lock is the last link, not the first.',
  }),
  definePuzzle({
    id: 'tide-chart',
    title: 'The Tide Chart',
    premise: 'A fisherman rows out at dawn and comes home twelve hours later than planned.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A fisherman reads the tide chart before dawn.' },
      { id: 'c2', text: 'He rows out on the falling tide.' },
      { id: 'c3', text: 'The boat grounds on a sandbank at low water.' },
      { id: 'c4', text: 'He waits six hours for the water to return.' },
      { id: 'c5', text: 'He rows home on the flood, long after dark.' },
    ],
    explanation:
      'The falling tide carried him out and then stranded him. The same water that freed the boat is what made him late.',
  }),
  definePuzzle({
    id: 'candle-window',
    title: 'The Candle in the Window',
    premise: 'A candle burns down to a lopsided stub in a closed room.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'A candle is lit and set in a draughty window.' },
      { id: 'c2', text: 'The flame leans away from the draught.' },
      { id: 'c3', text: 'Wax runs down one side only.' },
      { id: 'c4', text: 'By morning the candle is a lopsided stub.' },
    ],
    explanation:
      'The lean came before the run. A steady draught pushed the flame to one side, so only that side melted.',
  }),
  definePuzzle({
    id: 'wrong-turn',
    title: 'The Wrong Turn',
    premise: 'A walker follows an old map and arrives at dusk instead of lunchtime.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A walker sets out on a path marked on an old map.' },
      { id: 'c2', text: 'A new fence has cut the path in two.' },
      { id: 'c3', text: 'She follows the fence line instead.' },
      { id: 'c4', text: 'The fence leads to a farm gate, not the village.' },
      { id: 'c5', text: 'She retraces her steps and reaches the road at dusk.' },
    ],
    explanation:
      'The map was not wrong when it was drawn. The fence came later, and following it was the detour that cost the afternoon.',
  }),
  definePuzzle({
    id: 'squeaking-stair',
    title: 'The Squeaking Stair',
    premise: 'A staircase is silent all summer and complains all winter.',
    difficulty: 'Easy',
    clues: [
      { id: 'c1', text: 'A stair tread is nailed down in dry weather.' },
      { id: 'c2', text: 'The air turns damp and the wood swells.' },
      { id: 'c3', text: 'The boards rub against the nails.' },
      { id: 'c4', text: 'The stair squeaks under every footstep.' },
    ],
    explanation:
      'Dry wood was fixed tight. Damp wood grew, and the growth had nowhere to go but against the nails.',
  }),
  definePuzzle({
    id: 'vanishing-bees',
    title: 'The Vanishing Bees',
    premise: 'A hive that hummed all June is quiet by August.',
    difficulty: 'Medium',
    clues: [
      { id: 'c1', text: 'A field of clover beside the hive is cut for hay.' },
      { id: 'c2', text: 'The flowers the bees fed on are gone.' },
      { id: 'c3', text: 'The foragers fly further out each morning.' },
      { id: 'c4', text: 'The hive stores less honey than the year before.' },
      { id: 'c5', text: 'The beekeeper moves the hive nearer the orchard.' },
    ],
    explanation:
      'The clover went first, and everything else followed from the shortage. Moving the hive is the response, not the cause.',
  }),
];

export const PUZZLE_COUNT = PUZZLES.length;
