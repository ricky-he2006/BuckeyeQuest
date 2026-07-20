import type {
  AppData,
  GameDefinition,
  ScheduleBlock,
  Scenario,
  Student,
  Teacher,
  TermPlan,
} from "./types";

const defaultBlocks: ScheduleBlock[] = [
  {
    id: "b1",
    day: "MON",
    start: "8:00",
    end: "8:20",
    subject: "Morning",
    title: "Welcome & morning meeting",
    type: "transition",
    objective: "Set a goal for the day.",
  },
  {
    id: "b2",
    day: "MON",
    start: "8:20",
    end: "9:10",
    subject: "Reading",
    title: "Find the Main Idea",
    type: "lesson",
    objective: "Identify the main idea and one supporting detail.",
  },
  {
    id: "b3",
    day: "MON",
    start: "9:10",
    end: "10:00",
    subject: "Math",
    title: "Number sense workshop",
    type: "lesson",
    objective: "Explain a strategy using models and words.",
  },
  {
    id: "b4",
    day: "MON",
    start: "10:00",
    end: "10:20",
    subject: "Recess",
    title: "Outdoor recess",
    type: "recess",
    objective: "Move, play, and reset.",
  },
  {
    id: "b5",
    day: "MON",
    start: "10:20",
    end: "11:10",
    subject: "Science",
    title: "Weather Watchers",
    type: "lesson",
    objective: "Use observations to identify a weather pattern.",
  },
  {
    id: "b6",
    day: "MON",
    start: "11:10",
    end: "11:50",
    subject: "History",
    title: "A Room of Their Own",
    type: "lesson",
    objective: "Connect a choice to community change.",
  },
  {
    id: "b7",
    day: "MON",
    start: "11:50",
    end: "12:30",
    subject: "Lunch",
    title: "Lunch & community time",
    type: "lunch",
    objective: "Practice conversation and belonging.",
  },
  {
    id: "b8",
    day: "MON",
    start: "12:30",
    end: "1:20",
    subject: "Creative Lab",
    title: "Make an evidence poster",
    type: "lesson",
    objective: "Communicate one idea with words and images.",
  },
  {
    id: "b9",
    day: "MON",
    start: "1:20",
    end: "2:10",
    subject: "Choice Lab",
    title: "Reflection circle",
    type: "lesson",
    objective: "Explain what you would try next.",
  },
  {
    id: "b10",
    day: "MON",
    start: "2:10",
    end: "3:00",
    subject: "Closing",
    title: "Pack up & exit reflection",
    type: "transition",
    objective: "Name one thing you learned.",
  },
];

export const defaultTermPlan: TermPlan = {
  termStart: "2026-08-24",
  termEnd: "2027-06-04",
  generatedAt: "2026-07-18T12:00:00.000Z",
  weeks: Array.from({ length: 41 }, (_, index) => ({
    weekNumber: index + 1,
    theme: [
      "Build classroom community",
      "Readers notice patterns",
      "Mathematicians explain thinking",
      "Scientists observe change",
      "Communities make choices",
    ][index % 5],
    focus: "Grade-appropriate practice, reflection, and evidence.",
  })),
  blocks: ["MON", "TUE", "WED", "THU", "FRI"].flatMap((day) =>
    defaultBlocks.map((block) => ({ ...block, id: `${day}-${block.id}`, day })),
  ),
};

const gradeSchedule: Record<
  string,
  Record<string, { title: string; objective: string }>
