/*
 * The survey, defined once. The survey page, the server's validation, the
 * results page and the admin dashboard all read this file, so a change here
 * changes everything at once.
 *
 * Question types:
 *   radio      one choice                     answer: "string"
 *   checkbox   any number of choices          answer: ["string", ...]
 *              (other: true adds an "Other" box, saved as <id>__other)
 *   scale      a number from min to max       answer: 7
 *   grid       one column per row             answer: { "Row": "Column", ... }
 *   paragraph  long text                      answer: "string"
 *   text       short text                     answer: "string"
 *
 * showIf hides a question or section unless an earlier answer matches:
 *   { q: "id", in: ["A", "B"] }        radio answer is one of these
 *   { q: "id", includes: "A" }         checkbox answer contains this
 */
(function (root) {
  const SURVEY = {
    id: 'fightclub-beta-0.1.8',
    title: 'FIGHT CLUB · Playtest Survey',
    titleBn: 'ফাইট ক্লাব',
    intro:
      'Thanks for playing! This survey takes about 5 minutes. It is anonymous: ' +
      'no sign-in, no email, and your answers are not linked to you.',
    gameLink: 'https://gx.games/games/fq16tb/fight-club/',
    gameVersion: 'Beta 0.1.8',
    sections: [
      {
        id: 'session',
        title: 'About your play session',
        questions: [
          { id: 'version', type: 'radio', required: true,
            title: 'Which version did you play?',
            help: 'The version is shown in the bottom-right corner of the title screen.',
            options: ['Windows download (.exe)', 'Online on GX.games'] },
          { id: 'input', type: 'checkbox', required: true,
            title: 'What did you play with?',
            options: ['Keyboard', 'Xbox controller', 'Other controller (PlayStation, generic USB)', 'Two players on one keyboard'] },
          { id: 'language', type: 'radio',
            title: 'Which language did you play in?',
            options: ['English', 'বাংলা', 'Both'] },
          { id: 'modes', type: 'checkbox', required: true,
            title: 'Which modes did you play?',
            options: ['Arcade (vs CPU)', 'VS Player (with a friend)'] },
          { id: 'playtime', type: 'radio',
            title: 'Roughly how long did you play?',
            options: ['Under 10 minutes', '10–30 minutes', '30–60 minutes', 'Over an hour'] },
          { id: 'fg_experience', type: 'radio',
            title: 'How often do you play fighting games?',
            options: ['Never', 'Sometimes', 'Often (Tekken, Street Fighter, Mortal Kombat and so on)'] }
        ]
      },
      {
        id: 'fighters',
        title: 'Fighters and stages',
        questions: [
          { id: 'fighters', type: 'checkbox',
            title: 'Which fighters did you play as?',
            options: ['Champa (Samurai)', 'Rubel (Fighter)', 'Jashim (Shinobi)'] },
          { id: 'fav_fighter_why', type: 'paragraph',
            title: 'Which fighter was your favourite, and why?' },
          { id: 'fighter_balance', type: 'grid',
            title: 'Did any fighter feel too strong or too weak?',
            rows: ['Champa', 'Rubel', 'Jashim'],
            cols: ['Too weak', 'About right', 'Too strong', "Didn't play"] },
          { id: 'fav_stage', type: 'radio',
            title: 'Favourite stage?',
            options: ['Sundarban', 'Puran Dhaka', 'Bandarban', 'No preference'] }
        ]
      },
      {
        id: 'feel',
        title: 'Fighting feel',
        questions: [
          { id: 'controls', type: 'scale', min: 1, max: 5,
            title: 'How did the controls feel?',
            minLabel: 'Clunky / slow', maxLabel: 'Smooth / responsive' },
          { id: 'round_length', type: 'radio',
            title: 'How long did rounds feel?',
            options: ['Too short', 'About right', 'A bit long', 'Way too long'] },
          { id: 'attack_wait', type: 'radio',
            title: 'The wait between attacks felt…',
            options: ['Too short (too spammy)', 'About right', 'Too long (too slow)'] },
          { id: 'blocking', type: 'radio',
            title: 'Blocking felt…',
            options: ['Too weak', 'About right', 'Too strong (too easy to just hold block)'] },
          { id: 'guard_break', type: 'radio',
            title: 'Did your guard ever "break" (a heavy crack after blocking too long or too many hits)? Did that feel fair?',
            options: ['Yes, felt fair', 'Yes, felt unfair', "Didn't notice it"] }
        ]
      },
      {
        id: 'cpu',
        title: 'The CPU',
        help: 'Only shown if you played Arcade (vs CPU).',
        showIf: { q: 'modes', includes: 'Arcade (vs CPU)' },
        questions: [
          { id: 'difficulty', type: 'checkbox',
            title: 'Which difficulty did you play?',
            options: ['Easy', 'Medium', 'Hard'] },
          { id: 'difficulty_feel', type: 'grid',
            title: 'How did each difficulty feel?',
            rows: ['Easy', 'Medium', 'Hard'],
            cols: ['Too easy', 'About right', 'Too hard', "Didn't play"] },
          { id: 'cpu_strange', type: 'checkbox', other: true,
            title: 'Did the CPU ever do something strange?',
            options: ['Stood still / froze', 'Attacked non-stop', 'Walked into walls', 'Never blocked', 'Blocked everything', 'Nothing strange'] }
        ]
      },
      {
        id: 'problems',
        title: 'Problems',
        questions: [
          { id: 'crash', type: 'radio', required: true,
            title: 'Did the game crash, freeze or show an error?',
            options: ['No', 'Yes, once', 'Yes, more than once'] },
          { id: 'crash_context', type: 'paragraph',
            title: 'If something went wrong, what were you doing when it happened?',
            help: "e.g. 'pressed Esc during Round 2 on Puran Dhaka'" },
          { id: 'visual_issues', type: 'paragraph',
            title: 'Anything look wrong on screen?',
            help: 'Text cut off, Bangla letters broken, overlapping menus, wrong sounds…' },
          { id: 'controller_ok', type: 'radio',
            title: 'Did your controller work properly?',
            options: ["Didn't use one", 'Yes', 'Partly', 'No'] },
          { id: 'controller_issue', type: 'paragraph',
            title: "What didn't work?",
            help: 'Which controller, and which buttons or menus gave trouble?',
            showIf: { q: 'controller_ok', in: ['Partly', 'No'] } }
        ]
      },
      {
        id: 'overall',
        title: 'Overall',
        questions: [
          { id: 'fun', type: 'scale', min: 1, max: 10, required: true,
            title: 'How fun was it overall?',
            minLabel: 'Not fun', maxLabel: 'Great fun' },
          { id: 'recommend', type: 'radio',
            title: 'Would you play it again, or recommend it to a friend?',
            options: ['Yes', 'Maybe', 'No'] },
          { id: 'liked', type: 'paragraph',
            title: 'What did you like most?' },
          { id: 'change_first', type: 'paragraph',
            title: "What's the one thing you'd change first?" },
          { id: 'nickname', type: 'text',
            title: 'Name or nickname',
            help: "Optional. Only if you're happy for the developer to follow up." }
        ]
      }
    ]
  };

  // True when a showIf condition holds for the given answers.
  function conditionMet(cond, answers) {
    if (!cond) return true;
    const a = answers[cond.q];
    if (cond.in) return typeof a === 'string' && cond.in.includes(a);
    if (cond.includes) return Array.isArray(a) && a.includes(cond.includes);
    return true;
  }

  // Every question with its section, in order.
  function allQuestions() {
    const out = [];
    for (const s of SURVEY.sections) for (const q of s.questions) out.push({ section: s, q });
    return out;
  }

  // A question is shown when its section and the question itself are shown.
  function isShown(section, q, answers) {
    return conditionMet(section.showIf, answers) && conditionMet(q.showIf, answers);
  }

  const api = { SURVEY, conditionMet, allQuestions, isShown };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FC = api;
})(typeof window !== 'undefined' ? window : globalThis);
