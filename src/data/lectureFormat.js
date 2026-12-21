const subjectProfiles = {
  Science: 'Integrated Science. Begin with an everyday observation, use evidence before introducing a model, and draw an apparatus or before-and-after view.',
  Physics: 'Begin with a prediction, explain the model with labeled physical diagrams, then derive or apply equations. State units, axes, and sign conventions where relevant.',
  Chemistry: 'Connect observable changes to particle models and, when appropriate, symbolic equations. Label the apparatus and explain what students should observe.',
  Biology: 'Connect structure to function and explain processes through labeled structures, pathways, or cycles.',
  Maths: 'Explain why the method works, then move from a worked example to guided practice and a fresh independent problem. Use graphs or geometry where they clarify the reasoning.',
  'Social science': 'Anchor the topic in context and evidence, include relevant perspectives, and use annotated maps or timelines when useful.',
};

export const subjects = Object.keys(subjectProfiles);
export function teachingProfile({ subject, grade }) {
  const depth = grade <= 8
    ? 'Start with concrete examples, explain unfamiliar words at first use, and use diagrams with a few clear labels.'
    : grade <= 10
      ? 'Connect observations to formal definitions, models, equations, and multi-step questions as appropriate.'
      : 'State assumptions, derive or justify relationships where appropriate, and move between diagrams, algebra, and unfamiliar problems.';
  return `Subject approach: ${subjectProfiles[subject]}\nTeach at Standard ${grade}. ${depth}`;
}

export const lectureInstructions = `Write an accurate, age-appropriate classroom lecture as a JSON object using this shape:
{"title":"...","objectives":["..."],"vocabulary":[{"term":"...","def":"...","wordMeaning":"...","example":"...","recall":"..."}],"chapters":[{"title":"...","minutes":3,"beats":[{"spoken":"Natural spoken narration","notes":["Short chalkboard point"],"visual":{"kind":"sequence","items":["First step","Second step"]},"question":{"prompt":"...","options":["...","...","..."],"correctIndex":0,"explanation":"..."}}]}],"activity":{"title":"...","materials":"...","steps":["..."]}}
Teach each important unfamiliar term at its first use in the spoken lesson. In the same beat, say the term, unpack a meaningful root, prefix or suffix or explain its historical origin where confident, give the accurate subject meaning, and connect it to a familiar example. If the history is uncertain, explain the word's meaningful parts or a related plain-English word. Never invent or overstate an origin, and distinguish a memory clue from the technical definition. Put a short word clue on the blackboard. Revisit representative terms later with a question that asks learners to recognize the concept in a new example or explain how the word helps them remember it. Include the same word clue, example and a self-check question in each vocabulary entry. Example: sediment is the solid material that settles at the bottom; sedimentation is the process of particles settling. Watch muddy water standing in a jar. Ask: Which word names the settled layer, and which names how it formed? Apply this approach to science and social science.
Build toward independent problem-solving for the requested topic and standard. First model an original worked example with a useful diagram or representation, explain how to choose the method, and check the result. Next give a guided problem with fewer hints. End with a genuinely new situation in which the learner must select and justify an approach before seeing the answer. For calculation topics show reasoning, units and a reasonableness check where appropriate. For other topics use evidence to explain or predict what happens. Match the challenge to the standard and the scope in the supplied notes. Use original problems when preparing learners for a named exam or book.
Use 5-9 chapters covering an opening puzzle, evidence and explanation, application, reflection and an exit ticket. Give each chapter 1-4 beats. Match chapter minutes to the requested total, including thinking and activity time. Include at least two multiple-choice checks with plausible distractors and explanatory feedback. Omit question on other beats.
Plan at least three topic-specific animated diagrams across the lecture, particularly for the main explanation and its application. Each visual uses kind sequence, cycle, timeline, cause-effect, or comparison, with 2-4 concrete labels under 40 characters each. The player animates them in order while the narration plays, so introduce each label in that same order in the spoken text. Use a sequence for a process, a cycle for a repeating process, a timeline for historical events, cause-effect for a supported causal chain, and comparison for contrasting cases. Omit visuals where they would reveal an answer before the learner responds. Never generate code, SVG, HTML, or image URLs.
Use at least one classroom illustration with numbered callouts, and aim for two or three in a multi-concept lesson. Draw the actual apparatus, structure, geometry, or model with recognizable silhouettes and meaningful proportions. Use distinct before/after panels or an enlarged detail when the lesson depends on comparing two views. Label axes and units on quantitative figures and avoid implying scale where none is given. Use arrows only for meaningful direction such as movement, force, or flow. Write a question or observation in the caption that directs attention to specific visual evidence. In narration, point to callouts by number and explain their significance.
Illustration format: {"kind":"illustration","title":"Muddy water after settling","caption":"Compare the settled layer with the clearer water above it.","shapes":[{"kind":"polyline","points":[{"x":105,"y":35},{"x":120,"y":195},{"x":275,"y":195},{"x":290,"y":35}],"color":"white"},{"kind":"polygon","points":[{"x":111,"y":96},{"x":284,"y":96},{"x":275,"y":195},{"x":120,"y":195}],"color":"cyan","fill":true},{"kind":"polygon","points":[{"x":118,"y":171},{"x":277,"y":171},{"x":275,"y":195},{"x":120,"y":195}],"color":"yellow","fill":true}],"callouts":[{"x":160,"y":120,"label":"Clearer water","detail":"Fewer suspended particles remain near the top."},{"x":238,"y":182,"label":"Sediment","detail":"Solid particles have settled into a layer under gravity."}]}. The 400 by 240 canvas supports box and ellipse (x,y,w,h), line and arrow (x,y,toX,toY), curve (x,y,controlX,controlY,toX,toY), polygon and polyline (points as [{x,y},...]), and label (x,y,text, optional align of start, middle or end). Use 3–36 shapes. Colors are white, cyan, mint or yellow. Use dashed:true for guide lines and fill:true for a shaded region. Keep inline labels for headings, axis units or short symbols. Put component names and explanations in 2–6 callouts, anchored at the actual depicted parts, at least 24 units apart and 14 units from every edge. The app places their explanations below the drawing, so do not duplicate them in shapes. Order the shapes and callouts to match the narration. Never return raw SVG or code.
For science, distinguish observations from explanations. For social science, use context, evidence, and relevant perspectives. Avoid invented sources, statistics, and dates. Give most teaching beats 3–5 short blackboard lines that stand on their own. Include the central idea, one definition or relationship, and a concrete observation, worked step, or takeaway as relevant. For calculations, write the setup, key working, and result on separate lines. For a question beat, use fewer lines when helpful and save the answer for the explanation. Avoid simply transcribing the narration. Keep narration conversational, with under 4,000 characters per spoken segment or answer. Include a classroom activity. Return JSON only.`;

