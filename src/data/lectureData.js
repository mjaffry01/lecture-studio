// Complete Science Lecture following the 9-part Template:
// hook -> question -> evidence -> model -> application -> check
// Designed for continuous spoken voice + progressive blackboard handwriting.

export const FRONT_MATTER = {
  title: 'Where Does a Vanishing Puddle Go — And How Does Nature Bring It Back as Rain?',
  subtitle: 'The Journey Through the States of Water (An Expedition Across the Realm of Aquaria)',
  audience: 'Grades 5–8 / Introductory Physical & Earth Science (50-minute arc)',
  prerequisites: [
    'Basic idea that all matter is made of tiny moving particles',
    'Familiarity with temperature (°C) and heating vs. cooling',
  ],
  objectives: [
    {
      id: 'O1',
      verb: 'Explain',
      text: 'how solid ice, liquid water, and gaseous water vapor differ in particle motion and why visible "steam" is not a gas.',
    },
    {
      id: 'O2',
      verb: 'Compare',
      text: 'boiling and evaporation, and predict how solar heat, wind, and humidity change the rate of evaporation.',
    },
    {
      id: 'O3',
      verb: 'Describe',
      text: 'how evaporation produces a cooling effect and how condensation turns invisible vapor back into liquid droplets.',
    },
    {
      id: 'O4',
      verb: 'Trace',
      text: 'the water cycle on a map, explain why it is vital for life, and quantify Earth’s fresh vs. salty water distribution.',
    },
  ],
  vocabulary: [
    { term: 'Solid (Ice)', def: 'Water below 0°C where H₂O molecules lock into a rigid vibrating crystal.' },
    { term: 'Liquid Water', def: 'Water between 0°C and 100°C; molecules slide past one another freely.' },
    { term: 'Water Vapor', def: 'Invisible gas state of water; fast-moving, widely spaced H₂O molecules.' },
    { term: 'Steam (Mist vs. True Steam)', def: 'True steam is invisible gas; the white puff above a kettle is tiny condensed liquid droplets.' },
    { term: 'Evaporation vs. Boiling', def: 'Surface escape at any temperature vs. rapid bubble formation throughout liquid at 100°C.' },
    {
      term: 'Condensation',
      def: 'The change from gas to liquid.',
      wordMeaning: 'Condensation comes from condense, meaning to make denser. Water molecules are closer together in a liquid droplet than in water vapor.',
      example: 'Water vapor in the air can form liquid droplets on the outside of a cold glass.',
      recall: 'When cool glasses fog up, which state of water is present before and after condensation?',
    },
    { term: 'Humidity', def: 'Amount of water vapor already floating in the surrounding air.' },
    { term: 'Evaporative Cooling', def: 'Fastest molecules escape first, dropping the average temperature of what remains.' },
  ],
};