> = {
  "1st": {
    Reading: {
      title: "Picture walk & retell",
      objective: "Retell a story using pictures and sequence words.",
    },
    Math: {
      title: "Count, compare & build",
      objective: "Count objects and explain which group has more.",
    },
    Science: {
      title: "What is weather?",
      objective: "Name and observe today’s weather.",
    },
    History: {
      title: "My classroom community",
      objective: "Describe how people help our classroom.",
    },
    "Creative Lab": {
      title: "Draw what you noticed",
      objective: "Show an idea with a picture and one sentence.",
    },
    "Choice Lab": {
      title: "Tell what you noticed",
      objective: "Share one observation with a partner.",
    },
  },
  "2nd": {
    Reading: {
      title: "Beginning, middle, end",
      objective: "Describe the important parts of a story.",
    },
    Math: {
      title: "Add & subtract strategies",
      objective: "Show an addition or subtraction strategy with a model.",
    },
    Science: {
      title: "Weather patterns",
      objective: "Compare two weather observations.",
    },
    History: {
      title: "People in our community",
      objective: "Explain how people work together to solve a problem.",
    },
    "Creative Lab": {
      title: "Make a community poster",
      objective: "Communicate one helpful action with words and images.",
    },
    "Choice Lab": {
      title: "Explain your choice",
      objective: "Use because to explain an idea.",
    },
  },
  "3rd": {
    Reading: {
      title: "Find the main idea",
      objective: "Identify a main idea and one supporting detail.",
    },
    Math: {
      title: "Multiplication models",
      objective: "Use an array or equal groups to explain multiplication.",
    },
    Science: {
      title: "Measure the weather",
      objective: "Record data and describe a weather pattern.",
    },
    History: {
      title: "Choices cause change",
      objective: "Connect a community choice to what happened next.",
    },
    "Creative Lab": {
      title: "Create an evidence poster",
      objective: "Use a detail to support an explanation.",
    },
    "Choice Lab": {
      title: "Defend your thinking",
      objective: "Explain a choice with one piece of evidence.",
    },
  },
  "4th": {
    Reading: {
      title: "Evidence in the text",
      objective: "Use two details to support an interpretation.",
    },
    Math: {
      title: "Fractions in context",
      objective: "Compare fractions using models and reasoning.",
    },
    Science: {
      title: "Analyze weather data",
      objective: "Use a data pattern to make a prediction.",
    },
    History: {
      title: "Read a primary source",
      objective: "Use an artifact to explain a historical decision.",
    },
    "Creative Lab": {
      title: "Build a source-based argument",
      objective: "Combine evidence and explanation in a presentation.",
    },
    "Choice Lab": {
      title: "Evaluate strategies",
      objective: "Compare two choices and defend the stronger one.",
    },
  },
  "5th": {
    Reading: {
      title: "Main idea & perspective",
      objective: "Explain an author’s claim with relevant evidence.",
    },
    Math: {
      title: "Fraction reasoning workshop",
      objective: "Explain equivalent fractions and defend a solution.",
    },
    Science: {
      title: "Model a weather system",
      objective: "Use evidence to explain a system and predict change.",
    },
    History: {
      title: "Civic action & evidence",
      objective: "Evaluate a strategy and defend a decision with evidence.",
    },
    "Creative Lab": {
      title: "Communicate for an audience",
      objective: "Create a clear evidence-based product for others.",
    },
    "Choice Lab": {
      title: "Reflect like a historian",
      objective: "Compare choices, consequences, and tradeoffs.",
    },
  },
};

export const ohioGradeProfiles: Record<
  string,
  {
    subjects: Record<string, { standard: string; focus: string }>;
    themes: string[];
  }