function check(condition, field) {
  if (!condition) throw new Error(`Invalid lecture data at ${field}.`);
}

function string(value, field) {
  check(typeof value === 'string' && value.trim() && value.length <= 18000, field);
  return value.trim();
}

function list(value, field, min, max, parse) {
  check(Array.isArray(value) && value.length >= min && value.length <= max, field);
  return value.map((item, index) => parse(item, `${field}[${index}]`));
}

function illustration(visual, path) {
  function coordinate(value, max, field) {
    check(Number.isFinite(value) && value >= 0 && value <= max, field);
    return value;
  }
  const shapes = list(visual.shapes, `${path}.shapes`, 3, 36, (shape, field) => {
    check(shape && ['box', 'ellipse', 'line', 'arrow', 'label', 'curve', 'polygon', 'polyline'].includes(shape.kind), field);
    const requestedColor = typeof shape.color === 'string' ? shape.color.trim().toLowerCase() : '';
    const fallbackColor = shape.kind === 'arrow' ? 'cyan' : shape.fill === true ? 'mint' : 'white';
    const color = ['white', 'cyan', 'mint', 'yellow'].includes(requestedColor) ? requestedColor : fallbackColor;
    const appearance = { kind: shape.kind, color, dashed: shape.dashed === true, fill: shape.fill === true };
    if (shape.kind === 'polygon' || shape.kind === 'polyline') {
      const points = list(shape.points, `${field}.points`, shape.kind === 'polygon' ? 3 : 2, 18, (point, pointPath) => ({
        x: coordinate(point?.x, 400, `${pointPath}.x`),
        y: coordinate(point?.y, 240, `${pointPath}.y`),
      }));
      return { ...appearance, points };
    }
    const x = coordinate(shape.x, 400, `${field}.x`);
    const y = coordinate(shape.y, 240, `${field}.y`);
    const base = { ...appearance, x, y };
    if (shape.kind === 'label') {
      const align = shape.align ?? 'start';
      check(['start', 'middle', 'end'].includes(align), `${field}.align`);
      return { ...base, align, text: string(shape.text, `${field}.text`) };
    }
    if (shape.kind === 'curve') {
      return {
        ...base,
        controlX: coordinate(shape.controlX, 400, field), controlY: coordinate(shape.controlY, 240, field),
        toX: coordinate(shape.toX, 400, field), toY: coordinate(shape.toY, 240, field),
      };
    }
    if (shape.kind === 'line' || shape.kind === 'arrow') {
      return { ...base, toX: coordinate(shape.toX, 400, field), toY: coordinate(shape.toY, 240, field) };
    }
    return { ...base, w: coordinate(shape.w, 400 - x, field), h: coordinate(shape.h, 240 - y, field) };
  });
  const caption = visual.caption == null ? undefined : string(visual.caption, `${path}.caption`);
  const callouts = visual.callouts == null ? [] : list(visual.callouts, `${path}.callouts`, 2, 6, (item, field) => {
    const x = coordinate(item?.x, 386, `${field}.x`);
    const y = coordinate(item?.y, 226, `${field}.y`);
    check(x >= 14 && y >= 14, `${field}.position`);
    const label = string(item?.label, `${field}.label`);
    const detail = string(item?.detail, `${field}.detail`);
    check(label.length <= 65 && detail.length <= 240, `${field}.length`);
    return { x, y, label, detail };
  });
  check(shapes.some(shape => shape.kind !== 'label') && (callouts.length || shapes.some(shape => shape.kind === 'label')), path);
  check(callouts.every((item, index) => callouts.slice(0, index).every(other =>
    Math.hypot(item.x - other.x, item.y - other.y) >= 24)), `${path}.callouts.spacing`);
  return { kind: 'illustration', title: string(visual.title, `${path}.title`), caption, shapes, callouts };
}