export const LECTURE_CHAPTERS = [
  {
    id: 'hook',
    templateStep: '1. Hook',
    title: 'The Mystery of the Vanishing Puddle',
    duration: '4 min',
    scene: 'aquaria-map',
    beats: [
      {
        id: 'hook-1',
        clearBoard: true,
        sceneState: { activeZone: 'bay', showPath: false, weather: 'sunny' },
        spoken:
          "Good morning, everyone. Think about the last time it rained. Did you notice any puddles on your way to school? Let me write a question on the board. Where does a puddle go when it dries?",
        notes: [
          { kind: 'heading', text: 'Where did the puddle go?', color: 'yellow' },
          { kind: 'line', text: 'Water can change state', color: 'cyan' },
        ],
      },
      {
        id: 'hook-2',
        clearBoard: false,
        sceneState: { activeZone: 'bay', showPath: false, weather: 'sunny', showPuddle: true },
        spoken:
          "Here is what we saw. The pier was wet in the morning. By lunch, it was dry. Nobody wiped it up. If we cannot see the water anymore, what might have happened to it?",
        notes: [
          { kind: 'bullet', text: 'Morning: puddle on the pier', color: 'white' },
          { kind: 'bullet', text: 'Lunchtime: dry pier', color: 'coral' },
        ],
      },
      {
        id: 'hook-3',
        clearBoard: false,
        sceneState: { activeZone: 'peaks', showPath: true, weather: 'rain' },
        spoken:
          "Choose the explanation you would investigate first. Keep your reason in mind. We will come back to your idea at the end and see what the evidence tells us.",
        notes: [
          { kind: 'arrow', text: 'Wait... where did the puddle go?', color: 'yellow' },
          { kind: 'box', text: 'How can water return as rain?', color: 'mint' },
        ],
        question: {
          prompt: 'Where did the puddle go? Pick the explanation that best matches your thinking.',
          prediction: true,
          selfPaced: true,
          waitSeconds: 0,
          options: [
            { id: 'a', label: 'It soaked into the pier.' },
            { id: 'b', label: 'It mixed with the air as invisible water vapor.' },
            { id: 'c', label: 'The water stopped existing.' },
            { id: 'd', label: 'I need more evidence to decide.' },
          ],
          answerSpoken: 'Keep that idea in mind. A wooden pier alone cannot settle where the water went. As we investigate, look for evidence that water can leave a surface and return as drops.',
          boardAnswer: 'Our job: find evidence for where the water went.',
        },
      },
    ],
  },
  {
    id: 'context',
    templateStep: '2. Context',
    title: 'What Do We Already Think?',
    duration: '5 min',
    scene: 'molecules-states',
    beats: [
      {
        id: 'ctx-1',
        clearBoard: true,
        sceneState: { mode: 'overview' },
        spoken:
          "Look at the board. Ice in a freezer and water in a glass look different, but they are both water. There is a third state, too. Think about what you see when a kettle boils.",
        notes: [
          { kind: 'heading', text: 'Quick Brain Warm-Up', color: 'yellow' },
          { kind: 'line', text: '3 Masks of H₂O: Solid | Liquid | Gas', color: 'cyan' },
        ],
      },
      {
        id: 'ctx-q1',
        clearBoard: false,
        sceneState: { mode: 'kettle-mist' },
        spoken:
          'Look closely at a boiling kettle. Right above the spout there is a tiny clear gap, and above that is a white puffy cloud people call steam. Question: What is that white cloud actually made of?',
        notes: [
          { kind: 'box', text: 'Q1: The white puff above a kettle is...', color: 'yellow' },
        ],
        question: {
          prompt: 'What is the visible white cloud above a boiling kettle made of?',
          waitSeconds: 8,
          rewardLabel: 'Vapor Detective Clue (+100 Drops)',
          options: [
            { id: 'a', label: 'Invisible gas water vapor', isCorrect: false },
            { id: 'b', label: 'Tiny liquid water droplets floating in air', isCorrect: true },
            { id: 'c', label: 'Smoke mixed with oxygen', isCorrect: false },
          ],
          answerSpoken:
            'Aha! Here is the first big surprise of the day: if you can see it, it is NOT a gas! Water vapor gas is completely invisible. That white puff is actually millions of microscopic liquid droplets that already condensed in the cool air!',
          boardAnswer: 'Fact: White "steam" = tiny LIQUID droplets! (Gas vapor is invisible!)',
        },
      },
      {
        id: 'ctx-q2',
        clearBoard: false,
        sceneState: { mode: 'liquid' },
        spoken:
          'Let us test one more instinct. Imagine wiping a chalkboard with a wet sponge. A minute later, the wet streak disappears. Did the water molecules get destroyed?',
        notes: [
          { kind: 'box', text: 'Q2: When a wet streak dries, is the water destroyed?', color: 'yellow' },
        ],
        question: {
          prompt: 'When a wet chalkboard dries, what happens to the water molecules?',
          waitSeconds: 7,
          options: [
            { id: 'a', label: 'They break apart and disappear forever', isCorrect: false },
            { id: 'b', label: 'They soak deep inside the slate forever', isCorrect: false },
            { id: 'c', label: 'They escape into the air as invisible gas molecules', isCorrect: true },
          ],
          answerSpoken:
            'Spot on! Matter is never destroyed. The exact same H-two-O molecules simply broke free from the surface and floated into the room as invisible water vapor gas.',
          boardAnswer: 'Water is conserved: Liquid -> Invisible Gas in the air!',
        },
      },
    ],
  },
  {
    id: 'history',
    templateStep: '3. History',
    title: 'How Scientists Solved the Rain Puzzle',
    duration: '5 min',
    scene: 'aquaria-map',
    beats: [
      {
        id: 'hist-1',
        clearBoard: true,
        sceneState: { activeZone: 'river', showPath: true, weather: 'rain' },
        spoken:
          'For over a thousand years, even brilliant thinkers got the water cycle backwards! Ancient philosophers thought rivers were too huge to come from rain, so they imagined secret underground tunnels pumping seawater straight up inside mountains.',
        notes: [
          { kind: 'heading', text: 'Science as Detective Work', color: 'yellow' },
          { kind: 'strike', text: 'Ancient Myth: Underground sea pipes pump rivers', color: 'coral' },
        ],
      },
      {
        id: 'hist-2',
        clearBoard: false,
        sceneState: { activeZone: 'valley', showPath: true, weather: 'rain' },
        spoken:
          'Then in the 1670s, a French scientist named Pierre Perrault did something wonderfully simple: he actually measured! For three years, he measured all the rain falling on the Seine River valley and compared it to the water flowing out of the river.',
        notes: [
          { kind: 'bullet', text: '1674 — Pierre Perrault measured Seine rainfall', color: 'cyan' },
          { kind: 'equation', text: 'Rain falling on valley ≈ 6 × River flow!', color: 'mint' },
        ],
      },
      {
        id: 'hist-3',
        clearBoard: false,
        sceneState: { activeZone: 'glacier', showPath: true, weather: 'sunny' },
        spoken:
          'Rain was six times bigger than the river! Later, Joseph Black measured melting ice with thermometers and found that heat goes into breaking particle bonds instead of raising temperature. Science proved the sky really is fed by the sea!',
        notes: [
          { kind: 'bullet', text: '1761 — Joseph Black: Hidden "latent" heat', color: 'white' },
          { kind: 'arrow', text: 'Heat unlocks Ice -> Liquid -> Vapor', color: 'yellow' },
        ],
      },
      {
        id: 'hist-q',
        clearBoard: false,
        sceneState: { activeZone: 'river', showPath: true, weather: 'rain' },
        spoken:
          'History Check! How did Pierre Perrault prove in 1674 that rivers come from rain instead of secret underground ocean pipes?',
        notes: [
          { kind: 'box', text: 'History Check: How did Perrault prove rain feeds rivers?', underline: 'Perrault', color: 'yellow' },
        ],
        question: {
          prompt: 'How did Pierre Perrault prove rain feeds the Seine River?',
          waitSeconds: 8,
          rewardLabel: 'Science Detective Star (+100 Drops)',
          options: [
            { id: 'a', label: 'He dug tunnels under the ocean floor', isCorrect: false },
            { id: 'b', label: 'He measured 3 years of rainfall and found it was 6× the river flow', isCorrect: true },
            { id: 'c', label: 'He boiled the whole river to measure its salt', isCorrect: false },
          ],
          answerSpoken:
            'Spot on! Measurement beat guesswork. Three years of rain gauges showed six times more rainwater fell on the valley than flowed down the river!',
          boardAnswer: 'Proof: Measured rainfall = 6× river flow (no sea tunnels needed!)',
        },
      },
    ],
  },
  {
    id: 'chunk-1',
    templateStep: '4A. Chunk 1',
    title: 'Solid Ice, Liquid Water, Vapor & Steam',
    duration: '7 min',
    scene: 'molecules-states',
    beats: [
      {
        id: 'c1-claim',
        clearBoard: true,
        sceneState: { mode: 'solid' },
        spoken:
          'Now let us dive into Chunk One: The Three Masks of Water. Our Claim is simple: solid ice, liquid water, and gaseous water vapor are the exact same H-two-O molecules—only their speed and spacing change.',
        notes: [
          { kind: 'heading', text: 'Chunk 1: The 3 States of Water', color: 'yellow' },
          { kind: 'box', text: 'CLAIM: Same H₂O molecule — different speed & spacing!', color: 'cyan' },
        ],
      },
      {
        id: 'c1-solid',
        clearBoard: false,
        sceneState: { mode: 'solid' },
        spoken:
          'First stop on Aquaria: Frostcrown Glacier at minus ten degrees Celsius. Here water is SOLID ICE. Look at our molecular zoom on the right: the molecules are locked arm-in-arm in a neat hexagonal crystal. They vibrate in place, giving solid ice a fixed shape and fixed volume.',
        notes: [
          { kind: 'bullet', text: 'SOLID (Ice, ≤ 0°C): Locked lattice, vibrates in place', color: 'cyan' },
          { kind: 'line', text: '   Fixed shape + Fixed volume', color: 'white' },
        ],
      },
      {
        id: 'c1-melt',
        clearBoard: false,
        sceneState: { mode: 'liquid' },
        spoken:
          'Now add heat! At zero degrees Celsius, solid ice MELTS into LIQUID WATER. The extra energy shakes the crystal loose. Molecules still touch, so liquid keeps a fixed volume, but now they slide and tumble past each other—flowing down Aquaria’s Whispering River!',
        notes: [
          { kind: 'equation', text: 'Solid Ice  + Heat (0°C)  ──▶  Liquid Water  (Melting)', color: 'mint' },
          { kind: 'bullet', text: 'LIQUID: Molecules slide; fixed volume, flows freely', color: 'white' },
        ],
      },
      {
        id: 'c1-melt-q',
        clearBoard: false,
        sceneState: { mode: 'liquid' },
        spoken:
          'Quick particle check! When solid ice melts into liquid water at zero degrees Celsius, what actually changes about the H-two-O molecules?',
        notes: [
          { kind: 'box', text: 'Particle Check: What changes when Ice melts to Liquid?', color: 'yellow' },
        ],
        question: {
          prompt: 'When solid ice melts into liquid water, what changes?',
          waitSeconds: 7,
          rewardLabel: 'Crystal Breaker (+100 Drops)',
          options: [
            { id: 'a', label: 'Molecules gain energy, unlock from the crystal, and slide past each other', isCorrect: true },
            { id: 'b', label: 'Each H₂O molecule turns into a different chemical atom', isCorrect: false },
            { id: 'c', label: 'Molecules stop moving completely', isCorrect: false },
          ],
          answerSpoken:
            'Exactly! It is still H-two-O, just unlocked from its stiff lattice so the molecules can slide and flow!',
          boardAnswer: 'Melting: Same H₂O, bonds loosen -> molecules slide freely!',
        },
      },
      {
        id: 'c1-stove-evap',
        clearBoard: false,
        focusCue: 'Watch the yellow convection arrows rising from the flame to the open top surface!',
        simpleAnalogy: {
          spoken:
            'Think of an elevator! The stove warms water at the bottom, and that warm water rides a convection elevator straight to the open roof at the top—where there is nothing above to hold molecules down, so the fastest ones jump right out!',
          boardTip: 'Memory Trick: Bottom flame -> Warm convection elevator -> Molecules jump off open roof!',
        },
        sceneState: { mode: 'stove-convection' },
        spoken:
          'Great puzzle: when you heat a pot from the bottom on a stove, why does water evaporate from the top surface long before it boils? Imagine an elevator! Warm water at the bottom gets lighter and rides rising convection currents straight up to the top. At that open surface, there is no liquid above pulling molecules down—so the fastest ones jump out into the air!',
        notes: [
          { kind: 'bullet', text: 'Bottom flame -> Warm convection elevator rises to TOP!', color: 'yellow' },
          { kind: 'line', text: '   Nothing above top surface -> fastest H₂O jumps into air!', color: 'cyan' },
        ],
      },
      {
        id: 'c1-stove-evap-q',
        clearBoard: false,
        focusCue: 'Think about how heat moves from the bottom of the pot to the open surface.',
        sceneState: { mode: 'stove-convection' },
        spoken:
          'Stove Check! When a pot is heated from the bottom on a stove, how do fast molecules reach the open top surface to evaporate?',
        notes: [
          { kind: 'box', text: 'Stove Check: Why does bottom heat cause top evaporation?', color: 'yellow' },
        ],
        question: {
          prompt: 'Why does water evaporate from the top surface when heated from the bottom on a stove?',
          waitSeconds: 10,
          rewardLabel: 'Convection Detective (+100 Drops)',
          options: [
            { id: 'a', label: 'Warm water rises by convection, and surface molecules have no liquid above to hold them', isCorrect: true },
            { id: 'b', label: 'Gravity pushes water vapor downward through the metal pot', isCorrect: false },
            { id: 'c', label: 'Only cold molecules stay at the top and turn into ice', isCorrect: false },
          ],
          answerSpoken:
            'Spot on! Convection currents carry hot, energetic molecules up to the surface, where nothing is above them to pull them back—so they leap out as vapor!',
          boardAnswer: 'Proof ✓: Bottom heat -> Convection rises -> Top surface escape!',
        },
      },
      {
        id: 'c1-boil',
        clearBoard: false,
        sceneState: { mode: 'boiling' },
        spoken:
          'Keep heating all the way to one hundred degrees Celsius and watch what happens: BOILING! Bubbles of pure gas form right inside the bottom and middle of the liquid, racing to the surface. Compare that to gentle evaporation, which only happens quietly at the very top surface at any temperature.',
        notes: [
          { kind: 'equation', text: 'Liquid + Heat (100°C) ──▶ Gas Vapor (Boiling)', color: 'coral' },
          { kind: 'bullet', text: 'Boiling: Bubbles INSIDE liquid at 100°C', color: 'coral' },
          { kind: 'bullet', text: 'Evaporation: Quiet surface escape at ANY temp', color: 'cyan' },
        ],
      },
      {
        id: 'c1-latent',
        clearBoard: true,
        focusCue: 'Eyes on the FLAT blue step at 0°C — the thermometer pauses while ice unlocks!',
        simpleAnalogy: {
          spoken:
            'Imagine two friends holding tight handcuffs! Before they can start running faster—which is temperature—you first have to spend effort just unlocking the handcuffs. At zero degrees, stove heat unlocks ice’s handcuffs instead of raising the thermometer!',
          boardTip: 'Memory Trick: Latent Heat = "Unlocking Handcuffs" energy (Temp pauses!)',
        },
        sceneState: { mode: 'latent-heat' },
        spoken:
          'Now let us slow down and understand LATENT HEAT OF WATER—one of the coolest secrets in science! "Latent" simply means hidden. Look at the flat blue step at zero degrees on the graph. While ice is melting, you keep adding stove heat, yet the thermometer pauses! Why? Because that hidden energy goes into unlocking crystal bonds—like unlocking handcuffs—before molecules can speed up!',
        notes: [
          { kind: 'heading', text: 'Latent (Hidden) Heat of Water', color: 'yellow' },
          { kind: 'bullet', text: 'Latent = "Hidden" energy used to UNLOCK bonds (not raise temp!)', color: 'white' },
          { kind: 'bullet', text: 'Melting (0°C): Latent Heat of Fusion = 334 J/g', underline: 'Latent Heat of Fusion', color: 'cyan' },
        ],
      },
      {
        id: 'c1-latent-2',
        clearBoard: false,
        focusCue: 'Now look at the long FLAT coral step at 100°C (2,260 J/g)!',
        simpleAnalogy: {
          spoken:
            'Breaking ice handcuffs is one thing, but turning liquid into gas means setting molecules completely free across the room! That takes almost seven times more energy—2,260 joules per gram—which is why sweat carries away so much heat when it evaporates!',
          boardTip: 'Memory Trick: 334 J/g loosens crystal -> 2,260 J/g sets gas completely free!',
        },
        sceneState: { mode: 'latent-heat' },
        spoken:
          'And look higher up at the long flat coral step at one hundred degrees: Latent Heat of Vaporization is 2,260 joules per gram—almost seven times bigger! Why so huge? Because to become gas, molecules have to break ALL their bonds and fly far apart. Every drop of sweat that evaporates steals that giant hidden heat right off your skin!',
        notes: [
          { kind: 'bullet', text: 'Boiling (100°C): Latent Heat of Vaporization = 2,260 J/g (~7× larger!)', underline: 'Latent Heat of Vaporization', color: 'coral' },
          { kind: 'line', text: '   Takes huge energy to fly free -> powers strong cooling!', color: 'mint' },
        ],
      },
      {
        id: 'c1-latent-q',
        clearBoard: false,
        focusCue: 'Look at the flat 0°C line on the Latent Heat graph while thinking.',
        sceneState: { mode: 'latent-heat' },
        spoken:
          'Latent Heat Check! While ice is actively melting in a warm pan, you keep the stove burner ON—so why does a thermometer in the melting ice stay stuck at zero degrees Celsius?',
        notes: [
          { kind: 'box', text: 'Latent Heat Check: Why does temp stay at 0°C during melting?', color: 'yellow' },
        ],
        question: {
          prompt: 'Why does temperature stay flat at 0°C while ice is melting, even with heat added?',
          waitSeconds: 10,
          rewardLabel: 'Latent Heat Scholar (+100 Drops)',
          options: [
            { id: 'a', label: 'The stove stopped sending energy into the pan', isCorrect: false },
            { id: 'b', label: 'All added heat is spent breaking crystal bonds (latent heat)', isCorrect: true },
            { id: 'c', label: 'The thermometer freezes at zero degrees', isCorrect: false },
          ],
          answerSpoken:
            'Nailed it! That is latent heat—334 joules per gram to unlock ice bonds, and 2,260 joules per gram to break liquid bonds into gas!',
          boardAnswer: 'Latent Heat ✓: Energy breaks bonds instead of raising temp!',
        },
      },
      {
        id: 'c1-steam',
        clearBoard: false,
        sceneState: { mode: 'kettle-mist' },
        spoken:
          'And here is the golden distinction between WATER VAPOR, GAS, and STEAM. True water vapor—true gas—is completely invisible, with wild molecules zooming far apart. When hot invisible steam hits cooler air above a kettle spout, it chills and condenses into tiny liquid droplets—the white mist we casually call steam!',
        notes: [
          { kind: 'bullet', text: 'GAS (Water Vapor): Wild, far apart, INVISIBLE!', color: 'yellow' },
          { kind: 'line', text: '   Kettle gap = true vapor | White cloud = condensed droplets', color: 'mint' },
        ],
      },
      {
        id: 'c1-check',
        clearBoard: false,
        sceneState: { mode: 'boiling' },
        spoken:
          'Quick Check before we leave Chunk One! Imagine a pot of water is boiling vigorously on a camp stove in Aquaria. What is inside those giant bubbles rising from the bottom of the pot?',
        notes: [
          { kind: 'box', text: 'Quick Check 1: What is inside boiling water bubbles?', color: 'yellow' },
        ],
        question: {
          prompt: 'What fills the big bubbles rising inside boiling water at 100°C?',
          waitSeconds: 8,
          options: [
            { id: 'a', label: 'Trapped air that leaked from outside', isCorrect: false },
            { id: 'b', label: 'Pure gaseous water vapor (H₂O gas)', isCorrect: true },
            { id: 'c', label: 'Hydrogen gas and oxygen gas split apart', isCorrect: false },
          ],
          answerSpoken:
            'Yes! Those bubbles are pure gaseous water vapor! Liquid water inside the pot gained enough heat to turn into gas right at the hot bottom, pushing outward into bubbles that float up and burst into the air.',
          boardAnswer: 'Answer: Pure H₂O gas (water vapor) bubbles!',
        },
      },
    ],
  },
  {
    id: 'chunk-2',
    templateStep: '4B. Chunk 2',
    title: 'Experiment: Vaporization, Wind, Humidity & Cooling',
    duration: '8 min',
    scene: 'experiment-lab',
    beats: [
      {
        id: 'c2-exp-intro',
        clearBoard: true,
        sceneState: { solar: 75, wind: 20, humidity: 30, iceLid: true, animPulse: true },
        spoken:
          'Welcome to Chunk Two—and to my own custom experiment on the right half of the board! I call it Captain Droplet’s Twin-Chamber Island Lab. On the bottom left, we have a warm blue ocean dish heated by a Solar Lamp. Above it sits an angled glass roof topped with ice cubes!',
        notes: [
          { kind: 'heading', text: 'Chunk 2: Vaporization & Condensation Lab', color: 'yellow' },
          { kind: 'bullet', text: 'Heat Lamp = Solar Heat -> Vaporization', color: 'coral' },
          { kind: 'bullet', text: 'Ice-Cold Glass Lid -> Condensation & Rain!', color: 'cyan' },
        ],
      },
      {
        id: 'c2-exp-condense',
        clearBoard: false,
        sceneState: { solar: 85, wind: 25, humidity: 35, iceLid: true },
        spoken:
          'Watch the experiment run: solar heat speeds up surface molecules until the fastest ones leap out as invisible water vapor. When the vapor cools near the icy lid, some of it forms liquid droplets. We call this condensation. Listen for the word condense, which means to make denser. The molecules are much closer together in the liquid drops than in the vapor. You can see the same change on the outside of a cold glass. Can you name the state of the water before the drops appeared?',
        notes: [
          { kind: 'equation', text: 'Liquid + Solar Heat ──▶ Gas Vapor  (Vaporization)', color: 'yellow' },
          { kind: 'equation', text: 'Gas Vapor − Heat ──▶ Liquid Drops  (Condensation)', color: 'cyan' },
        ],
      },
      {
        id: 'c2-factors',
        clearBoard: false,
        focusCue: 'Watch the Solar Lamp and Spinning Wind Fan on the left of the chamber!',
        simpleAnalogy: {
          spoken:
            'Imagine trying to leave a classroom through one door. Wind is like a hallway monitor clearing the crowd outside the door so new molecules can rush out right away!',
          boardTip: 'Memory Trick: Wind clears the crowded doorway so vapor escapes fast!',
        },
        sceneState: { solar: 90, wind: 85, humidity: 20, iceLid: true },
        spoken:
          'Now let us test what controls the RATE OF EVAPORATION! First: SOLAR HEAT—more sunlight gives molecules extra speed to escape. Second: FACTOR OF WIND! Imagine molecules trying to leave a crowded doorway. Wind acts like a hallway monitor, blowing away the hovering vapor crowd so new molecules can sprint out fast!',
        notes: [
          { kind: 'heading', text: 'What Speeds Up Evaporation?', color: 'mint' },
          { kind: 'bullet', text: '1. Solar Heat ↑  ==>  Rate ↑ (more energy)', color: 'coral' },
          { kind: 'bullet', text: '2. Wind ↑        ==>  Rate ↑ (clears crowded doorway!)', color: 'cyan' },
        ],
      },
      {
        id: 'c2-humidity',
        clearBoard: false,
        focusCue: 'Notice how Live Readings show Humidity at 90% — the air is crowded!',
        simpleAnalogy: {
          spoken:
            'High humidity means the hallway outside the door is already packed shoulder-to-shoulder with water vapor! Whenever a molecule jumps out, it bumps straight back into the puddle—so drying slows down.',
          boardTip: 'Memory Trick: High Humidity = Packed hallway, nowhere for vapor to go!',
        },
        sceneState: { solar: 60, wind: 10, humidity: 90, iceLid: true },
        spoken:
          'Third factor: HUMIDITY! Humidity simply tells us how packed the air already is with water vapor. On a sticky ninety-percent humidity day, the hallway outside the puddle is jammed! Almost as many molecules bounce back into the water as leave it, so drying slows right down.',
        notes: [
          { kind: 'bullet', text: '3. Humidity ↑    ==>  Rate ↓ (air hallway already packed!)', color: 'yellow' },
          { kind: 'line', text: '   (Bonus: Larger surface area ==> Rate ↑)', color: 'white' },
        ],
      },
      {
        id: 'c2-wind-q',
        clearBoard: false,
        sceneState: { solar: 75, wind: 85, humidity: 25, iceLid: false },
        spoken:
          'Before we check the thermometer, here is a quick prediction! Why does turning on a fan make a wet floor dry much faster?',
        notes: [
          { kind: 'box', text: 'Rate Check: Why does wind speed up evaporation?', color: 'yellow' },
        ],
        question: {
          prompt: 'How does wind increase the rate of evaporation?',
          waitSeconds: 7,
          rewardLabel: 'Gale Master (+100 Drops)',
          options: [
            { id: 'a', label: 'Wind pushes liquid water straight into the floor', isCorrect: false },
            { id: 'b', label: 'Wind blows away the humid vapor blanket above the water', isCorrect: true },
            { id: 'c', label: 'Wind freezes the surface into tiny ice crystals', isCorrect: false },
          ],
          answerSpoken:
            'Yes! Wind sweeps away the crowded layer of water vapor hovering right over the puddle, clearing space for fresh molecules to escape!',
          boardAnswer: 'Wind clears humid boundary air -> Faster escape!',
        },
      },
      {
        id: 'c2-cooling',
        clearBoard: false,
        focusCue: 'Eyes on the green Thermometer inside the warm dish — watch the cooling drop!',
        simpleAnalogy: {
          spoken:
            'Imagine a team of runners in a room, and the 5 fastest runners walk out the door. What happens to the average speed inside the room? It drops! Because the fastest, hottest molecules escape first, the water left behind cools down!',
          boardTip: 'Memory Trick: Fastest runners leave -> Average speed (temp) drops!',
        },
        sceneState: { solar: 70, wind: 80, humidity: 25, iceLid: true, showCooling: true },
        spoken:
          'Now look closely at the green thermometer dipped in our windy dish—the temperature is DROPPING! Why does evaporation make things cooler? Picture a room full of runners: if the fastest, highest-energy runners leave through the door, the average speed of everyone left inside drops! Slower molecules mean cooler water!',
        notes: [
          { kind: 'box', text: 'COOLING EFFECT: Fastest, hottest molecules leave -> Average temp DROPS!', color: 'cyan' },
          { kind: 'line', text: 'Examples: Sweating, wet cloth on fever, clay pot (matka)', color: 'mint' },
        ],
      },
      {
        id: 'c2-worked',
        clearBoard: false,
        sceneState: { solar: 85, wind: 85, humidity: 20, iceLid: false },
        spoken:
          'Worked Example! You wash two identical pirate shirts in Aquaria. Shirt A hangs in Gale Alley—sunny, dry air, strong breeze. Shirt B hangs in Misty Cave—cool, calm, ninety-five percent humidity. Shirt A dries in thirty minutes while Shirt B stays damp all day—and feels chilly if a tiny breeze hits it!',
        notes: [
          { kind: 'bullet', text: 'Worked Example: Shirt A (Sun + Wind + Dry) -> Dries fast!', color: 'mint' },
          { kind: 'bullet', text: 'Shirt B (Cool + Calm + Humid) -> Dries super slow', color: 'coral' },
        ],
      },
      {
        id: 'c2-check',
        clearBoard: false,
        sceneState: { solar: 65, wind: 80, humidity: 30, iceLid: true },
        spoken:
          'Quick Check! You step out of a warm swimming pool on a breezy afternoon and suddenly shiver, even though the air is warm. Why does your skin feel cold?',
        notes: [
          { kind: 'box', text: 'Quick Check 2: Why do you shiver right out of a warm pool?', color: 'yellow' },
        ],
        question: {
          prompt: 'Why do you feel cold stepping out of a warm pool into a breeze?',
          waitSeconds: 8,
          options: [
            { id: 'a', label: 'Evaporating water steals heat energy from your skin', isCorrect: true },
            { id: 'b', label: 'Pool water creates cold air inside your lungs', isCorrect: false },
            { id: 'c', label: 'Condensation warms the breeze away from you', isCorrect: false },
          ],
          answerSpoken:
            'Exactly right! The breeze speeds up evaporation from your wet skin. As the highest-energy water molecules escape into vapor, they carry heat away from your skin—that is the cooling effect of evaporation in action!',
          boardAnswer: 'Answer: Fast evaporation pulls heat from your skin (Cooling Effect)!',
        },
      },
    ],
  },
  {
    id: 'chunk-3',
    templateStep: '4C. Chunk 3',
    title: 'The Water Cycle, Its Importance & Distribution',
    duration: '6 min',
    scene: 'water-cycle',
    beats: [
      {
        id: 'c3-cycle',
        clearBoard: true,
        sceneState: { stage: 'all' },
        spoken:
          'Now zoom out to Chunk Three: The Great Sky Engine—THE WATER CYCLE! Solar heat from the sun lifts invisible water vapor from Sunlit Bay, and trees release vapor too through transpiration. High in the chilly sky above Cloudspire Peak, vapor condenses around tiny dust specks to build clouds!',
        notes: [
          { kind: 'heading', text: 'Chunk 3: The Water Cycle Engine', color: 'yellow' },
          { kind: 'bullet', text: '1. Solar Heat -> Evaporation + Transpiration', color: 'coral' },
          { kind: 'bullet', text: '2. High cool air -> Condensation (Clouds)', color: 'cyan' },
        ],
      },
      {
        id: 'c3-precip',
        clearBoard: false,
        sceneState: { stage: 'rain' },
        spoken:
          'When cloud droplets bump and grow too heavy to float, gravity pulls them down as PRECIPITATION—rain, snow, sleet, or hail! Water collects in rivers, glaciers, and underground aquifers, flowing back to the sea so Captain Droplet can start the loop again.',
        notes: [
          { kind: 'bullet', text: '3. Heavy drops -> Precipitation (Rain / Snow)', color: 'mint' },
          { kind: 'bullet', text: '4. Runoff & Groundwater -> Collection back to Sea', color: 'white' },
        ],
      },
      {
        id: 'c3-proof-cycle',
        clearBoard: true,
        focusCue: 'Look at the Airtight Jar on the 100.0 g Digital Scale on the left!',
        simpleAnalogy: {
          spoken:
            'Think of Lego bricks inside a sealed box! Even if you take a Lego castle apart into tiny floating pieces and rebuild it on the lid, the box on the scale weighs the exact same—because zero bricks entered or left!',
          boardTip: 'Memory Trick: Sealed jar = Lego bricks rebuilt in new shapes, same 100 g!',
        },
        sceneState: { proofMode: 'cycle-conservation' },
        spoken:
          'How do we PROVE that water truly converts states and is conserved in the water cycle? Look at Proof One on the left: seal 100 grams of water inside an airtight glass jar on a scale. Sun turns liquid to invisible gas, cool glass turns gas into rain—yet the scale STILL reads 100.0 grams! Zero molecules escaped or vanished!',
        notes: [
          { kind: 'heading', text: 'Proof of Water Cycle & Conversion', color: 'yellow' },
          { kind: 'bullet', text: 'Proof 1 (Sealed Terrarium): 100g Liquid -> Gas -> Rain = STILL 100g!', color: 'mint' },
          { kind: 'line', text: '   Water changes state (converts), ZERO mass is lost!', color: 'white' },
        ],
      },
      {
        id: 'c3-proof-cycle-2',
        clearBoard: false,
        sceneState: { proofMode: 'cycle-conservation' },
        spoken:
          'Proof Two: Put blue salty seawater in a sealed distiller. Only pure H-two-O converts to gas and condenses into the fresh cup—leaving salt crystals behind! In nature, hydrologists even track oxygen-eighteen isotopes from ocean spray into mountain snow, proving the exact conversion pathway from sea to sky to river!',
        notes: [
          { kind: 'bullet', text: 'Proof 2 (Salt Separation): Salt stays -> pure vapor converts to rain!', color: 'cyan' },
          { kind: 'bullet', text: 'Proof 3 (¹⁸O Isotopes): Scientists trace ocean atoms into mountain rain', color: 'yellow' },
        ],
      },
      {
        id: 'c3-proof-cycle-q',
        clearBoard: false,
        sceneState: { proofMode: 'cycle-conservation' },
        spoken:
          'Proof Check! You seal 100 grams of liquid water inside an airtight glass jar in the sun until half of it turns to invisible gas and forms droplets on the lid. What does the scale under the jar read?',
        notes: [
          { kind: 'box', text: 'Proof Check: Sealed 100g jar after evaporation & condensation?', color: 'yellow' },
        ],
        question: {
          prompt: 'Inside an airtight 100 g water terrarium after evaporation & condensation, what does the scale read?',
          waitSeconds: 8,
          rewardLabel: 'Cycle Conservationist (+100 Drops)',
          options: [
            { id: 'a', label: '50 grams, because gas weighs nothing', isCorrect: false },
            { id: 'b', label: '100 grams — water converts states, total mass is conserved!', isCorrect: true },
            { id: 'c', label: '120 grams, because condensation creates new water', isCorrect: false },
          ],
          answerSpoken:
            'Yes! Exactly 100 grams! Water converts between liquid and gas and back to liquid, and every single H-two-O molecule is conserved inside the cycle!',
          boardAnswer: 'Proof ✓: Total mass stays 100g — water is recycled & conserved!',
        },
      },
      {
        id: 'c3-importance',
        clearBoard: false,
        sceneState: { stage: 'all' },
        spoken:
          'Why is the water cycle SO important? Three huge reasons: First, evaporation leaves salt behind—making the water cycle Earth’s giant natural desalination plant! Second, it distributes fresh water to farms, forests, and cities far inland. Third, water moving heat stabilizes Earth’s climate.',
        notes: [
          { kind: 'heading', text: 'Why the Water Cycle Matters', color: 'mint' },
          { kind: 'bullet', text: '• Natural purifier (leaves ocean salt behind!)', color: 'white' },
          { kind: 'bullet', text: '• Delivers freshwater to land, crops & life', color: 'white' },
          { kind: 'bullet', text: '• Regulates Earth’s temperature', color: 'white' },
        ],
      },
      {
        id: 'c3-proof-71',
        clearBoard: true,
        focusCue: 'Eyes on the Satellite Area equation: 361 million km² ÷ 510 million km²!',
        simpleAnalogy: {
          spoken:
            'Imagine throwing darts blindfolded at a giant world map—or dropping 100 random pins on a globe. About 71 out of every 100 pins splash into blue ocean, and only 29 hit green land!',
          boardTip: 'Memory Trick: 71 ocean pins out of 100 ≈ 361M km² / 510M km²!',
        },
        sceneState: { proofMode: 'earth-71' },
        spoken:
          'People always say Earth is 71% water—but how do we PROVE it? Look at the right side of the board. Satellites measure every square kilometer of Earth: oceans cover 361 million square kilometers out of 510 million total. Divide 361 by 510 and you get 70.8%—right at 71%!',
        notes: [
          { kind: 'heading', text: 'Proof That Earth Is 71% Water', color: 'yellow' },
          { kind: 'equation', text: 'Ocean (361M km²) ÷ Earth (510M km²) = 70.8% ≈ 71%', color: 'cyan' },
        ],
      },
      {
        id: 'c3-proof-71-b',
        clearBoard: false,
        sceneState: { proofMode: 'earth-71', runSampler: true },
        spoken:
          'Second, sonar ships and radar satellites measure ocean basins versus continents—confirming 29% land and 71% water. Third, you can test it yourself with the Random Pin Proof! Drop 100 random latitude-longitude pins onto Earth’s globe—roughly 71 land in ocean water and 29 hit land! Try the interactive 100-pin sampler button on the right anytime!',
        notes: [
          { kind: 'bullet', text: 'Proof 1: Satellite pixel & area mapping (361 / 510 M km²)', color: 'white' },
          { kind: 'bullet', text: 'Proof 2: Bathymetric sonar + radar altimetry surveys', color: 'mint' },
          { kind: 'bullet', text: 'Proof 3: 100 Random Globe Pins -> ~71 hit ocean, ~29 land!', color: 'yellow' },
        ],
      },
      {
        id: 'c3-proof-71-q',
        clearBoard: false,
        sceneState: { proofMode: 'earth-71' },
        spoken:
          'Ocean Mapper Challenge! Earth’s total surface area is 510 million square kilometers, and oceans cover 361 million square kilometers. What percentage is covered by land?',
        notes: [
          { kind: 'box', text: 'Mapper Check: If 71% of Earth is water, how much is land?', color: 'yellow' },
        ],
        question: {
          prompt: 'If satellites prove 361M km² (~71%) of Earth’s 510M km² surface is water, what % is land?',
          waitSeconds: 8,
          rewardLabel: '71% Ocean Mapper (+100 Drops)',
          options: [
            { id: 'a', label: 'About 50% land', isCorrect: false },
            { id: 'b', label: 'About 29% land (149M km²)', isCorrect: true },
            { id: 'c', label: 'About 7% land', isCorrect: false },
          ],
          answerSpoken:
            'Right on! 510 minus 361 leaves 149 million square kilometers of land—which is about 29% land to 71% water!',
          boardAnswer: 'Proof ✓: 361M km² (71% Water) + 149M km² (29% Land) = 510M km²!',
        },
      },
      {
        id: 'c3-dist',
        clearBoard: false,
        sceneState: { showDistribution: true },
        spoken:
          'Look at our chalk chart for the DISTRIBUTION OF WATER on Earth. Even though seventy-one percent of our planet is covered in water, ninety-seven percent is salty ocean! Only about three percent is freshwater—and over two-thirds of that is frozen in glaciers and ice caps, leaving less than one percent in rivers and lakes!',
        notes: [
          { kind: 'heading', text: 'Earth’s Water Distribution', color: 'yellow' },
          { kind: 'bullet', text: '97.0% Salty Oceans (cannot drink directly)', color: 'cyan' },
          { kind: 'bullet', text: ' 2.1% Ice Caps & Glaciers (frozen)', color: 'white' },
          { kind: 'bullet', text: ' 0.6% Deep Groundwater', color: 'mint' },
          { kind: 'bullet', text: '<0.03% Accessible Lakes & Rivers!', color: 'coral' },
        ],
      },
      {
        id: 'c3-check',
        clearBoard: false,
        sceneState: { showDistribution: true },
        spoken:
          'Quick Worked Check! Imagine all the water on Earth fits inside one hundred buckets. Roughly how many buckets hold easy-to-reach liquid freshwater in lakes and rivers?',
        notes: [
          { kind: 'box', text: 'Quick Check 3: Out of 100 buckets of Earth water...', color: 'yellow' },
        ],
        question: {
          prompt: 'Out of 100 buckets representing all Earth water, how much is liquid surface freshwater (lakes & rivers)?',
          waitSeconds: 8,
          options: [
            { id: 'a', label: 'About 30 buckets', isCorrect: false },
            { id: 'b', label: 'About 3 full buckets', isCorrect: false },
            { id: 'c', label: 'Less than a single tablespoon (0.03 buckets)!', isCorrect: true },
          ],
          answerSpoken:
            'Whoa—less than a single tablespoon out of a hundred buckets! Ninety-seven buckets are salty seawater, two are frozen solid in glaciers, and most of the rest is underground. That is why protecting clean rivers and the water cycle is priceless!',
          boardAnswer: 'Answer: < 1 tablespoon out of 100 buckets! Conserve freshwater!',
        },
      },
    ],
  },
  {
    id: 'misconceptions',
    templateStep: '5. Misconceptions',
    title: 'Chalk Myth-Busting Time',
    duration: '3 min',
    scene: 'misconceptions',
    beats: [
      {
        id: 'mis-1',
        clearBoard: true,
        sceneState: { activeMyth: 1 },
        spoken:
          'Let us bust the top myths before they trick you on a test! Myth One: Water only evaporates when it boils at one hundred degrees Celsius. False! Laundry dries on a cool twenty-degree breeze because surface molecules always have a range of speeds, and the fastest ones still escape.',
        notes: [
          { kind: 'heading', text: 'Myth-Busting Chalkboard', color: 'yellow' },
          { kind: 'strike', text: 'Myth 1: Water only evaporates at 100°C', color: 'coral' },
          { kind: 'line', text: '   Truth: Evaporation happens at ANY liquid temperature!', color: 'mint' },
        ],
      },
      {
        id: 'mis-2',
        clearBoard: false,
        sceneState: { activeMyth: 2 },
        spoken:
          'Imagine two sealed bottles with dry outsides, one from the fridge and one at room temperature. After a few minutes in the same room, only the cold bottle has drops on the outside. Where did those drops come from?',
        notes: [
          { kind: 'box', text: 'Same room, two sealed bottles. Drops form only on the cold one.', color: 'cyan' },
        ],
        question: {
          prompt: 'Which explanation fits what happened to both bottles?',
          selfPaced: true,
          waitSeconds: 0,
          options: [
            { id: 'a', label: 'Water seeped out of the cold bottle.', isCorrect: false, feedback: 'Both bottles are sealed. Where could the water come from without crossing the bottle wall? Try again.' },
            { id: 'b', label: 'Water vapor in the room formed drops on the cold bottle.', isCorrect: true },
            { id: 'c', label: 'The cold surface created new water.', isCorrect: false, feedback: 'Cold changes the state of water that is already present. Where was that water before you could see it? Try again.' },
          ],
          answerSpoken: 'Water vapor in the air cooled near the cold surface and condensed into liquid drops. The room temperature bottle stayed dry because its surface was not cold enough for condensation in this example. Which observation helped you decide?',
          boardAnswer: 'Water vapor in room air cools near the cold surface and condenses into drops.',
        },
      },
      {
        id: 'mis-3',
        clearBoard: false,
        sceneState: { activeMyth: 3 },
        spoken:
          'And Myth Three: Clouds are made of gas. Nope! Clouds are billions of tiny liquid water droplets or ice crystals suspended on updrafts—just like fog or kettle mist!',
        notes: [
          { kind: 'strike', text: 'Myth 3: Clouds are pure water vapor gas', color: 'coral' },
          { kind: 'line', text: '   Truth: Clouds = tiny liquid droplets / ice crystals!', color: 'mint' },
        ],
      },
    ],
  },
  {
    id: 'applications',
    templateStep: '6. Application',
    title: 'Real-World Wonders of Water’s States',
    duration: '5 min',
    scene: 'applications',
    beats: [
      {
        id: 'app-1',
        clearBoard: true,
        sceneState: { highlight: 'pot' },
        spoken:
          'Where does all this show up in everyday life? Look at a traditional clay water pot, or matka! Microscopic pores let tiny amounts of water seep to the outside clay surface and evaporate—carrying away heat and chilling the drinking water inside without any electricity!',
        notes: [
          { kind: 'heading', text: 'Real-World Applications', color: 'yellow' },
          { kind: 'bullet', text: '1. Earthen Clay Pot (Matka) -> Natural evaporative fridge', color: 'cyan' },
        ],
      },
      {
        id: 'app-2',
        clearBoard: false,
        sceneState: { highlight: 'still' },
        spoken:
          'Second: Solar desalination stills! Just like our Twin-Chamber Island Lab, coastal communities and lifeboats trap sunlight under clear glass to evaporate salty seawater and collect pure condensed drinking water.',
        notes: [
          { kind: 'bullet', text: '2. Solar Stills -> Turn salty sea into fresh drinking water', color: 'mint' },
        ],
      },
      {
        id: 'app-3',
        clearBoard: false,
        sceneState: { highlight: 'weather' },
        spoken:
          'Third: Sweat & Monsoons! Your body pumps sweat onto skin so evaporation cools you down on hot days—except on super humid days when high humidity blocks evaporation and makes you feel sticky!',
        notes: [
          { kind: 'bullet', text: '3. Sweating + Wind + Humidity -> Why humid heat feels worse', color: 'coral' },
        ],
      },
    ],
  },
  {
    id: 'practice',
    templateStep: '7. Active Practice',
    title: 'Your Turn on Aquaria’s Map',
    duration: '6 min',
    scene: 'experiment-lab',
    beats: [
      {
        id: 'prac-1',
        clearBoard: true,
        sceneState: { solar: 90, wind: 90, humidity: 15, iceLid: true, interactiveHint: true },
        spoken:
          'Active Practice time! You are now the Chief Scientist of Aquaria. Let us solve two real challenges. Here is Challenge One: A coastal town needs fresh water fast using a solar still. How should they adjust the still for maximum condensation?',
        notes: [
          { kind: 'heading', text: 'Active Practice Challenges', color: 'yellow' },
          { kind: 'box', text: 'Challenge 1: Maximize Solar Still freshwater yield', color: 'cyan' },
        ],
        question: {
          prompt: 'Which combination produces the MOST fresh water in a solar still?',
          waitSeconds: 9,
          options: [
            { id: 'a', label: 'Warm shallow ocean tray + cool shaded top lid', isCorrect: true },
            { id: 'b', label: 'Deep cold ocean tray + hot sunlit top lid', isCorrect: false },
            { id: 'c', label: 'Warm tray + no lid at all in a hurricane', isCorrect: false },
          ],
          answerSpoken:
            'Brilliant engineering! Shallow warm water gives high surface area and solar heat for fast evaporation, while a cool top lid maximizes condensation so drops actually form and drip into your cup!',
          boardAnswer: 'Challenge 1: Shallow + Hot Bottom + Cool Lid = Max Yield!',
        },
      },
      {
        id: 'prac-2',
        clearBoard: false,
        sceneState: { solar: 50, wind: 75, humidity: 85, iceLid: false },
        spoken:
          'Challenge Two! Two farmers spread wet grain on tarps. Farmer Lee puts hers in a wide thin layer on a breezy dry hillside. Farmer Kai piles his in a thick heap inside a damp barn. Why does Lee’s grain dry ten times faster?',
        notes: [
          { kind: 'box', text: 'Challenge 2: Wide + Breezy + Dry vs. Thick + Damp Barn', color: 'yellow' },
        ],
        question: {
          prompt: 'Which THREE factors all work in Farmer Lee’s favor?',
          waitSeconds: 8,
          options: [
            { id: 'a', label: 'Higher humidity, zero wind, smaller surface', isCorrect: false },
            { id: 'b', label: 'Larger surface area, stronger wind, lower humidity', isCorrect: true },
            { id: 'c', label: 'Boiling temperature, dark room, thick pile', isCorrect: false },
          ],
          answerSpoken:
            'Nailed it! Spreading it thin boosts surface area, the hillside breeze blows away water vapor, and dry low-humidity air eagerly accepts new vapor molecules!',
          boardAnswer: 'Challenge 2: Surface Area ↑ + Wind ↑ + Humidity ↓ = Fast Drying!',
        },
      },
    ],
  },
  {
    id: 'summary',
    templateStep: '8. Summary',
    title: 'Concept Map & Central Answer',
    duration: '3 min',
    scene: 'concept-map',
    beats: [
      {
        id: 'sum-1',
        clearBoard: true,
        sceneState: { step: 1 },
        spoken:
          'Let us answer our central question from the start! Where did that vanishing puddle on Aquaria’s pier go? Solar heat gave surface water molecules enough energy to escape as invisible gaseous water vapor, cooling the remaining puddle as they left.',
        notes: [
          { kind: 'heading', text: 'Grand Summary: Answering Our Question', color: 'yellow' },
          { kind: 'bullet', text: '1. Sun heats puddle -> Evaporation (invisible H₂O gas)', color: 'coral' },
        ],
      },
      {
        id: 'sum-2',
        clearBoard: false,
        sceneState: { step: 2 },
        spoken:
          'Winds carried that vapor up to cool Cloudspire Peak, where it condensed into liquid cloud droplets and fell as fresh rain—leaving ocean salt behind and refilling Aquaria’s precious tiny share of surface freshwater. Look at our completed chalk concept map on the right!',
        notes: [
          { kind: 'bullet', text: '2. Cool sky -> Condensation (clouds) -> Precipitation', color: 'cyan' },
          { kind: 'bullet', text: '3. Only <1% of water is accessible freshwater!', color: 'mint' },
          { kind: 'box', text: 'Solid ⇄ Liquid ⇄ Gas (powered by Solar Heat & Gravity)', color: 'yellow' },
        ],
      },
    ],
  },
  {
    id: 'water-lessons',
    templateStep: '8B. Reflection',
    title: 'What Each State of Water Can Teach Us',
    duration: '3 min',
    scene: 'molecules-states',
    beats: [
      {
        id: 'lesson-ice',
        clearBoard: true,
        sceneState: { mode: 'solid' },
        spoken: 'Ice keeps its shape because its molecules vibrate around fixed positions. Think of that as a reminder to stand firm when something matters. If a friend pressures you to copy homework, you can stick to your decision to do your own work.',
        notes: [
          { kind: 'heading', text: 'Ice: Stand firm when it matters', color: 'cyan' },
          { kind: 'bullet', text: 'Ice holds its shape. Stick to a value you believe in.', color: 'white' },
        ],
      },
      {
        id: 'lesson-liquid',
        clearBoard: true,
        sceneState: { mode: 'liquid' },
        spoken: 'Liquid water flows around a rock in a stream because its molecules can move past each other. We can adapt our approach, too. If a drawing does not help you solve a maths problem, try a table. Your goal stays the same even when your method changes.',
        notes: [
          { kind: 'heading', text: 'Liquid water: Adapt your approach', color: 'cyan' },
          { kind: 'bullet', text: 'Water flows around obstacles. Try another way to reach your goal.', color: 'white' },
        ],
      },
      {
        id: 'lesson-vapor',
        clearBoard: true,
        sceneState: { mode: 'overview' },
        spoken: 'Water vapor is invisible, but you can see what it does when droplets form on the outside of a cold glass. That is a reminder to look for clues when progress is hard to see. If you practise reading a little every day, try rereading the same paragraph after a week to notice what got easier.',
        notes: [
          { kind: 'heading', text: 'Water vapor: Look for signs of progress', color: 'cyan' },
          { kind: 'bullet', text: 'Look for the effects of changes you cannot see directly.', color: 'white' },
        ],
      },
      {
        id: 'lesson-reflect',
        clearBoard: true,
        sceneState: { mode: 'overview' },
        spoken: 'Ice, liquid water, and vapor are all made of the same water molecules. We can change how we handle a situation while holding on to what matters to us. Think of one situation this week. Where could you stand firm, try a different approach, or look for a sign of progress?',
        notes: [
          { kind: 'heading', text: 'Which lesson could you use this week?', color: 'yellow' },
          { kind: 'bullet', text: 'Pick one situation and explain what you would do.', color: 'mint' },
        ],
      },
    ],
  },
  {
    id: 'assessment',
    templateStep: '9. Exit Ticket',
    title: 'Exit Ticket & Next Mystery',
    duration: '4 min',
    scene: 'aquaria-map',
    beats: [
      {
        id: 'exit-1',
        clearBoard: true,
        sceneState: { activeZone: 'cloudspire', showPath: true, weather: 'rain' },
        spoken:
          'Time for your Exit Ticket before Captain Droplet signs off! First, try applying condensation to something you might have seen yourself. Your glasses fog as you step out of a cool room into warm, humid air.',
        notes: [
          { kind: 'heading', text: 'Exit Ticket & Next Teaser', color: 'yellow' },
        ],
        question: {
          prompt: 'Why do cool glasses fog when you step into warm, humid air?',
          selfPaced: true,
          waitSeconds: 0,
          options: [
            { id: 'a', label: 'Water vapor in the humid air condenses on the cool lenses', isCorrect: true },
            { id: 'b', label: 'Water inside the lenses leaks onto their surface', isCorrect: false },
            { id: 'c', label: 'The cool lenses freeze the surrounding air into ice', isCorrect: false },
          ],
          answerSpoken:
            'The lenses cool the humid air next to them. Some invisible water vapor condenses into tiny liquid droplets on the lenses, scattering light and making them look foggy.',
          boardAnswer: 'Exit 1 ✓: Humid air + cool lenses = liquid droplets',
        },
      },
      {
        id: 'exit-2',
        clearBoard: false,
        sceneState: { activeZone: 'valley', showPath: true, weather: 'sunny' },
        spoken:
          'Final Exit Question: What happens to the temperature of your wet hand when you blow air across it, and why?',
        notes: [
          { kind: 'box', text: 'Exit 2: Blowing across a wet hand...', color: 'cyan' },
        ],
        question: {
          prompt: 'Blowing air across a wet hand makes it feel cooler because...',
          waitSeconds: 8,
          options: [
            { id: 'a', label: 'Wind slows evaporation and traps heat in your skin', isCorrect: false },
            { id: 'b', label: 'Wind speeds evaporation, removing high-energy molecules & heat', isCorrect: true },
            { id: 'c', label: 'Water freezes on contact with moving air', isCorrect: false },
          ],
          answerSpoken:
            'Ten out of ten! Wind sweeps away humid air, speeds up evaporation, and those escaping high-energy molecules carry heat away from your hand!',
          boardAnswer: 'Exit 2 ✓: Wind ↑ -> Evaporation ↑ -> Cooling Effect ↑',
        },
      },
      {
        id: 'exit-3',
        clearBoard: false,
        sceneState: { activeZone: 'bay', showPath: true, weather: 'rain' },
        spoken:
          'Bonus Final Exit Question! What proves that salty ocean water converts into fresh rainwater without carrying salt up into clouds?',
        notes: [
          { kind: 'box', text: 'Exit 3: How does salty sea become fresh rain?', color: 'mint' },
        ],
        question: {
          prompt: 'Which observation proves water physically converts from liquid to pure gas vapor and back?',
          waitSeconds: 8,
          rewardLabel: 'Grand Hydrologist Star (+150 Drops)',
          options: [
            { id: 'a', label: 'Evaporating saltwater under a cool lid leaves salt behind & yields pure fresh drops', isCorrect: true },
            { id: 'b', label: 'Rainwater tastes just as salty as ocean water', isCorrect: false },
            { id: 'c', label: 'Salt molecules evaporate faster than water molecules', isCorrect: false },
          ],
          answerSpoken:
            'Bravo! Only pure H-two-O converts into vapor gas, leaving dissolved salt behind and condensing into fresh liquid drops—nature’s own desalination cycle!',
          boardAnswer: 'Exit 3 ✓: Evaporation leaves salt behind -> Pure condensed rain!',
        },
      },
      {
        id: 'exit-teaser',
        clearBoard: false,
        sceneState: { activeZone: 'glacier', showPath: true, weather: 'sunny' },
        spoken:
          'Tonight at home, try putting warm water in a glass covered with a saucer holding an ice cube—watch your own mini rainstorm form! And here is a teaser for our next lecture: almost every solid sinks in its own liquid... so why does solid ICE float on liquid water, and what would happen to Earth’s oceans if it sank? See you next time!',
        notes: [
          { kind: 'bullet', text: 'Home Lab: Warm jar + Ice saucer = Mini Rainstorm!', color: 'mint' },
          { kind: 'box', text: 'NEXT LECTURE TEASER: Why does solid ice FLOAT on liquid water?', color: 'yellow' },
        ],
      },
    ],
  },
];

