import { buildLecture, teachingProfile } from '../src/data/lectureFormat.js';

const planInstructions = `Plan an original maths lesson for the requested standard and topic. Return JSON only:
{"title":"...","objectives":["..."],"vocabulary":[{"term":"...","def":"...","wordMeaning":"...","example":"...","recall":"..."}],"activity":{"title":"...","materials":"...","steps":["..."]},"chapters":[{"title":"...","minutes":5,"cases":["Distinct kind of problem or decision"]}]}
Use the requested chapter count and allocate exactly the requested minutes, including time to think, solve and discuss. Give each chapter 1 to 3 distinct cases. A case names what changes the reasoning, such as a different unknown, boundary case, representation, or common trap. Plan all curriculum-relevant case families that fit. Merge closely related cases in a short lesson and keep challenge cases in longer lessons when they fit. For a broad topic group related cases and reserve the final chapter for an unfamiliar mixed problem. Use grade and source notes to set the scope. Progress from a relatable puzzle and worked example through guided practice to independent application. Finish with a brief activity. Include 1 to 6 vocabulary entries with a reliable word origin or a plain-language memory clue when the origin is uncertain.
For example, a sufficiently broad profit and loss lesson may distinguish profit, loss and break-even, choose the correct percentage base, work backwards to a missing price, include expenses, handle marked price and discounts, combine transactions, and investigate equal selling prices. Only include cases appropriate to the level and scope.`;

const chapterInstructions = `Write only the assigned chapter of an original maths lesson. Return JSON only:
{"beats":[{"spoken":"...","notes":["..."],"visual":{"kind":"bar-model","title":"...","caption":"...","unit":"INR","entries":[{"label":"Cost price","value":200},{"label":"Selling price","value":250}]},"question":{"prompt":"...","options":["...","...","..."],"correctIndex":0,"explanation":"..."}}]}
Return exactly one beat per assigned case in the given order. Each beat gives a concrete original problem, explains why the method works, and shows the key steps and a quick check. On quiz beats let students try first and move the answer and reasoning into the feedback. Start the first chapter with a relatable puzzle. Teach new mathematical terms at first use with the meaning and a reliable origin or memory clue. Give 2 to 5 short chalkboard lines. Use 60 to 130 words of narration per beat. When a mental shortcut fits, demonstrate and justify it. Say when it works and give a contrast or common mistake. If no faithful shortcut fits, give an estimation or checking technique. Use familiar situations and occasional prediction challenges.
Use a meaningful diagram matched to the mathematics for at least one beat per chapter. The app draws bar-model entries as proportional bars with a zero baseline (2-4 non-negative values, at least one positive), and number-line entries as scaled points (2-5 values with at least two distinct values). Both use the schema shown above with unit "unitless" for bare numbers. Prefer a number line for signed numbers, or an illustration for geometry, graphs or constructions. Illustration: {"kind":"illustration","title":"...","caption":"...","shapes":[{"kind":"line","x":35,"y":185,"toX":340,"toY":185,"color":"white"}],"callouts":[{"x":55,"y":175,"label":"...","detail":"..."}]}. Use a 400 by 240 canvas. Shapes support line or arrow (x,y,toX,toY), box or ellipse (x,y,w,h), polygon or polyline (points as [{x,y},...]), and label (x,y,text, optional align of start, middle or end). Use 3-36 shapes. Use color white, mint, cyan or yellow. Keep shapes inside the canvas and callouts 14 units from edges and 24 units apart. Include 2-6 callouts. Accurately label the mathematical relationships, units and axes. Refer to the visual in the narration and avoid revealing quiz answers in the drawing.
If quizRequired is true, include a question with plausible distractors and an explanation. When independentPractice is true, ask students to choose and justify a method in a fresh situation before showing feedback. Omit question or visual on beats where it adds no teaching value.`;

function validatePlan(plan, input, chapterCount) {
  const chapters = plan?.chapters;
  if (!Array.isArray(chapters) || chapters.length !== chapterCount) {
    throw new Error('the plan did not contain the requested chapter count');
  }
  const seen = new Set();
  for (const chapter of chapters) {
    if (!Array.isArray(chapter?.cases) || chapter.cases.length < 1 || chapter.cases.length > 3) {
      throw new Error('each chapter must list one to three problem types');
    }
    for (const label of chapter.cases) {
      const normalized = typeof label === 'string' ? label.trim().toLowerCase() : '';
      if (!normalized || normalized.length > 150 || seen.has(normalized)) {
        throw new Error('the plan needs distinct, concise problem types');
      }
      seen.add(normalized);
    }
  }
  const planningBeat = {
    spoken: 'Planning', notes: ['Planning'],
    visual: {
      kind: 'bar-model', title: 'Planning', caption: 'Planning', unit: 'unitless',
      entries: [{ label: 'First', value: 1 }, { label: 'Second', value: 2 }],
    },
  };
  buildLecture({ ...plan, chapters: chapters.map(chapter => ({ ...chapter, beats: [planningBeat] })) },
    input, { requireTeachingDetails: true });
  if (chapters.reduce((total, chapter) => total + chapter.minutes, 0) !== input.minutes) {
    throw new Error('the chapter minutes did not add up to the requested duration');
  }
  return plan;
}

export async function generateMaths(input, requestDraft) {
  const chapterCount = Math.min(8, Math.max(3, Math.ceil(input.minutes / 5)));
  const profile = teachingProfile(input);
  const plan = await requestDraft('maths lesson plan', profile + '\n' + planInstructions,
    { ...input, chapterCount }, 2400, draft => validatePlan(draft, input, chapterCount));
  const { chapters, ...overview } = plan;

  async function writeChapter(chapter, index) {
    const quizRequired = index >= chapters.length - 2;
    return requestDraft('maths chapter ' + (index + 1), profile + '\n' + chapterInstructions, {
      ...input,
      title: overview.title,
      vocabulary: overview.vocabulary,
      lessonSequence: chapters.map(item => ({ title: item.title, cases: item.cases })),
      chapter,
      position: index + 1,
      quizRequired,
      independentPractice: index === chapters.length - 1,
    }, 3600, draft => {
      if (!Array.isArray(draft?.beats) || draft.beats.length !== chapter.cases.length) {
        throw new Error('the chapter needs a beat for each planned problem type');
      }
      const written = { ...chapter, beats: draft.beats };
      const validated = buildLecture({ ...overview, chapters: [written] }, input, { requireTeachingDetails: true });
      if (quizRequired && !validated.LECTURE_CHAPTERS[0].beats.some(beat => beat.question)) {
        throw new Error('the chapter needs a practice question');
      }
      return written;
    });
  }

  const writtenChapters = [];
  for (let index = 0; index < chapters.length; index += 3) {
    const batch = await Promise.allSettled(chapters.slice(index, index + 3)
      .map((chapter, offset) => writeChapter(chapter, index + offset)));
    for (const result of batch) {
      if (result.status === 'rejected') throw result.reason;
      writtenChapters.push(result.value);
    }
  }
  return { ...overview, chapters: writtenChapters };
}
