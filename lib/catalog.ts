export const categories = [
  'Mini Games|சிறு விளையாட்டு',
  'Brain Challenges|மூளை சவால்கள்',
  'Friends & Love|நட்பு & காதல்',
  'Quizzes|வினாடி வினா',
  'Generators|தேர்வு கருவிகள்',
]
export const tr = (s: string, ta: boolean) =>
  ta ? s.split('|')[1] || s.split('|')[0] : s.split('|')[0]
export const activities = [
  [
    'reaction-time-test',
    0,
    'Reaction Speed|எதிர்வினை வேகம்',
    'How fast are your reflexes?|உங்கள் வேகத்தை அளவிடுங்கள்',
    'Tap when the panel turns green. Finish five rounds without guessing.|பச்சை தெரிந்தவுடன் தட்டவும். ஐந்து சுற்றுகளை முடிக்கவும்.',
    'Why five rounds?',
    'Your average balances lucky taps against slower ones. Compare on the same device because touch and display latency affect the result.',
    1,
    1,
  ],
  [
    'love-calculator',
    2,
    'Love Calculator|காதல் பொருத்தம்',
    'Find your match percentage.|உங்கள் பொருத்தம் என்ன?',
    'Enter two names to reveal a playful match. For entertainment only.|இரு பெயர்களை உள்ளிடவும். பொழுதுபோக்கிற்கு மட்டும்.',
    'Does name order matter?',
    'No. The names are sorted before calculating a repeatable number. It cannot predict a relationship.',
    1,
    0,
  ],
  [
    'memory-test',
    1,
    'Memory Power|நினைவாற்றல்',
    'Remember the glowing tiles.|ஒளிரும் கட்டங்களை நினைவில் கொள்க',
    'Study the pattern, then tap the same tiles in any order. A miss ends the run.|பார்த்த கட்டங்களை எந்த வரிசையிலும் தொடுங்கள். தவறினால் ஆட்டம் முடியும்.',
    'How can I remember more?',
    'Group nearby squares into familiar shapes. Start with the corners and use them as anchors when the lights disappear.',
    2,
    2,
  ],
  [
    'guess-the-movie',
    0,
    'Guess the Movie|படத்தை ஊகி',
    'Decode the emoji clues.|எமோஜியில் படத்தைக் கண்டுபிடி',
    'Pick a cinema and guess each title before the clock runs out. Hints are free.|திரையுலகைத் தேர்ந்து நேரம் முடியும் முன் படத்தைக் கண்டுபிடி.',
    'What changes on hard mode?',
    'You get eight seconds per clue instead of twenty. Read the symbols together as a plot or a title.',
    2,
    2,
  ],
  [
    'typing-speed-test',
    1,
    'Typing Speed|தட்டச்சு வேகம்',
    'Race the clock in English.|ஆங்கிலத்தில் வேகமாக தட்டச்சு செய்',
    'Copy the English passage. The timer starts on your first character. Correct mistakes with backspace.|ஆங்கில உரையைத் தட்டச்சு செய்க. முதல் எழுத்தில் நேரம் தொடங்கும்.',
    'How is WPM calculated?',
    'Five correct characters count as one word. Accuracy compares the final text with the prompt, including spaces and punctuation.',
    1,
    2,
  ],
  [
    'brain-age-test',
    1,
    'Brain Age|மூளை வயது',
    'Try four mental skills.|நான்கு திறன்களைச் சோதிக்கவும்',
    'Remember a code and solve a mix of timed questions. For fun only, not a scientific or medical assessment.|குறியீட்டை நினைவில் வைத்து விடையளி. இது அறிவியல் அல்லது மருத்துவ மதிப்பீடு இல்லை.',
    'What does the number mean?',
    'Correct answers earn points and quicker answers earn a bonus. The playful age is a game label and says nothing about cognitive health.',
    2,
    3,
  ],
  [
    'friendship-test',
    2,
    'Friendship Test|நட்பு சோதனை',
    'How in sync are you?|உங்கள் நட்பு எப்படி?',
    'Enter two names and answer for your friendship. Compare answers with your friend afterwards.|இரு பெயர்களையும் இட்டு உங்கள் நட்பைப் பற்றி விடையளியுங்கள்.',
    'Can we play separately?',
    'Yes. Send a challenge link and compare percentages. Your names stay out of the link.',
    2,
    0,
  ],
  [
    'personality-test',
    3,
    'Personality Quiz|ஆளுமை வினாடி வினா',
    'Discover your social style.|உங்கள் பாணி என்ன?',
    'Pick a theme and choose what feels right ten times. For entertainment only, never a diagnosis.|ஒரு தலைப்பைத் தேர்ந்து பத்து முறை பதிலளி. இது பொழுதுபோக்கு மட்டுமே.',
    'Is there a right answer?',
    'No. Each choice adds one vote to a style. The largest count wins, while a tie indicates a blend.',
    3,
    0,
  ],
  [
    'spin-the-wheel',
    4,
    'Spin the Wheel|சக்கரத்தைச் சுழற்று',
    'Let chance make the call.|அதிர்ஷ்டம் முடிவு செய்யட்டும்',
    'Edit the slices or pick a template, then spin. Choices are saved on this device.|விருப்பங்களை மாற்றிச் சுழற்றவும். இந்த சாதனத்தில் சேமிக்கப்படும்.',
    'Are slices equally likely?',
    'Every slice has equal weight. Repeating a choice gives it more chances. Avoid using this game for financial decisions.',
    1,
    0,
  ],
  [
    'daily-puzzle',
    1,
    'Daily Brain Puzzle|தினசரி புதிர்',
    'A fresh puzzle every day.|தினமும் ஒரு புதிய புதிர்',
    'Solve today’s puzzle. One correct completion per UTC day counts toward your streak.|இன்றைய புதிருக்கு விடையளி. UTC நாளுக்கு ஒரு முறை மட்டுமே கணக்கிடப்படும்.',
    'When does it reset?',
    'A new puzzle arrives at midnight UTC (5:30 AM in India). Play on the same browser each day to maintain your streak.',
    1,
    2,
  ],
].map(([slug, group, title, desc, instructions, q, a, min, difficulty], id) => ({
  id,
  slug: String(slug),
  group: Number(group),
  title: String(title),
  desc: String(desc),
  instructions: String(instructions),
  q: String(q),
  a: String(a),
  min,
  difficulty: Number(difficulty),
}))
export type Activity = (typeof activities)[number]
export type Config = {
  disabled?: number[]
  ads?: boolean
  placements?: string[]
  questions?: Record<string, string[][]>
  daily?: Record<string, string[]>
}
export const site = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
export const legal: Record<string, string> = {
  about:
    'FunVerse is a collection of short games and quizzes for solo play and friendly challenges. No sign-in is needed. Take breaks between rounds and keep competition friendly.',
  privacy:
    'Game history, preferences, wheel options and scores stay in browser storage. Names are processed on your device. Downloads may contain names. Sharing sends text to the service you choose. Our hosting provider processes requests including IP addresses for delivery and security. Optional Google services may receive device identifiers, IP and usage data with permission. You can withdraw permission under Privacy choices and clear site data in your browser. Submitted feedback is stored for administrator review until removed. Contact us about access or deletion.',
  terms:
    'Use FunVerse for personal entertainment. Do not automate plays, interfere with the service or misuse advertising. Results are provided as is. You are responsible for the choices you enter and share. Local records may be lost when you clear site data.',
  cookies:
    'We use local storage for progress and settings. Optional Google Analytics and advertising can use cookies for audience measurement and ad delivery. They are off until you opt in. Change settings under Privacy choices and clear existing cookies in your browser.',
  contact:
    'Send a suggestion, accessibility issue or bug report. Include the activity and device type, and leave out sensitive personal details.',
  disclaimer:
    'All quizzes, age labels, matches and scores are for entertainment. They do not measure intelligence or diagnose health, personality or relationships. Movie titles identify quiz answers only. FunVerse has no affiliation with their owners.',
}