export const EXPLORER_BADGES = [
  { id: 'ice-scout', icon: '🧊', name: 'Ice Crystal Scout', minPoints: 100, desc: 'Answered your first science check!' },
  { id: 'vapor-detective', icon: '💨', name: 'Vapor Detective', minPoints: 300, desc: 'Distinguished invisible gas from mist!' },
  { id: 'lab-alchemist', icon: '🔬', name: 'Lab Alchemist', minPoints: 550, desc: 'Mastered evaporation rate & cooling!' },
  { id: 'ocean-mapper', icon: '🌍', name: '71% Ocean Mapper', minPoints: 800, desc: 'Verified Earth’s 71% water proof!' },
  { id: 'cycle-guardian', icon: '♻️', name: 'Cycle Conservationist', minPoints: 1050, desc: 'Proved water converts & is conserved!' },
  { id: 'grand-hydrologist', icon: '🏆', name: 'Grand Hydrologist', minPoints: 1300, desc: 'Completed the Aquaria Expedition!' },
];

export const STUDENT_HANDOUT = {
  experiments: [
    {
      title: 'At-Home Mini Rainstorm (Cloud-in-a-Glass)',
      materials: 'Clear glass jar, warm tap water, metal/ceramic saucer, 3–4 ice cubes',
      steps: [
        'Pour ~4 cm of warm (not boiling) tap water into the jar.',
        'Cover the mouth of the jar with the saucer and place ice cubes on top.',
        'Watch for 3–5 minutes: invisible water vapor rises, cools under the icy saucer, condenses into droplets, and drips back down as mini rain!',
      ],
    },
  ],
  answerKey: [
    'Context Q1: White cloud above a kettle is tiny condensed LIQUID water droplets (true water vapor gas is invisible).',
    'Context Q2: Water molecules are conserved; they escape into the air as invisible gas.',
    'History Check: Pierre Perrault measured 3 years of rainfall on the Seine basin and proved rain was ~6× the river flow.',
    'Chunk 1 Particle Check: Melting loosens crystal bonds so H₂O molecules slide freely while staying H₂O.',
    'Chunk 1 Stove Check: Bottom heat creates rising convection currents that carry energetic molecules to the open surface where they escape as vapor.',
    'Chunk 1 Latent Heat Check: During melting (0°C, 334 J/g) and boiling (100°C, 2,260 J/g), added heat breaks molecular bonds so temperature stays flat.',
    'Chunk 1 Check: Bubbles inside boiling water at 100°C are pure gaseous H₂O (water vapor).',
    'Chunk 2 Wind Check: Wind blows away the humid vapor blanket above water, speeding up evaporation.',
    'Chunk 2 Check: Stepping out of a warm pool cools you via evaporative cooling—escaping fast molecules carry heat from your skin.',
    'Chunk 3 Cycle Conservation Proof: An airtight 100 g water terrarium still weighs 100 g after evaporation and condensation—water converts states and mass is conserved.',
    'Chunk 3 71% Earth Proof: Satellite mapping shows 361M km² ocean ÷ 510M km² total Earth = 70.8% (~71% water, ~29% land).',
    'Chunk 3 Check: Less than 0.03% (less than 1 tablespoon in 100 buckets) of Earth’s water is easily accessible liquid surface freshwater.',
    'Active Practice 1: Shallow warm tray + cool shaded lid maximizes evaporation + condensation yield.',
    'Active Practice 2: Larger surface area + stronger wind + lower humidity = faster evaporation.',
    'Exit Ticket 1: Cool lenses cause water vapor in humid air to condense into tiny liquid droplets.',
    'Exit Ticket 2: Wind speeds up evaporation, carrying away high-energy molecules and cooling the skin.',
    'Exit Ticket 3: Evaporating saltwater under a cool lid leaves salt behind and yields fresh condensed water.',
  ],
};