> = {
  "1st": {
    subjects: {
      Reading: {
        standard: "Ohio ELA · key details and retelling",
        focus: "Retell stories and answer questions with details.",
      },
      Math: {
        standard: "Ohio Math · counting and comparing numbers",
        focus: "Count, compare, and represent quantities.",
      },
      Science: {
        standard: "Ohio Science · observations and weather patterns",
        focus: "Observe weather and describe patterns.",
      },
      History: {
        standard: "Ohio Social Studies · families now and long ago",
        focus: "Use photos and artifacts to compare life then and now.",
      },
      "Creative Lab": {
        standard: "Ohio ELA · speaking, writing, and drawing",
        focus: "Communicate an idea with pictures and a sentence.",
      },
    },
    themes: [
      "Our classroom community",
      "Families now and long ago",
      "Maps of places we know",
      "Weather watchers",
      "Needs and wants",
      "Stories in sequence",
      "Helpers in our neighborhood",
      "Past and present",
      "Sharing and fairness",
      "Celebrating learning",
    ],
  },
  "2nd": {
    subjects: {
      Reading: {
        standard: "Ohio ELA · main idea and key details",
        focus: "Ask and answer questions about important details.",
      },
      Math: {
        standard: "Ohio Math · place value and fluency",
        focus: "Use place value and strategies to solve problems.",
      },
      Science: {
        standard: "Ohio Science · observable properties and change",
        focus: "Describe properties and notice how materials change.",
      },
      History: {
        standard: "Ohio Social Studies · communities and civic participation",
        focus: "Explain how people work together in a community.",
      },
      "Creative Lab": {
        standard: "Ohio ELA · informative writing",
        focus: "Create a clear explanation with labeled details.",
      },
    },
    themes: [
      "Our changing communities",
      "Informational readers",
      "Place value explorers",
      "Materials and change",
      "Maps and neighborhoods",
      "How communities decide",
      "Writing to inform",
      "Tools and inventions",
      "Comparing perspectives",
      "Community showcase",
    ],
  },
  "3rd": {
    subjects: {
      Reading: {
        standard: "Ohio ELA · main idea and supporting details",
        focus: "Identify a main idea and support it with details.",
      },
      Math: {
        standard: "Ohio Math · multiplication, division, and fractions",
        focus: "Model multiplication, division, and equal parts.",
      },
      Science: {
        standard: "Ohio Science · weather and climate patterns",
        focus: "Record data and use patterns to make predictions.",
      },
      History: {
        standard: "Ohio Social Studies · historical thinking and civic action",
        focus: "Connect choices, evidence, and consequences.",
      },
      "Creative Lab": {
        standard: "Ohio ELA · opinion and evidence",
        focus: "Support an idea with a reason and evidence.",
      },
    },
    themes: [
      "Readers find the big idea",
      "Multiplication in the real world",
      "Ohio places and people",
      "Weather data lab",
      "Communities create change",
      "Fractions as equal parts",
      "Primary sources",
      "Writing with evidence",
      "Problem-solving teams",
      "Explain your thinking",
    ],
  },
  "4th": {
    subjects: {
      Reading: {
        standard: "Ohio ELA · text evidence and informational structure",
        focus: "Use multiple details to explain an interpretation.",
      },
      Math: {
        standard: "Ohio Math · fractions and multi-step problem solving",
        focus: "Compare fractions and explain strategies.",
      },
      Science: {
        standard: "Ohio Science · energy, earth, and data patterns",
        focus: "Analyze data and use evidence to make predictions.",
      },
      History: {
        standard:
          "Ohio Social Studies · Ohio and U.S. history, primary sources",
        focus: "Use artifacts and context to explain historical decisions.",
      },
      "Creative Lab": {
        standard: "Ohio ELA · research and presentation",
        focus: "Combine evidence into a clear presentation.",
      },
    },
    themes: [
      "Evidence changes an explanation",
      "Fraction models",
      "Ohio history through artifacts",
      "Earth and weather systems",
      "Government and civic choices",
      "Research workshop",
      "Comparing primary sources",
      "Multi-step problem solving",
      "Presenting an argument",
      "Portfolio reflection",
    ],
  },
  "5th": {
    subjects: {
      Reading: {
        standard: "Ohio ELA · claims, evidence, and perspective",
        focus: "Explain an author’s claim with relevant evidence.",
      },
      Math: {
        standard: "Ohio Math · operations with fractions and volume",
        focus: "Reason about fractions, volume, and efficient strategies.",
      },
      Science: {
        standard: "Ohio Science · matter, energy, earth, and systems",
        focus: "Model systems and explain change with evidence.",
      },
      History: {
        standard: "Ohio Social Studies · U.S. history and civic action",
        focus: "Evaluate strategies and defend decisions with evidence.",
      },
      "Creative Lab": {
        standard: "Ohio ELA · research, argument, and presentation",
        focus: "Create an evidence-based product for a real audience.",
      },
    },
    themes: [
      "Build a claim with evidence",
      "Fraction reasoning",
      "Early Ohio and U.S. history",
      "Matter and energy systems",
      "Government and civic action",
      "Research and source quality",
      "Cause and effect in history",
      "Modeling earth systems",
      "Argument and presentation",
      "Capstone: make your mark",
    ],
  },
};

export function curriculumForGrade(grade: string) {
  return ohioGradeProfiles[grade] || ohioGradeProfiles["5th"];
}
export function gamesForGrade(
  grade: string,
  allGames: GameDefinition[] = games,
) {
  return allGames.filter((game) => game.grades.includes(grade));
}

const weekdayActivities: Record<
  string,
  Record<string, { title: string; objective: string }>
