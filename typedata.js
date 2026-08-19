/* ==========================================================================
   data.js — task & challenge content for both practice tracks
   Each track is ONE ordered list of 12 items:
     3 tasks -> 1 timed challenge -> 3 tasks -> 1 timed challenge -> 3 tasks -> 1 timed challenge
   type: "task"      -> normal, untimed, pass at 80% accuracy
   type: "challenge" -> timed (timeLimit in seconds), pass at 70% score
   ========================================================================== */

var TIER_NAMES = { 1: "Starter", 2: "Intermediate", 3: "Advanced" };

// ---------------- English: individual tasks ----------------
var ENGLISH_TASKS = [
  { id: "en-1", tier: 1, type: "task", label: "Warm Up", points: 10, text: "The sun was warm and the breeze felt nice." },
  { id: "en-2", tier: 1, type: "task", label: "First Steps", points: 10, text: "We took a slow walk around the quiet park." },
  { id: "en-3", tier: 1, type: "task", label: "Simple Start", points: 10, text: "Coffee always tastes better on a cold morning." },

  { id: "en-4", tier: 2, type: "task", label: "Getting Faster", points: 15, text: "Even though the meeting ran long, everyone stayed focused until the end." },
  { id: "en-5", tier: 2, type: "task", label: "Building Rhythm", points: 15, text: "The recipe called for three eggs, a cup of flour, and a pinch of salt." },
  { id: "en-6", tier: 2, type: "task", label: "Steady Pace", points: 15, text: "\"Are you sure about this?\" he asked, glancing nervously at the door." },

  { id: "en-7", tier: 3, type: "task", label: "Full Speed", points: 20, text: "The committee's decision, controversial as it was, ultimately reshaped the organization's long-term strategy." },
  { id: "en-8", tier: 3, type: "task", label: "Precision Test", points: 20, text: "Despite years of research, the underlying cause of the phenomenon remains, to this day, largely a mystery." },
  { id: "en-9", tier: 3, type: "task", label: "Master Class", points: 20, text: "\"Patience,\" she reminded herself, \"is not the ability to wait, but the ability to keep a good attitude while waiting.\"" },
];

// ---------------- English: timed challenges ----------------
var ENGLISH_CHALLENGES = [
  { id: "ec-1", tier: 1, type: "challenge", label: "Starter Challenge", points: 20, timeLimit: 45,
    text: "Typing a little every day adds up fast. Short bursts of steady practice build real speed over time, even when it feels slow at first." },
  { id: "ec-2", tier: 2, type: "challenge", label: "Midway Challenge", points: 25, timeLimit: 75,
    text: "Good typists are not born, they are built one careful keystroke at a time. Accuracy matters just as much as raw speed, because fixing mistakes costs far more time than typing slowly and correctly in the first place." },
  { id: "ec-3", tier: 3, type: "challenge", label: "Final Challenge", points: 30, timeLimit: 110,
    text: "The difference between a decent typist and a great one usually comes down to consistency rather than talent. People who practice regularly, even for just a few minutes a day, tend to overtake people who occasionally sit down for long, exhausting sessions. Small, steady habits quietly outperform bursts of effort almost every single time." },
];

// ---------------- Code: individual tasks (HTML & CSS only) ----------------
var CODE_TASKS = [
  { id: "cd-1", tier: 1, type: "task", label: "First Tag", points: 10, lang: "HTML", text: "<h1>My First Page</h1>" },
  { id: "cd-2", tier: 1, type: "task", label: "Say Something", points: 10, lang: "HTML", text: "<p>Welcome to my website.</p>" },
  { id: "cd-3", tier: 1, type: "task", label: "Basic Style", points: 10, lang: "CSS", text: "body {\n  margin: 0;\n}" },

  { id: "cd-4", tier: 2, type: "task", label: "Make a Link", points: 15, lang: "HTML", text: "<a href=\"https://example.com\">Visit Site</a>" },
  { id: "cd-5", tier: 2, type: "task", label: "Style a Class", points: 15, lang: "CSS", text: ".title {\n  font-size: 24px;\n  color: navy;\n}" },
  { id: "cd-6", tier: 2, type: "task", label: "Add an Image", points: 15, lang: "HTML", text: "<img src=\"logo.png\" alt=\"Site Logo\">" },

  { id: "cd-7", tier: 3, type: "task", label: "Build a Nav", points: 20, lang: "HTML", text: "<nav>\n  <a href=\"/\">Home</a>\n  <a href=\"/about\">About</a>\n</nav>" },
  { id: "cd-8", tier: 3, type: "task", label: "Card Styling", points: 20, lang: "CSS", text: ".card {\n  border-radius: 10px;\n  box-shadow: 0 2px 6px rgba(0,0,0,0.15);\n}" },
  { id: "cd-9", tier: 3, type: "task", label: "Simple Form", points: 20, lang: "HTML", text: "<form>\n  <input type=\"text\" placeholder=\"Name\">\n  <button>Submit</button>\n</form>" },
];

// ---------------- Code: timed challenges (HTML & CSS only) ----------------
var CODE_CHALLENGES = [
  { id: "cc-1", tier: 1, type: "challenge", label: "Starter Challenge", points: 20, timeLimit: 50, lang: "HTML",
    text: "<div>\n  <h2>About Us</h2>\n  <p>We build simple websites.</p>\n</div>" },
  { id: "cc-2", tier: 2, type: "challenge", label: "Midway Challenge", points: 25, timeLimit: 85, lang: "HTML & CSS",
    text: ".btn {\n  background: teal;\n  color: white;\n  padding: 8px 16px;\n  border-radius: 6px;\n}\n\n<button class=\"btn\">Click Me</button>" },
  { id: "cc-3", tier: 3, type: "challenge", label: "Final Challenge", points: 30, timeLimit: 120, lang: "HTML & CSS",
    text: "<div class=\"profile\">\n  <img src=\"avatar.png\" alt=\"User avatar\">\n  <h3>Jane Doe</h3>\n  <p>Frontend Developer</p>\n</div>\n\n.profile {\n  text-align: center;\n  padding: 20px;\n  border: 1px solid #ddd;\n  border-radius: 12px;\n}" },
];

// ---------------- Combine into the sequences the app actually uses ----------------
// tasks[0..2] -> challenge[0] -> tasks[3..5] -> challenge[1] -> tasks[6..8] -> challenge[2]
var ENGLISH_ITEMS = [
  ENGLISH_TASKS[0], ENGLISH_TASKS[1], ENGLISH_TASKS[2], ENGLISH_CHALLENGES[0],
  ENGLISH_TASKS[3], ENGLISH_TASKS[4], ENGLISH_TASKS[5], ENGLISH_CHALLENGES[1],
  ENGLISH_TASKS[6], ENGLISH_TASKS[7], ENGLISH_TASKS[8], ENGLISH_CHALLENGES[2],
];

var CODE_ITEMS = [
  CODE_TASKS[0], CODE_TASKS[1], CODE_TASKS[2], CODE_CHALLENGES[0],
  CODE_TASKS[3], CODE_TASKS[4], CODE_TASKS[5], CODE_CHALLENGES[1],
  CODE_TASKS[6], CODE_TASKS[7], CODE_TASKS[8], CODE_CHALLENGES[2],
];