export const EXAM_CONNECTION = {
  title: 'Where this fits in NEET & JEE',
  takeaway: 'You saw that ice can absorb heat while melting at a steady temperature. That idea carries into entrance-exam physics as latent heat.',
  mappings: [
    { exam: 'NEET UG', topic: 'Physics, Unit 7: Properties of Solids and Liquids. Change of state, latent heat and calorimetry.', source: 'https://www.nta.ac.in/Download/Notice/Notice_20260108180635.pdf', year: 2026 },
    { exam: 'JEE Main', topic: 'Physics, Unit 7: Properties of Solids and Liquids. Change of state, latent heat, calorimetry and heat transfer.', source: 'https://jeemain.nta.nic.in/document/syllabus-2027/', year: 2027 },
    { exam: 'JEE Advanced', topic: 'Thermal Physics. Calorimetry and latent heat can be combined in a heat-balance problem.', source: 'https://jeeadv.ac.in/documents/IBEnglish_2026.pdf', year: 2026 },
  ],
  challenges: [
    { label: 'Foundation', prompt: 'Why does ice stay at 0°C while it melts at normal pressure, even as it absorbs heat?', answer: 'The added energy changes solid ice into liquid water. The temperature stays steady while both phases coexist in equilibrium.' },
    { label: 'NEET / JEE Main practice', prompt: 'How much heat melts 20 g of ice already at 0°C? Use a latent heat of fusion of 334 J/g.', answer: 'Q = mL = 20 × 334 = 6,680 J, or 6.68 kJ.' },
    { label: 'JEE Advanced stretch', prompt: 'Mix 100 g of water at 10°C with 20 g of ice at 0°C in an insulated cup of negligible heat capacity. How much ice remains? Use 4.2 J/(g·°C) and 334 J/g.', answer: 'Cooling the water to 0°C releases 4,200 J. That melts about 12.6 g of ice, so about 7.4 g remains at 0°C.' },
  ],
};