> = {
  MON: {
    Morning: {
      title: "Morning meeting & weekly goal",
      objective: "Set a personal goal for the week.",
    },
    Reading: {
      title: "Teacher model",
      objective: "Watch a strategy modeled aloud.",
    },
    Math: {
      title: "Concrete model workshop",
      objective: "Build the idea with tools or drawings.",
    },
    Recess: {
      title: "Movement challenge",
      objective: "Move and reset for learning.",
    },
    Science: {
      title: "Notice-and-wonder investigation",
      objective: "Observe carefully and record a question.",
    },
    History: {
      title: "Artifact launch",
      objective: "Examine a source and generate questions.",
    },
    Lunch: {
      title: "Community lunch conversation",
      objective: "Practice listening and belonging.",
    },
    "Creative Lab": {
      title: "Sketch & plan",
      objective: "Plan an idea before making it.",
    },
    "Choice Lab": {
      title: "Set a learning goal",
      objective: "Choose one goal for independent work.",
    },
    Closing: {
      title: "Monday exit ticket",
      objective: "Name one new idea from today.",
    },
  },
  TUE: {
    Morning: {
      title: "Community check-in",
      objective: "Share progress toward a class goal.",
    },
    Reading: {
      title: "Partner reading practice",
      objective: "Practice the strategy with a partner.",
    },
    Math: {
      title: "Strategy stations",
      objective: "Try more than one way to solve.",
    },
    Recess: {
      title: "Cooperative recess game",
      objective: "Practice teamwork and reset.",
    },
    Science: {
      title: "Hands-on investigation",
      objective: "Test an idea and collect evidence.",
    },
    History: {
      title: "Source detective work",
      objective: "Find clues in a source.",
    },
    Lunch: {
      title: "Lunch & kindness challenge",
      objective: "Include a classmate in conversation.",
    },
    "Creative Lab": {
      title: "Build a first draft",
      objective: "Turn a plan into a first version.",
    },
    "Choice Lab": {
      title: "Skill practice choice",
      objective: "Practice the goal with feedback.",
    },
    Closing: {
      title: "Tuesday reflection",
      objective: "Describe a strategy that helped.",
    },
  },
  WED: {
    Morning: {
      title: "Midweek mindset check",
      objective: "Notice what is working and adjust.",
    },
    Reading: {
      title: "Apply to a new text",
      objective: "Use the strategy independently.",
    },
    Math: {
      title: "Real-world problem lab",
      objective: "Apply the math idea to a situation.",
    },
    Recess: {
      title: "Outdoor observation break",
      objective: "Notice patterns while moving.",
    },
    Science: {
      title: "Data & pattern lab",
      objective: "Organize evidence and identify a pattern.",
    },
    History: {
      title: "Decision simulation",
      objective: "Use evidence to make a choice.",
    },
    Lunch: {
      title: "Lunch & learning chat",
      objective: "Explain one idea to a peer.",
    },
    "Creative Lab": {
      title: "Create & test",
      objective: "Make a product and test an idea.",
    },
    "Choice Lab": {
      title: "Independent application",
      objective: "Use the skill in a fresh context.",
    },
    Closing: {
      title: "Midweek evidence check",
      objective: "Share one piece of evidence.",
    },
  },
  THU: {
    Morning: {
      title: "Question of the day",
      objective: "Frame a thoughtful question for learning.",
    },
    Reading: {
      title: "Evidence discussion",
      objective: "Use details to explain your thinking.",
    },
    Math: {
      title: "Math talk & justification",
      objective: "Defend a strategy with math evidence.",
    },
    Recess: {
      title: "Reset & recharge",
      objective: "Prepare for focused discussion.",
    },
    Science: {
      title: "Explain the evidence",
      objective: "Use observations to support a claim.",
    },
    History: {
      title: "Perspective seminar",
      objective: "Compare viewpoints using a source.",
    },
    Lunch: {
      title: "Lunch & gratitude",
      objective: "Recognize a helpful classmate.",
    },
    "Creative Lab": {
      title: "Revise for an audience",
      objective: "Improve work using feedback.",
    },
    "Choice Lab": {
      title: "Peer feedback studio",
      objective: "Give and use one helpful suggestion.",
    },
    Closing: {
      title: "Thursday explanation",
      objective: "Explain how your thinking changed.",
    },
  },
  FRI: {
    Morning: {
      title: "Weekly celebration circle",
      objective: "Celebrate effort and set up reflection.",
    },
    Reading: {
      title: "Reading reflection & share",
      objective: "Share how the strategy helped.",
    },
    Math: {
      title: "Challenge game & reflection",
      objective: "Show understanding in a low-stakes challenge.",
    },
    Recess: {
      title: "Choice recess",
      objective: "Play, move, and celebrate the week.",
    },
    Science: {
      title: "Science showcase",
      objective: "Share a finding and remaining question.",
    },
    History: {
      title: "Civic reflection",
      objective: "Connect the learning to a community choice.",
    },
    Lunch: {
      title: "Friday community lunch",
      objective: "Build classroom connection.",
    },
    "Creative Lab": {
      title: "Gallery walk",
      objective: "Share work and notice strong ideas.",
    },
    "Choice Lab": {
      title: "Portfolio reflection",
      objective: "Choose evidence of growth.",
    },
    Closing: {
      title: "Weekly reflection & next step",
      objective: "Name a success and a next step.",
    },
  },
};

type YearUnitBlueprint = {
  subject: "Reading" | "Math" | "Science" | "History" | "Creative Lab";
  title: string;
  focus: string;
};