function mathsDiagram(visual, path) {
  const isBar = visual.kind === 'bar-model';
  const title = string(visual.title, path + '.title');
  const caption = string(visual.caption, path + '.caption');
  const unit = string(visual.unit, path + '.unit');
  check(unit.length <= 20, path + '.unit');
  const entries = list(visual.entries, path + '.entries', 2, isBar ? 4 : 5, (item, field) => {
    const label = string(item?.label, field + '.label');
    const value = item?.value;
    check(label.length <= 55 && Number.isFinite(value) && Math.abs(value) <= 1e12 &&
      (!isBar || value >= 0), field);
    return { label, value };
  });
  const values = entries.map(entry => entry.value);
  const min = isBar ? 0 : Math.min(...values);
  const max = Math.max(...values);
  check(max > min, path + '.entries.range');
  const xFor = value => 36 + (value - min) / (max - min) * 328;
  const shapes = [];
  const callouts = [];
  const colors = ['cyan', 'mint', 'yellow', 'white'];

  if (!isBar) shapes.push({ kind: 'line', x: 22, y: 119, toX: 378, toY: 119, color: 'white' });
  entries.forEach(({ value, label }, index) => {
    const x = xFor(value);
    const y = isBar ? 41 + index * 51 : [94, 144, 66, 172, 38][index];
    const color = colors[index % colors.length];
    if (isBar) {
      if (value > 0) shapes.push({ kind: 'box', x: 36, y: y - 10, w: x - 36, h: 20, color, fill: true });
      shapes.push({ kind: 'line', x, y: y - 14, toX: x, toY: y + 14, color });
    } else {
      shapes.push({ kind: 'line', x, y: 111, toX: x, toY: 127, color });
      shapes.push({ kind: 'line', x, y: 119, toX: x, toY: y, color, dashed: true });
    }
    callouts.push({ x, y, label, detail: unit === 'unitless' ? String(value) : value + ' ' + unit });
  });
  return { kind: 'illustration', title, caption, shapes, callouts };
}