// A deliberate 41-week scope and sequence. The selected grade supplies the
// Ohio-aligned skill language, while the unit sequence prevents the planner
// from simply looping through the same handful of generic themes.
const fullYearUnitSequence: YearUnitBlueprint[] = [
  { subject: "History", title: "Learning community & classroom agreements", focus: "Launch a shared classroom culture and identify the choices that help everyone learn." },
  { subject: "Reading", title: "Close reading routines", focus: "Notice important details and turn observations into useful questions." },
  { subject: "Math", title: "Number sense toolbox", focus: "Represent ideas with models and explain how a strategy works." },
  { subject: "Science", title: "Observe, wonder, record", focus: "Build a reliable observation routine and record patterns in a notebook." },
  { subject: "History", title: "Roles in a healthy community", focus: "Explore how people contribute and why communities need shared responsibilities." },
  { subject: "Creative Lab", title: "Tell a clear learning story", focus: "Create a visual or written piece that communicates one idea to a real audience." },
  { subject: "Reading", title: "Finding important details", focus: "Separate central details from interesting extras and explain the difference." },
  { subject: "Math", title: "Build, compare, explain", focus: "Use drawings, tools, or equations to compare quantities and defend a choice." },
  { subject: "Science", title: "Patterns in the world around us", focus: "Use repeated observations to identify a pattern and make a cautious prediction." },
  { subject: "Creative Lab", title: "First learning showcase", focus: "Select evidence of growth, practice sharing it, and reflect on a next step." },
  { subject: "Reading", title: "Questions that guide research", focus: "Ask answerable questions before reading and gather details that help answer them." },
  { subject: "Math", title: "Strategies for solving problems", focus: "Try more than one pathway, compare the results, and explain an efficient choice." },
  { subject: "History", title: "Maps, places, and communities", focus: "Use maps, images, or local sources to connect a place with the people who live there." },
  { subject: "Science", title: "Design a fair investigation", focus: "Plan a simple test, keep careful notes, and identify what the evidence can show." },
  { subject: "History", title: "What a source can tell us", focus: "Examine an artifact or source for clues, then distinguish observation from inference." },
  { subject: "Creative Lab", title: "Draft for a real audience", focus: "Plan a first draft around a clear message and use feedback to improve it." },
  { subject: "Reading", title: "Claims and supporting details", focus: "Connect a main idea or claim to details that genuinely support it." },
  { subject: "Math", title: "Measurement and precision", focus: "Choose useful units or tools, estimate first, and explain what makes a result reasonable." },
  { subject: "History", title: "Change over time", focus: "Compare then and now using evidence, and name one cause or consequence of change." },
  { subject: "Creative Lab", title: "Quarter-one reflection", focus: "Curate work from the first part of the year and write a specific growth reflection." },
  { subject: "Reading", title: "Read across sources", focus: "Compare how two sources treat the same topic and cite a detail from each." },
  { subject: "Math", title: "Represent and reason", focus: "Move among concrete models, drawings, words, and symbols to make reasoning visible." },
  { subject: "Science", title: "Systems and interactions", focus: "Model how parts work together and predict what may change when one part changes." },
  { subject: "History", title: "Perspectives in a community decision", focus: "Consider more than one point of view before explaining a community choice." },
  { subject: "Creative Lab", title: "Make an evidence-based explanation", focus: "Combine a claim, supporting evidence, and clear design into an explanatory product." },
  { subject: "Reading", title: "Compare ideas and evidence", focus: "Decide which details are strongest and explain why they support an interpretation." },
  { subject: "Math", title: "Multi-step problem-solving studio", focus: "Plan a route through a richer problem, check work, and revise a strategy when needed." },
  { subject: "Science", title: "Collect and interpret data", focus: "Organize observations in a table or model, then use the pattern to make a claim." },
  { subject: "History", title: "Past choices, present consequences", focus: "Trace how a decision affected people over time and support the explanation with evidence." },
  { subject: "Creative Lab", title: "Revise with feedback", focus: "Use a peer or teacher suggestion to make a product clearer, stronger, or more accurate." },
  { subject: "Reading", title: "Point of view and source quality", focus: "Notice whose voice is present, whose may be missing, and how that affects understanding." },
  { subject: "Math", title: "Model real-world quantities", focus: "Use mathematics to represent a classroom or community situation and justify the model." },
  { subject: "Science", title: "Engineer, test, improve", focus: "Build a simple solution, test it fairly, and revise based on what happened." },
  { subject: "History", title: "Civic action and responsible choices", focus: "Evaluate possible actions, weigh tradeoffs, and explain a responsible next step." },
  { subject: "Creative Lab", title: "Make an argument for an audience", focus: "Use evidence, organization, and presentation choices to persuade or inform others." },
  { subject: "Reading", title: "Transfer reading strategies", focus: "Choose a reading strategy independently and explain why it helped with a new text." },
  { subject: "Math", title: "Math reasoning challenge", focus: "Solve a challenge collaboratively, compare solutions, and communicate the reasoning clearly." },
  { subject: "Science", title: "Explain a scientific pattern", focus: "Use observations, data, and a model to explain a pattern rather than just describe it." },
  { subject: "History", title: "Make a historical evidence case", focus: "Use reliable details from sources to defend an interpretation of a past event or choice." },
  { subject: "Creative Lab", title: "Capstone: take an idea public", focus: "Create, revise, and present a final product that answers an authentic classroom question." },
  { subject: "Creative Lab", title: "Portfolio, reflection, and next steps", focus: "Celebrate growth, identify evidence of learning, and set a meaningful bridge to the next grade." },
];

export function termPlanForGrade(grade: string): TermPlan {
  const overrides = gradeSchedule[grade] || gradeSchedule["5th"];
  const profile = curriculumForGrade(grade);
  const blocks = ["MON", "TUE", "WED", "THU", "FRI"].flatMap((day) =>
    defaultBlocks.map((block) => {
      const detail = overrides[block.subject];
      const activity = weekdayActivities[day][block.subject];
      return {
        ...block,
        ...detail,
        title: detail ? `${activity.title}: ${detail.title}` : activity.title,
        objective: `${activity.objective} ${detail?.objective || block.objective}`,
        id: `${day}-${block.id}`,
        day,
      };
    }),
  );
  const weeks = defaultTermPlan.weeks.map((week, index) => {
    const unit = fullYearUnitSequence[index % fullYearUnitSequence.length];
    const subjectFocus = profile.subjects[unit.subject]?.focus || week.focus;
    return {
      ...week,
      theme: `${grade} grade · ${unit.title}`,
      focus: `${unit.subject}: ${unit.focus} Grade priority: ${subjectFocus}`,
    };
  });
  return {
    ...defaultTermPlan,
    generatedAt: new Date().toISOString(),
    weeks,
    blocks,
  };
}

export const games: GameDefinition[] = [
  {
    id: "seneca-falls-game",
    subject: "History",
    title: "A Room of Their Own",
    description:
      "Stand with reformers at the Seneca Falls Convention and decide how bold the movement should be.",
    gradeRange: "History · 3rd–5th",
    grades: ["3rd", "4th", "5th"],
    standard: "Civic action & evidence",
    startingScenarioId: "seneca-falls",
    artifact: "📜",
  },
  {
    id: "railroad-game",
    subject: "History",
    title: "Night Journey North",
    description:
      "Navigate a dangerous escape route and weigh the risks of helping someone reach freedom.",
    gradeRange: "History · 4th–5th",
    grades: ["4th", "5th"],
    standard: "Cause, effect & empathy",
    startingScenarioId: "railroad",
    artifact: "🧭",
  },
  {
    id: "boycott-game",
    subject: "History",
    title: "The Seat at the Counter",
    description:
      "Join a student-led movement and choose how a community can turn a protest into change.",
    gradeRange: "History · 2nd–5th",
    grades: ["2nd", "3rd", "4th", "5th"],
    standard: "Community & change",
    startingScenarioId: "boycott",
    artifact: "🪑",
  },
  {
    id: "weather-game",
    subject: "Science",
    title: "Weather Watchers",
    description:
      "Track a storm, read simple evidence, and decide how a community should prepare.",
    gradeRange: "Science · 1st–3rd",
    grades: ["1st", "2nd", "3rd"],
    standard: "Patterns in weather",
    startingScenarioId: "weather",
    artifact: "🌦️",
  },
  {
    id: "fraction-game",
    subject: "Math",
    title: "The Fraction Market",
    description:
      "Share a market basket fairly and use visual fractions to explain your reasoning.",
    gradeRange: "Math · 3rd–5th",
    grades: ["3rd", "4th", "5th"],
    standard: "Fractions & reasoning",
    startingScenarioId: "fraction",
    artifact: "🍎",
  },
  {
    id: "main-idea-game",
    subject: "Reading",
    title: "The Missing Main Idea",
    description:
      "Investigate a short passage, collect clues, and explain what the author wants readers to understand.",
    gradeRange: "Reading · 1st–5th",
    grades: ["1st", "2nd", "3rd", "4th", "5th"],
    standard: "Main idea & evidence",
    startingScenarioId: "main-idea",
    artifact: "🔎",
  },
];