export function buildLecture(raw, { subject, grade }, { requireTeachingDetails = false } = {}) {
  check(raw && typeof raw === 'object', 'lecture');
  const answerKey = [];
  const chapters = list(raw.chapters, 'chapters', 1, 12, (chapter, path) => {
    check(chapter && Number.isInteger(chapter.minutes) && chapter.minutes >= 1 && chapter.minutes <= 120, `${path}.minutes`);
    return {
      id: path,
      templateStep: string(chapter.title, `${path}.title`),
      title: chapter.title.trim(),
      cases: chapter.cases == null ? undefined : list(chapter.cases, path + '.cases', 1, 3, string),
      duration: `${chapter.minutes} min`,
      scene: 'generated',
      beats: list(chapter.beats, `${path}.beats`, 1, 6, (beat, id) => {
        check(beat && typeof beat === 'object', id);
        const notes = list(beat.notes, `${id}.notes`, 1, 6, string);
        let question;
        if (beat.question != null) {
          const q = beat.question;
          const options = list(q.options, `${id}.question.options`, 2, 5, string);
          check(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < options.length, `${id}.question.correctIndex`);
          const prompt = string(q.prompt, `${id}.question.prompt`);
          const explanation = string(q.explanation, `${id}.question.explanation`);
          answerKey.push(`${prompt} ${options[q.correctIndex]}. ${explanation}`);
          question = {
            prompt, selfPaced: true, waitSeconds: 0,
            options: options.map((label, i) => ({ id: String(i), label, isCorrect: i === q.correctIndex })),
            answerSpoken: explanation, boardAnswer: options[q.correctIndex],
          };
        }
        let visual;
        if (beat.visual != null) {
          const { kind, items } = beat.visual;
          if (['bar-model', 'number-line'].includes(kind)) {
            visual = mathsDiagram(beat.visual, id + '.visual');
          } else if (kind === 'illustration') {
            visual = illustration(beat.visual, `${id}.visual`);
          } else {
            check(['sequence', 'timeline', 'comparison', 'cycle', 'cause-effect'].includes(kind), `${id}.visual.kind`);
            visual = { kind, items: list(items, `${id}.visual.items`, 2, 4, string) };
          }
        }
        return {
          id, clearBoard: true,
          spoken: string(beat.spoken, `${id}.spoken`),
          notes: notes.map(text => ({ kind: 'bullet', color: 'white', text })),
          sceneState: { visual, title: chapter.title }, question,
        };
      }),
    };
  });
  if (requireTeachingDetails) {
    const visuals = chapters.flatMap(chapter => chapter.beats.map(beat => beat.sceneState.visual)).filter(Boolean);
    check(visuals.some(visual => visual.kind === 'illustration' && visual.caption && visual.callouts.length >= 2),
      'classroom illustration with caption and numbered callouts');
  }
  const activity = raw.activity;
  check(activity && typeof activity === 'object', 'activity');
  return {
    FRONT_MATTER: {
      title: string(raw.title, 'title'),
      subtitle: subject, audience: `Grade ${grade}`, prerequisites: [],
      objectives: list(raw.objectives, 'objectives', 1, 8, string).map((text, id) => ({ id, verb: '', text })),
      vocabulary: list(raw.vocabulary, 'vocabulary', requireTeachingDetails ? 1 : 0, 16, (item, path) => ({
        term: string(item?.term, `${path}.term`), def: string(item?.def, `${path}.def`),
        wordMeaning: requireTeachingDetails || item.wordMeaning != null ? string(item.wordMeaning, `${path}.wordMeaning`) : undefined,
        example: requireTeachingDetails || item.example != null ? string(item.example, `${path}.example`) : undefined,
        recall: requireTeachingDetails || item.recall != null ? string(item.recall, `${path}.recall`) : undefined,
      })),
    },
    LECTURE_CHAPTERS: chapters,
    STUDENT_HANDOUT: {
      answerKey,
      experiments: [{
        title: string(activity.title, 'activity.title'), materials: string(activity.materials, 'activity.materials'),
        steps: list(activity.steps, 'activity.steps', 1, 10, string),
      }],
    },
  };
}

export function validateRequest(input) {
  const topic = string(input?.topic, 'topic');
  const { subject, grade, minutes } = input;
  const notes = typeof input.notes === 'string' ? input.notes.trim() : '';
  check(topic.length <= 200 && notes.length <= 8000, 'topic or source notes length');
  check(subjects.includes(subject), 'subject');
  check(Number.isInteger(grade) && grade >= 1 && grade <= 12, 'grade');
  check(Number.isInteger(minutes) && minutes >= 5 && minutes <= 90, 'duration');
  return { topic, subject, grade, minutes, notes };
}