export const scenarios: Scenario[] = [
  {
    id: "seneca-falls",
    title: "A room of their own",
    text: "It is July 1848 in Seneca Falls, New York. Inside the Wesleyan Chapel, reformers are drafting a declaration about the rights of women. Some attendees worry that demanding the vote will make the movement seem too radical.",
    historicalFact:
      "The Seneca Falls Convention produced the Declaration of Sentiments, modeled on the Declaration of Independence.",
    standard:
      "HIST.8.4 — Analyze how reform movements challenged social norms.",
    artifact: "📜 Declaration of Sentiments",
    choices: [
      {
        id: "A",
        text: "Keep the declaration focused on education and property rights.",
        isCorrect: false,
        consequence:
          "The language is safer, but the most powerful demand stays unspoken.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Add a demand for women’s right to vote.",
        isCorrect: true,
        consequence:
          "The room grows tense — then a wave of supporters stands behind the boldest demand.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Postpone the declaration until public opinion changes.",
        isCorrect: false,
        consequence:
          "The meeting ends with agreement to keep organizing, but the moment loses momentum.",
        nextKey: "C",
      },
    ],
    nextScenario: { A: "organize", B: "organize", C: "organize" },
  },
  {
    id: "organize",
    title: "Build the movement",
    text: "The convention is over, but a declaration alone cannot change a law. Your group has one evening to decide how to turn a new idea into a durable movement.",
    historicalFact:
      "Reform movements grew through petitions, newspapers, conventions, and local organizing — not one dramatic speech alone.",
    standard: "HIST.8.4 — Evaluate strategies used by reform movements.",
    artifact: "🗞️ The North Star newspaper",
    choices: [
      {
        id: "A",
        text: "Collect signatures and circulate the declaration.",
        isCorrect: true,
        consequence:
          "Petitions carry the movement beyond the chapel and create a record lawmakers cannot ignore.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Wait for a famous politician to lead the campaign.",
        isCorrect: false,
        consequence:
          "The cause gets attention, but its future depends on someone outside the movement.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Keep the meeting private to avoid criticism.",
        isCorrect: false,
        consequence:
          "The group stays safe for now, but fewer neighbors learn what is at stake.",
        nextKey: "C",
      },
    ],
    nextScenario: { A: null, B: null, C: null },
  },
  {
    id: "railroad",
    title: "A light in the window",
    text: "You are helping a family travel north in secret. A lantern in a neighbor’s window may signal safety — or a trap. The group needs to decide whether to move tonight.",
    historicalFact:
      "The Underground Railroad was a network of people, places, and routes that helped enslaved people seek freedom.",
    standard: "HIST.5.2 — Explain how people responded to injustice.",
    artifact: "🧭 Coded travel map",
    choices: [
      {
        id: "A",
        text: "Move carefully tonight using the signal.",
        isCorrect: true,
        consequence:
          "The signal leads the group to a safe place and shows how trust can become a form of courage.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Wait until morning when the roads are easier to see.",
        isCorrect: false,
        consequence:
          "The group is safer from the dark, but waiting increases the chance of being discovered.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Travel alone so fewer people are at risk.",
        isCorrect: false,
        consequence:
          "The route is harder to navigate alone, and the group loses the strength of working together.",
        nextKey: "C",
      },
    ],
    nextScenario: { A: null, B: null, C: null },
  },
  {
    id: "weather-check",
    title: "Pack for the pattern",
    text: "The wind is stronger and the clouds are darker. Your class needs one final plan before recess.",
    historicalFact:
      "Weather observations help people make safe choices before conditions change.",
    standard: "SCI.3.1 — Identify patterns in weather.",
    artifact: "🧥 Recess weather checklist",
    choices: [
      {
        id: "A",
        text: "Bring jackets and stay close to the building.",
        isCorrect: true,
        consequence: "Your class uses the weather clues to make a safe plan.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Leave everything behind because recess is always the same.",
        isCorrect: false,
        consequence: "The changing sky was an important clue to notice.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Only look at the clouds and ignore the wind.",
        isCorrect: false,
        consequence:
          "Scientists use more than one observation to spot a pattern.",
        nextKey: "C",
      },
    ],
    nextScenario: { A: null, B: null, C: null },
  },
  {
    id: "boycott",
    title: "The first empty seat",
    text: "It is 1955 in Montgomery, Alabama. A community is deciding how to respond after Rosa Parks is arrested for refusing to give up her bus seat.",
    historicalFact:
      "The Montgomery Bus Boycott lasted more than a year and showed how organized community action could challenge unjust laws.",
    standard: "HIST.5.3 — Describe how communities create change.",
    artifact: "🪑 Bus boycott flyer",
    choices: [
      {
        id: "A",
        text: "Organize a one-day boycott and then stop.",
        isCorrect: false,
        consequence:
          "People act together briefly, but the city has little pressure to change.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Build a coordinated plan for rides and communication.",
        isCorrect: true,
        consequence:
          "Neighbors share rides, information, and courage — making a sustained movement possible.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Ask one leader to make the decision for everyone.",
        isCorrect: false,
        consequence:
          "The movement gets a single voice, but fewer people feel ownership of the change.",
        nextKey: "C",
      },
    ],
    nextScenario: { A: null, B: null, C: null },
  },
  {
    id: "weather",
    title: "Read the sky",
    text: "Dark clouds are gathering over your town. You have three observations from the weather station and must decide what they suggest.",
    historicalFact:
      "Scientists look for patterns in temperature, wind, and clouds to understand and predict weather.",
    standard: "SCI.3.1 — Identify patterns in weather.",
    artifact: "🌦️ Weather station chart",
    choices: [
      {
        id: "A",
        text: "Bring outdoor activities inside and watch the wind.",
        isCorrect: true,
        consequence:
          "The class spots a clear pattern: the wind changes before the rain arrives.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Ignore the observations because the sun is out now.",
        isCorrect: false,
        consequence:
          "The current sunshine hides the pattern the weather station is showing.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Choose the warmest observation only.",
        isCorrect: false,
        consequence:
          "One measurement cannot explain the whole weather pattern.",
        nextKey: "C",
      },
    ],
    nextScenario: {
      A: "weather-check",
      B: "weather-check",
      C: "weather-check",
    },
  },
  {
    id: "fraction",
    title: "Share the basket",
    text: "A market basket has 8 apples. Two families want an equal share. Show how you would divide the apples and explain why it is fair.",
    historicalFact:
      "Fractions describe equal parts of a whole and help people compare shares.",
    standard: "MATH.4.2 — Explain equivalent fractions.",
    artifact: "🍎 Market basket",
    choices: [
      {
        id: "A",
        text: "Give each family 4 apples.",
        isCorrect: true,
        consequence:
          "Each family gets the same share: four out of eight, or one-half of the basket.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Give one family 6 apples and the other 2.",
        isCorrect: false,
        consequence: "The shares are different, so the division is not equal.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Give each family 3 apples and keep 2 hidden.",
        isCorrect: false,
        consequence:
          "The shares match, but the whole basket was not divided fairly.",
        nextKey: "C",
      },
    ],
    nextScenario: { A: null, B: null, C: null },
  },
  {
    id: "main-idea",
    title: "Find the big idea",
    text: "A short article explains how bees help flowers grow. Three notes are on your desk. Which one best tells what the whole article is mostly about?",
    historicalFact:
      "Readers use repeated details and supporting evidence to identify an author’s main idea.",
    standard: "ELA.3.1 — Identify main idea and key details.",
    artifact: "🔎 Reader’s notes",
    choices: [
      {
        id: "A",
        text: "Bees are small insects.",
        isCorrect: false,
        consequence:
          "That detail is true, but it does not explain the whole article.",
        nextKey: "A",
      },
      {
        id: "B",
        text: "Bees help plants grow by moving pollen.",
        isCorrect: true,
        consequence:
          "You connected the repeated details into the article’s main idea.",
        nextKey: "B",
      },
      {
        id: "C",
        text: "Flowers can be many colors.",
        isCorrect: false,
        consequence:
          "That detail may appear, but it is not the author’s main point.",
        nextKey: "C",
      },
    ],
    nextScenario: { A: null, B: null, C: null },
  },
];

const baseStudents: Student[] = [
  {
    id: "s-ava",
    name: "Ava Martinez",
    classCode: "BUCKEYE-26",
    grade: "5th",
    avatar: "AM",
    currentGame: null,
    gameHistory: [
      {
        gameId: "g-ava-1",
        score: 75,
        date: "2026-07-16",
        totalScenarios: 2,
        correctChoices: 1,
      },
    ],
    learningLevel: "on-level",
  },
  {
    id: "s-noah",
    name: "Noah Williams",
    classCode: "BUCKEYE-26",
    grade: "5th",
    avatar: "NW",
    currentGame: null,
    gameHistory: [
      {
        gameId: "g-noah-1",
        score: 100,
        date: "2026-07-15",
        totalScenarios: 2,
        correctChoices: 2,
      },
    ],
    learningLevel: "on-level",
    levelNotice: {
      from: "on-level",
      to: "stretch",
      reason:
        "Noah’s latest 5th grade journey shows strong, consistent reasoning. Review the evidence before offering the next stretch challenge.",
      createdAt: "2026-07-15T15:30:00.000Z",
      evidence: [
        "Latest journey: 100%",
        "Reasoning choices: 2/2 correct",
        "Grade-level mission: 5th",
        "Seeded demo example based on Noah’s recorded result.",
      ],
      source: "seeded-demo",
    },
  },
  {
    id: "s-mia",
    name: "Mia Chen",
    classCode: "BUCKEYE-26",
    grade: "5th",
    avatar: "MC",
    currentGame: null,
    gameHistory: [
      {
        gameId: "g-mia-1",
        score: 50,
        date: "2026-07-16",
        totalScenarios: 2,
        correctChoices: 1,
      },
    ],
    learningLevel: "on-level",
  },
];

export const teacher: Teacher = {
  id: "t-1",
  name: "Mr. Ricky",
  email: "ricky@buckeyequest.demo",
  classCode: "BUCKEYE-26",
  grade: "5th",
  students: baseStudents.map((s) => s.id),
  settings: {
    gameMode: "guided",
    showHints: true,
    standards: ["HIST.5.4"],
    learningGoal:
      "Help students explain their choices with evidence and connect decisions to consequences.",
  },
};

export function freshData(): AppData {
  return {
    teacher: structuredClone(teacher),
    students: structuredClone(baseStudents),
    scenarios: structuredClone(scenarios),
    games: structuredClone(games),
    termPlan: termPlanForGrade(teacher.grade),
  };
}
