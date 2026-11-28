import type { EssayLevel, LevelDef, LevelPayload, ListeningLevel, Mcq, ReadingLevel, SpeakingLevel } from "./types.ts";

export interface DuelPack {
  id: string;
  skill: "listening" | "reading" | "writing";
  title: string;
  blurb: string;
  script?: { speaker: string; text: string }[];
  items: Mcq[];
}

export const LEVELS: LevelDef[] = [
  { id: "spk-1", skill: "speaking", order: 1, boss: false, title: "Trailhead talk", blurb: "Three Part 1 questions. Answer, reason, example.", minutes: 4, kind: "speaking" },
  { id: "spk-2", skill: "speaking", order: 2, boss: false, title: "Word-bomb ridge", blurb: "Use the target words, upgrade a sentence, then don't stop.", minutes: 5, kind: "speaking" },
  { id: "spk-3", skill: "speaking", order: 3, boss: false, title: "Cue-card peak", blurb: "One minute to prepare. Two minutes to talk.", minutes: 5, kind: "speaking" },
  { id: "spk-4", skill: "speaking", order: 4, boss: true, title: "Examiner eagle", blurb: "A short mock: Part 1, a cue card, and Part 3.", minutes: 7, kind: "speaking" },
  { id: "lis-1", skill: "listening", order: 1, boss: false, title: "Ferry forms", blurb: "A phone booking. Spelling and numbers count.", minutes: 4, kind: "listening" },
  { id: "lis-2", skill: "listening", order: 2, boss: false, title: "Current choices", blurb: "A short lecture. Four multiple-choice questions.", minutes: 4, kind: "listening" },
  { id: "lis-3", skill: "listening", order: 3, boss: false, title: "Rapids", blurb: "Ten numbers, dates, and spellings. Fast.", minutes: 4, kind: "listening" },
  { id: "lis-4", skill: "listening", order: 4, boss: true, title: "Delta mock", blurb: "Form, choices, and a site map.", minutes: 7, kind: "listening" },
  { id: "rea-1", skill: "reading", order: 1, boss: false, title: "True trail", blurb: "A short passage. True, False, or Not Given.", minutes: 4, kind: "reading" },
  { id: "rea-2", skill: "reading", order: 2, boss: false, title: "Canopy headings", blurb: "Match each paragraph to the right heading.", minutes: 4, kind: "reading" },
  { id: "rea-3", skill: "reading", order: 3, boss: false, title: "Skim sprint", blurb: "A timed skim, then a vocabulary match.", minutes: 4, kind: "reading" },
  { id: "rea-4", skill: "reading", order: 4, boss: true, title: "Deepwood paper", blurb: "A longer mixed passage. The boss of the forest.", minutes: 7, kind: "reading" },
  { id: "wri-1", skill: "writing", order: 1, boss: false, title: "Linker gate", blurb: "Pick the linking word that actually fits.", minutes: 3, kind: "writing-choice" },
  { id: "wri-2", skill: "writing", order: 2, boss: false, title: "Chart keep", blurb: "Describe a bar chart. Short Task 1.", minutes: 6, kind: "writing-essay" },
  { id: "wri-3", skill: "writing", order: 3, boss: false, title: "Paraphrase court", blurb: "Fix the sentence, then say it another way.", minutes: 5, kind: "writing-para" },
  { id: "wri-4", skill: "writing", order: 4, boss: true, title: "Throne essay", blurb: "A seven-minute Task 2 sprint.", minutes: 7, kind: "writing-essay" },
];

const speaking: Record<string, SpeakingLevel> = {
  "spk-1": {
    kind: "speaking",
    intro: "Part 1 is a conversation, not a speech. Three or four sentences are enough: answer, reason, example.",
    stages: [
      {
        type: "part1",
        prompt: "Do you live in a house or a flat?",
        tip: "Don't stop at “a flat”. Add the area and one sensory detail.",
        tipBn: "শুধু a flat বললেই হবে না। এলাকার নাম আর একটা ছোট বিবরণ যোগ করো।",
        seconds: 35,
        model: "I live in a flat in Mirpur, in Dhaka. It's on the fourth floor, so the main road is noisy, but we get a breeze in the evening. I like it because the market is close and I can walk there after work.",
      },
      {
        type: "part1",
        prompt: "What do you like about the neighbourhood where you live?",
        tip: "Name one place and say why it matters on a normal day.",
        tipBn: "একটা জায়গার নাম বলো, আর সাধারণ দিনে সেটা কেন দরকার।",
        seconds: 35,
        model: "What I like most is the local market, because I can buy vegetables without sitting in traffic. The streets do flood when it rains hard, so the neighbourhood still needs better drainage, but the people are easy to talk to.",
      },
      {
        type: "part1",
        prompt: "How do you usually travel to work?",
        tip: "Compare two ways of travelling. Comparison sounds closer to Band 7.",
        tipBn: "দুইভাবে যাওয়ার তুলনা করো। তুলনা করলে উত্তর Band 7-এর কাছাকাছি শোনায়।",
        seconds: 40,
        model: "I usually take the bus, although it is slow when it rains. If I have a site visit on the other side of the city, I book a ride, because carrying equipment on a crowded bus is difficult. I would use a metro every day if the line reached my office.",
      },
    ],
  },
  "spk-2": {
    kind: "speaking",
    intro: "Three small games. Use the words in real sentences, upgrade a weak line, then keep talking for a full minute.",
    stages: [
      {
        type: "bomb",
        prompt: "Describe a problem with water in your city, and say what should be done.",
        words: ["drainage", "community", "reliable"],
        seconds: 50,
        tip: "Put each word inside a sentence. A list does not count.",
        tipBn: "প্রতিটা শব্দ একটা পুরো বাক্যে বসাও। তালিকা করে বললে হবে না।",
      },
      {
        type: "upgrade",
        items: [
          {
            id: "u1",
            band5: "The water is bad and people get sick.",
            hint: "Name a cause and a result. Use because or which.",
            hintBn: "কারণ আর ফলাফল বলো। because বা which ব্যবহার করো।",
          },
          {
            id: "u2",
            band5: "Government should do something about traffic.",
            hint: "Say who should act, what they should do, and why.",
            hintBn: "কে কী করবে, আর কেন — এই তিনটা বলো।",
          },
        ],
      },
      {
        type: "dontstop",
        prompt: "Talk about a place in Dhaka you would take a visitor, and why.",
        seconds: 60,
        tip: "A short silence is fine. A long empty gap costs a heart.",
        tipBn: "ছোট চুপ থাকা ঠিক আছে। অনেকক্ষণ থেমে গেলে একটা হার্ট যাবে।",
      },
    ],
  },
  "spk-3": {
    kind: "speaking",
    intro: "This is the cue card. You get one minute to think, then up to two minutes to speak. On test day the clock starts immediately. Here it starts when you tap the mic, so a slow phone does not steal your time.",
    stages: [
      {
        type: "part2",
        topic: "Describe a public place in your city that should be improved.",
        points: ["Where it is", "What it is like now", "What should change", "And explain how that would help people"],
        prep: 60,
        talk: 120,
        tip: "Cover all four points. Spend the most time on the last one.",
        tipBn: "চারটা পয়েন্টই ধরো। শেষ পয়েন্টে একটু বেশি সময় দাও।",
        model: "I'd like to talk about the market lane near our office in Mirpur. At the moment it floods after an hour of rain, and the open drain smells, so people walk in the road. The city should cover the drain, raise the footpath, and add lights. That would help because vendors could stay open in the evening and children would not have to step through dirty water on the way to school.",
      },
    ],
  },
  "spk-4": {
    kind: "speaking",
    intro: "Boss battle. A short mock, not the full 11 to 14 minutes. Ms Rahman will still mark the whole transcript as one performance.",
    stages: [
      {
        type: "part1",
        prompt: "What kind of work do you do?",
        tip: "Job, who it helps, and one daily task.",
        tipBn: "কাজ কী, কাকে সাহায্য করে, আর দিনে একটা কাজের উদাহরণ দাও।",
        seconds: 35,
        model: "I work for an NGO on WASH, which means water, sanitation, and hygiene, mostly in urban neighbourhoods. A typical day might be a site visit in the morning and then writing notes so the community and the city engineers have the same picture of the problem.",
      },
      {
        type: "part2",
        topic: "Describe an environmental problem in your country.",
        points: ["What it is", "What causes it", "Who is affected", "And explain what should happen next"],
        prep: 40,
        talk: 70,
        tip: "Stay with one problem. Depth beats a list of crises.",
        tipBn: "একটা সমস্যায় থাকো। অনেক সমস্যার তালিকা নয়, একটার গভীরে যাও।",
        model: "The problem I keep seeing is waterlogging in Dhaka after monsoon rain. Drains built for a smaller city fill with plastic, so a short storm floods whole lanes. It hits people in low-lying areas hardest, because they lose hours of work and children walk through dirty water. The next step should be regular drain cleaning plus a proper waste service, rather than waiting for a completely new sewer.",
      },
      {
        type: "part3",
        prompt: "Who should pay for better sanitation in large cities: the government, residents, or private companies?",
        tip: "Pick a side, then give one reason the other side is not enough.",
        tipBn: "একপক্ষ বেছে নাও, তারপর বলো অন্য পক্ষ একা কেন যথেষ্ট নয়।",
        seconds: 45,
        model: "I think the government has to lead, because a sewer is a public system and private companies will only serve people who can pay. Residents should pay a fair tariff so the service can be maintained, but the basic network should not depend on a household's income. Companies can help with treatment plants, although the city needs to set the rules.",
      },
    ],
  },
};

const listening: Record<string, ListeningLevel> = {
  "lis-1": {
    kind: "listening",
    intro: "You will hear the call once, plus two replays. Write exactly what you hear. Capitals matter for names.",
    sections: [
      {
        type: "form",
        title: "WASH workshop booking",
        replays: 2,
        script: [
          { speaker: "Reception", text: "Good afternoon, WASH Learning Circle. How can I help?" },
          { speaker: "Farzana", text: "Hello. I'd like to register for the rainwater workshop." },
          { speaker: "Reception", text: "Of course. Can I take your full name?" },
          { speaker: "Farzana", text: "Yes. It's Farzana Karim. That's K-A-R-I-M." },
          { speaker: "Reception", text: "Thank you. Which organisation are you with?" },
          { speaker: "Farzana", text: "I work at Dhaka WASA." },
          { speaker: "Reception", text: "The session is on the ninth of January, starting at two thirty in the afternoon. You'll be in room C-14, on the second floor." },
          { speaker: "Farzana", text: "Is there a fee?" },
          { speaker: "Reception", text: "Yes. It's four hundred and fifty taka, payable at the desk." },
        ],
        fields: [
          { id: "name", label: "Full name", answer: "Farzana Karim" },
          { id: "org", label: "Organisation", answer: "Dhaka WASA", accept: ["Dhaka Wasa"] },
          { id: "date", label: "Date", answer: "9 January", accept: ["9th January", "ninth of January", "9 Jan", "January 9"] },
          { id: "time", label: "Start time", answer: "2:30 pm", accept: ["2.30 pm", "14:30", "2:30", "two thirty"] },
          { id: "room", label: "Room", answer: "C-14", accept: ["C14", "c 14"] },
          { id: "fee", label: "Fee in taka", answer: "450", accept: ["450 taka"] },
        ],
      },
    ],
  },
  "lis-2": {
    kind: "listening",
    intro: "A municipal engineer is giving a short briefing. Answer while you listen, or straight after.",
    sections: [
      {
        type: "mcq",
        title: "Why the lanes flood",
        replays: 2,
        script: [
          { speaker: "Engineer", text: "Urban flooding in Dhaka is not only a problem of heavy rain. I want to make three points. First, many neighbourhood drains were built for a smaller city, so they overflow when one intense storm arrives." },
          { speaker: "Engineer", text: "Second, solid waste, especially plastic bags, reduces the capacity of those drains well before the rain starts. Third, pumps can protect low-lying roads, but only if they are switched on early and maintained through the monsoon." },
          { speaker: "Engineer", text: "I don't accept the idea that flooding is unavoidable. Better waste collection would do more, in the short term, than waiting for a completely new sewer. Please walk a drain after the next storm and record where it failed, rather than relying only on a city-wide map." },
        ],
        questions: [
          {
            prompt: "Why do many drains overflow in a single storm?",
            options: ["They were built for a smaller city.", "The pumps are too powerful.", "Residents prefer to use the river."],
            answer: 0,
            explain: "She says the drains were built for a smaller city.",
            explainBn: "তিনি বলেছেন ড্রেনগুলো ছোট শহরের জন্য বানানো।",
          },
          {
            prompt: "What reduces drain capacity before the rain begins?",
            options: ["A new sewer system", "Solid waste, especially plastic", "Engineers walking the lanes"],
            answer: 1,
            explain: "Plastic and other solid waste block the drains first.",
            explainBn: "প্লাস্টিকসহ কঠিন বর্জ্য আগেই ড্রেন বন্ধ করে দেয়।",
          },
          {
            prompt: "What is her view of flooding?",
            options: ["Only a new sewer can help.", "It is unavoidable every monsoon.", "It can be reduced, and is not unavoidable."],
            answer: 2,
            explain: "She rejects the idea that flooding is unavoidable.",
            explainBn: "তিনি মানেন না যে বন্যা এড়ানো যায় না।",
          },
          {
            prompt: "What does she ask the engineers to do?",
            options: ["Turn the pumps off to save fuel.", "Walk a drain after a storm and note where it failed.", "Stay in the office and update the map only."],
            answer: 1,
            explain: "The last instruction is to walk a drain and record failures.",
            explainBn: "শেষ কথা হলো ঝড়ের পর ড্রেন হেঁটে দেখে ব্যর্থতার জায়গা লিখে রাখা।",
          },
        ],
      },
    ],
  },
  "lis-3": {
    kind: "listening",
    intro: "You hear each item once. Type it before the fuse burns down. This round has 10 items, so 8 correct is a clean pass.",
    sections: [
      {
        type: "speed",
        title: "Numbers, dates, spellings",
        items: [
          { kind: "spelling", spoken: "The settlement is spelled K-A-R-A-I-L. Karail.", answer: "Karail" },
          { kind: "number", spoken: "The figure is fourteen point six million.", answer: "14.6 million", accept: ["14.6", "fourteen point six million"] },
          { kind: "date", spoken: "The visit is on the third of June.", answer: "3 June", accept: ["3rd June", "June 3", "third of June"] },
          { kind: "spelling", spoken: "The river is the Buriganga. B-U-R-I-G-A-N-G-A.", answer: "Buriganga" },
          { kind: "number", spoken: "The fee is four hundred and fifty taka.", answer: "450", accept: ["450 taka"] },
          { kind: "code", spoken: "Please go to room B 12.", answer: "B12", accept: ["B-12", "B 12"] },
          { kind: "spelling", spoken: "The upazila is Tongi. T-O-N-G-I.", answer: "Tongi" },
          { kind: "number", spoken: "Coverage rose to thirty seven percent.", answer: "37%", accept: ["37", "37 percent"] },
          { kind: "date", spoken: "The deadline is the twelfth of March.", answer: "12 March", accept: ["12th March", "March 12", "twelfth of March"] },
          { kind: "spelling", spoken: "The city is Narayanganj. N-A-R-A-Y-A-N-G-A-N-J.", answer: "Narayanganj" },
        ],
      },
    ],
  },
  "lis-4": {
    kind: "listening",
    intro: "Boss of the river. Three short sections. You can replay each one twice.",
    sections: [
      {
        type: "form",
        title: "Site visit note",
        replays: 2,
        script: [
          { speaker: "Lead", text: "Sohag, the community visit is confirmed. Meet the caretaker, Mr Rahim, at the north gate." },
          { speaker: "Lead", text: "Arrive at nine fifteen. The tank we are inspecting is number T-4. If it rains, the backup room is the school office." },
        ],
        fields: [
          { id: "who", label: "Caretaker", answer: "Mr Rahim", accept: ["Rahim"] },
          { id: "time", label: "Arrival", answer: "9:15", accept: ["9.15", "09:15", "nine fifteen"] },
          { id: "tank", label: "Tank number", answer: "T-4", accept: ["T4", "T 4"] },
        ],
      },
      {
        type: "mcq",
        title: "What the caretaker adds",
        replays: 2,
        script: [
          { speaker: "Rahim", text: "The handpump works, but the soak pit overflowed twice last July. We need the pit emptied before the next monsoon, not a new building." },
          { speaker: "Rahim", text: "Please don't schedule the visit on Friday, because the yard is used for prayer and the lane is blocked." },
        ],
        questions: [
          {
            prompt: "What does Mr Rahim want done first?",
            options: ["A new building", "The soak pit emptied before the monsoon", "The handpump removed"],
            answer: 1,
            explain: "He asks for the pit to be emptied, not a new building.",
            explainBn: "তিনি নতুন ভবন নয়, বর্ষার আগে সোকপিট খালি করতে বলেছেন।",
          },
          {
            prompt: "Why should the team avoid Friday?",
            options: ["The office is closed for stock-taking.", "The yard is used for prayer and the lane is blocked.", "The tank is painted on Fridays."],
            answer: 1,
            explain: "Friday is prayer time and the lane is blocked.",
            explainBn: "শুক্রবার নামাজ হয়, আর গলি আটকে থাকে।",
          },
        ],
      },
      {
        type: "map",
        title: "Community water point",
        replays: 2,
        script: [
          { speaker: "Guide", text: "Walk in from the north gate. The green filtration tank is on your left, beside the river. Follow the brick path and you will see the tube well in the centre of the yard." },
          { speaker: "Guide", text: "The handwashing station is to the right of the tube well, just before the toilets. The toilet block sits south of the handwashing station. The soak pit is west of the toilets, and the small office is in the south-east corner." },
        ],
        places: [
          { id: "A", label: "Filtration tank", x: 18, y: 24 },
          { id: "B", label: "Tube well", x: 48, y: 36 },
          { id: "C", label: "Handwashing", x: 72, y: 32 },
          { id: "D", label: "Toilets", x: 68, y: 62 },
          { id: "E", label: "Soak pit", x: 40, y: 70 },
          { id: "F", label: "Office", x: 82, y: 78 },
        ],
        questions: [
          { prompt: "Where is the filtration tank?", answer: "A", explain: "It is on the left, beside the river.", explainBn: "এটা বাঁয়ে, নদীর পাশে।" },
          { prompt: "Where is the handwashing station?", answer: "C", explain: "It is to the right of the tube well.", explainBn: "টিউবওয়েলের ডানে।" },
          { prompt: "Where is the soak pit?", answer: "E", explain: "It is west of the toilets.", explainBn: "টয়লেটের পশ্চিমে।" },
        ],
      },
    ],
  },
};

const reading: Record<string, ReadingLevel> = {
  "rea-1": {
    kind: "reading",
    intro: "TRUE means the passage says it. FALSE means the passage says the opposite. NOT GIVEN means it is not there. Don't use your own knowledge of Dhaka.",
    title: "Water at home in informal settlements",
    source: "Practice passage written for IELTS Quest.",
    passage: `In many of Dhaka's informal settlements, a household's water source is not the same every day. A study of four neighbourhoods found that families often combined a shared standpipe with water bought from vendors. Standpipe hours were short, usually early morning, and queues formed before sunrise. Vendors charged more per litre, yet some residents preferred them because the water arrived at the door during working hours.

Researchers noted that storing water in open buckets raised the chance of contamination, even when the standpipe itself had been treated. They did not measure how many children missed school because of water collection. The authors argue that longer standpipe hours would help, but only if storage containers are covered and cleaned. They also warn that a new pipe network, by itself, does not guarantee safe water at the point of use.`,
    questions: [
      {
        type: "tfng",
        prompt: "Families in the study relied on only one source of water.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 1,
        explain: "They combined a standpipe with vendor water.",
        explainBn: "তারা স্ট্যান্ডপাইপ আর ভেন্ডরের পানি একসাথে ব্যবহার করত।",
      },
      {
        type: "tfng",
        prompt: "Vendor water cost more per litre than standpipe water.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 0,
        explain: "The passage says vendors charged more per litre.",
        explainBn: "লেখাতে আছে ভেন্ডররা প্রতি লিটারে বেশি নিত।",
      },
      {
        type: "tfng",
        prompt: "The researchers counted how many children missed school to collect water.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 1,
        explain: "They explicitly did not measure school absence.",
        explainBn: "তারা স্কুল কামাই মাপেননি। তাই কথাটা FALSE।",
      },
      {
        type: "tfng",
        prompt: "Most families in the study owned a private pump.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 2,
        explain: "Pumps are never mentioned, so this is Not Given.",
        explainBn: "পাম্পের কথা নেই। তাই NOT GIVEN।",
      },
    ],
  },
  "rea-2": {
    kind: "reading",
    intro: "Each paragraph has one best heading. In the real exam a heading is used only once. Here, choose the best heading for the paragraph in front of you.",
    title: "Tools planners actually use",
    source: "Practice passage written for IELTS Quest.",
    passage: `A. Participatory mapping. Residents walk a lane with a facilitator and mark the taps that run dry, the drains that smell, and the paths children actually use. The map is rough, but it shows daily life in a way a satellite image cannot.

B. Zoning. A zoning plan separates housing, workshops, and wetlands on paper. In a fast-growing city the paper is often late. Workshops appear inside housing blocks long before the plan is revised.

C. Drainage masterplans. These plans follow where water wants to go, not only where the roads already are. They fail when new buildings pave the canals that the plan still treats as open.

D. Incremental housing. Instead of replacing a settlement in one project, the city upgrades drains, paths, and toilets in stages, while people stay in their homes. It is slower to photograph and often fairer to live through.`,
    questions: [
      {
        type: "mcq",
        prompt: "Heading for paragraph A",
        options: ["Drawing a map with the people who live there", "Separating land uses on an official plan", "Moving everyone to new flats", "Following the slope of the water"],
        answer: 0,
        explain: "Residents walk the lane and mark problems. That is participatory mapping.",
        explainBn: "বাসিন্দারা গলি হেঁটে সমস্যা দাগায়। এটা participatory mapping।",
      },
      {
        type: "mcq",
        prompt: "Heading for paragraph B",
        options: ["A plan that separates uses, but often arrives late", "Cleaning drains by hand", "Building toilets in stages", "Charging vendors a fee"],
        answer: 0,
        explain: "Zoning separates uses on paper and is often overtaken by the real city.",
        explainBn: "জোনিং কাগজে আলাদা করে, কিন্তু শহর তার আগেই বদলে যায়।",
      },
      {
        type: "mcq",
        prompt: "Heading for paragraph C",
        options: ["A water plan that breaks when canals are paved", "A survey of school attendance", "A rule about Friday visits", "A design for private cars"],
        answer: 0,
        explain: "The masterplan follows water and fails if canals are built over.",
        explainBn: "পানির পথ অনুসরণ করে, আর খাল বন্ধ হলে পরিকল্পনা ব্যর্থ হয়।",
      },
      {
        type: "mcq",
        prompt: "Heading for paragraph D",
        options: ["Upgrading a place in stages while people remain", "Building one new town far away", "Banning workshops", "Replacing standpipes with vendors"],
        answer: 0,
        explain: "Incremental housing improves services without moving people out first.",
        explainBn: "মানুষকে না সরিয়ে ধাপে ধাপে উন্নতি করা হয়।",
      },
    ],
  },
  "rea-3": {
    kind: "reading",
    intro: "You have just over a minute to skim. Answer the three questions before the timer ends. Vocabulary comes after, with no clock.",
    title: "Plastic in the drains",
    source: "Practice passage written for IELTS Quest.",
    timedSeconds: 70,
    passage: `Blocked drains are now a routine cause of waterlogging in Dhaka. After a short, intense storm, water rises in lanes whose drains are already half full of plastic bags, food waste, and silt. The rain is the trigger. The blockage is the reason a modest storm can close a road.

City crews clear main canals before the monsoon, yet smaller neighbourhood drains are cleaned less often. Households that have no regular collection leave bags beside the lane, and those bags move into the drain with the first runoff. Engineers interviewed for a municipal review said that a weekly collection in the worst wards would recover more capacity, this year, than a promise of a new underground sewer in the next decade.

The review did not estimate the cost of that weekly collection. It did say that pumps cannot compensate for a drain that is already packed with waste.`,
    questions: [
      {
        type: "mcq",
        prompt: "What does the writer treat as the reason a modest storm floods a road?",
        options: ["The blockage already in the drain", "The weekly market", "A new underground sewer"],
        answer: 0,
        explain: "The rain is only the trigger. The blockage is the reason.",
        explainBn: "বৃষ্টি শুধু ট্রিগার। আসল কারণ ড্রেনের আটকানো অংশ।",
      },
      {
        type: "mcq",
        prompt: "What do engineers say would help sooner?",
        options: ["Waiting a decade for a new sewer", "Weekly waste collection in the worst wards", "Closing the main canals"],
        answer: 1,
        explain: "Weekly collection would recover capacity this year.",
        explainBn: "সবচেয়ে খারাপ ওয়ার্ডে সাপ্তাহিক বর্জ্য সংগ্রহ এ বছরই কাজে লাগবে।",
      },
      {
        type: "mcq",
        prompt: "What did the review not do?",
        options: ["Mention pumps", "Estimate the cost of weekly collection", "Describe plastic in drains"],
        answer: 1,
        explain: "It did not estimate the cost. That is stated.",
        explainBn: "সাপ্তাহিক সংগ্রহের খরচ তারা হিসাব করেনি।",
      },
    ],
    vocab: [
      {
        prompt: "In this passage, “waterlogging” means…",
        options: ["Water sitting where people need to walk or drive", "A method of treating drinking water", "A tax on bottled water"],
        answer: 0,
        explain: "Water rises in the lanes and can close a road.",
        explainBn: "গলি আর রাস্তায় পানি জমে চলাচল বন্ধ হয়।",
      },
      {
        prompt: "“Runoff” here is closest to…",
        options: ["Rainwater flowing over the ground", "A formal election", "A broken pump handle"],
        answer: 0,
        explain: "The bags move with the first flow of storm water.",
        explainBn: "প্রথম বৃষ্টির পানির স্রোতের সাথে ব্যাগগুলো ড্রেনে যায়।",
      },
      {
        prompt: "“Capacity” of a drain means…",
        options: ["How much water it can carry", "The name of the ward", "The colour of the water"],
        answer: 0,
        explain: "Waste reduces how much water the drain can carry.",
        explainBn: "বর্জ্য ড্রেন কতটুকু পানি নিতে পারে তা কমিয়ে দেয়।",
      },
      {
        prompt: "“Compensate” in the last sentence means…",
        options: ["Make up for a problem", "Send a bill", "Measure a child"],
        answer: 0,
        explain: "Pumps cannot make up for a drain packed with waste.",
        explainBn: "আবর্জনায় ভরা ড্রেনের ক্ষতি পাম্প পূরণ করতে পারে না।",
      },
    ],
  },
  "rea-4": {
    kind: "reading",
    intro: "Boss paper. Mixed questions, no trick from outside knowledge. The real IELTS passages are longer. This one is sized for a single sitting.",
    title: "Paying for urban sanitation",
    source: "Practice passage written for IELTS Quest.",
    passage: `Extending sewer pipes across a large city is expensive, and the households that most need the service are often the least able to fund it through tariffs alone. A review of municipal WASH budgets in South Asian cities found three patterns.

First, capital grants from central government build treatment plants that photograph well, while the unglamorous work of emptying pits and paying collectors is left to annual budgets that shrink. Second, private operators will extend a network where bills are paid on time, which tends to mean higher-income wards. Third, community toilets can fill a gap quickly, but they close when there is no one paid to clean them.

The reviewers do not claim that tariffs are unnecessary. They argue that a small, reliable public subsidy for operation is more useful than a large construction project with no money left to run it. They did not compare sanitation spending with spending on roads.`,
    questions: [
      {
        type: "tfng",
        prompt: "The households with the greatest need can usually fund sewers through tariffs alone.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 1,
        explain: "The opening says those households are often the least able to fund the service through tariffs alone.",
        explainBn: "যাদের সবচেয়ে দরকার, তারা শুধু বিল দিয়ে এই খরচ জোগাতে পারে না।",
      },
      {
        type: "tfng",
        prompt: "The review compared sanitation budgets with road budgets.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 1,
        explain: "The last sentence says they did not make that comparison.",
        explainBn: "শেষ বাক্যে বলা হয়েছে তারা এই তুলনা করেনি।",
      },
      {
        type: "mcq",
        prompt: "What happens to pit emptying, according to the first pattern?",
        options: ["It is funded by capital grants for treatment plants.", "It is left to annual budgets that shrink.", "It is banned."],
        answer: 1,
        explain: "Construction gets the grant. Emptying is left to shrinking annual budgets.",
        explainBn: "বড় নির্মাণে টাকা যায়। পিট খালি করার টাকা কমে যাওয়া বার্ষিক বাজেটে পড়ে থাকে।",
      },
      {
        type: "mcq",
        prompt: "Where are private operators most willing to extend a network?",
        options: ["Wards where bills are paid on time", "Every informal settlement", "Areas with no roads"],
        answer: 0,
        explain: "They go where bills are paid, which tends to mean higher-income wards.",
        explainBn: "তারা সেখানে যায় যেখানে বিল সময়মতো পরিশোধ হয়।",
      },
      {
        type: "gap",
        prompt: "Community toilets fail when nobody is paid to ______ them.",
        answer: "clean",
        accept: ["clean them"],
        explain: "They close when there is no one paid to clean them.",
        explainBn: "পরিষ্কার করার জন্য কাউকে বেতন না দিলে টয়লেট বন্ধ হয়ে যায়।",
      },
      {
        type: "gap",
        prompt: "The reviewers prefer a small, reliable subsidy for ______ rather than a project with no operating money.",
        answer: "operation",
        accept: ["operations", "operating"],
        explain: "They want money to run the service, not only to build it.",
        explainBn: "তারা চায় পরিচালনার টাকা, শুধু বানানোর টাকা নয়।",
      },
    ],
  },
};

const chart = {
  title: "Households with a piped water connection",
  unit: "% of households",
  note: "Practice figures for this game, not official statistics.",
  categories: ["Gulshan", "Mirpur", "Kamrangirchar", "Demra"],
  series: [
    { name: "2015", values: [92, 61, 28, 34] },
    { name: "2025", values: [96, 78, 47, 41] },
  ],
};

const writingChoice = {
  kind: "writing-choice" as const,
  intro: "Linker lightning. The right word is the one that matches the logic, not the one that sounds formal.",
  items: [
    {
      prompt: "Standpipes are cheap. ___, they often run only in the morning.",
      options: ["However", "Therefore", "For example"],
      answer: 0,
      explain: "The second sentence contrasts with the first. That is however.",
      explainBn: "দ্বিতীয় বাক্য প্রথমটার বিপরীত। তাই however।",
    },
    {
      prompt: "The ward built new drains. ___, waterlogging decreased there the next monsoon.",
      options: ["As a result", "In contrast", "Meanwhile"],
      answer: 0,
      explain: "The second sentence is the result of the first.",
      explainBn: "দ্বিতীয় বাক্য প্রথমটার ফল। তাই as a result।",
    },
    {
      prompt: "___ the population has grown quickly, the pipe network has not kept up.",
      options: ["Although", "Because", "So"],
      answer: 0,
      explain: "Although introduces a contrast between growth and the network.",
      explainBn: "জনসংখ্যা বেড়েছে, কিন্তু পাইপ বাড়েনি। এটা although।",
    },
    {
      prompt: "Vendors fill a gap. ___, they are not a substitute for a safe public supply.",
      options: ["However", "Therefore", "For example"],
      answer: 0,
      explain: "The second clause limits the first. However.",
      explainBn: "দ্বিতীয় অংশ প্রথমটাকে সীমাবদ্ধ করে। however।",
    },
    {
      prompt: "Households store water overnight. ___, they need clean, covered containers.",
      options: ["Therefore", "Whereas", "Instead"],
      answer: 0,
      explain: "The need follows from the storage. Therefore.",
      explainBn: "পানি রেখে দেয়, তাই ঢাকা পাত্র দরকার। therefore।",
    },
    {
      prompt: "Gulshan already has high coverage, ___ Kamrangirchar is still far behind.",
      options: ["whereas", "because", "for example"],
      answer: 0,
      explain: "Whereas compares two different situations.",
      explainBn: "দুই জায়গার পার্থক্য দেখাতে whereas।",
    },
  ] satisfies Mcq[],
};

const writingPara = {
  kind: "writing-para" as const,
  intro: "Fix the sentence first. Then paraphrase three lines without copying a four-word chain.",
  fixes: [
    {
      prompt: "Which sentence is the accurate fix? “The government should to invest more in drainage.”",
      options: ["The government should invest more in drainage.", "The government should investing more in drainage.", "The government should to investment more drainage."],
      answer: 0,
      explain: "After should, use the base verb: invest.",
      explainBn: "should-এর পর verb-এর মূল রূপ বসে: invest।",
    },
    {
      prompt: "Fix: “There is many informations about flooding.”",
      options: ["There is a lot of information about flooding.", "There are many informations about flooding.", "There is many information about flooding."],
      answer: 0,
      explain: "Information is uncountable. “A lot of information” is the clean fix.",
      explainBn: "information গোনা যায় না। বলতে হয় a lot of information।",
    },
    {
      prompt: "Fix: “Despite of the new pipes, the area still floods.”",
      options: ["Despite the new pipes, the area still floods.", "Despite of the new pipes, the area still flood.", "Although of the new pipes, the area still floods."],
      answer: 0,
      explain: "Despite is not followed by of.",
      explainBn: "despite-এর পর of বসে না।",
    },
    {
      prompt: "Fix: “Water pollution is more worse in the dry season.”",
      options: ["Water pollution is worse in the dry season.", "Water pollution is more worse in the dry season.", "Water pollution is worstest in the dry season."],
      answer: 0,
      explain: "Worse is already the comparative. Don't add more.",
      explainBn: "worse নিজেই comparative। more যোগ করা যায় না।",
    },
  ] satisfies Mcq[],
  paraphrases: [
    {
      source: "The city does not have enough safe water for every household.",
      groups: [["lack", "insufficient", "shortage", "inadequate", "not enough"], ["safe", "clean", "potable"], ["households", "homes", "residents", "families"]],
      minWords: 7,
      explain: "Keep the meaning: not enough + safe water + households. Change the shape of the sentence.",
      explainBn: "মানে থাকবে: পর্যাপ্ত নয়, নিরাপদ পানি, ঘর। বাক্যের ছাঁদ বদলাও।",
    },
    {
      source: "Heavy rain blocks the drains because they are full of plastic.",
      groups: [["rain", "rainfall", "storm", "monsoon"], ["drains", "drainage", "sewers"], ["plastic", "waste", "rubbish", "garbage"]],
      minWords: 7,
      explain: "Cause and effect stay. Don't copy “full of plastic” as a chunk if you can say it freshly. A four-word copy fails.",
      explainBn: "কারণ আর ফল থাকবে। টানা চারটা শব্দ হুবহু কপি করলে হবে না।",
    },
    {
      source: "Local people should be involved in planning new water points.",
      groups: [["residents", "communities", "citizens", "local people"], ["involved", "participate", "consulted", "participation"], ["planning", "designing", "siting", "deciding"]],
      minWords: 7,
      explain: "The idea is participation in decisions, not only being told afterwards.",
      explainBn: "মানুষ যেন সিদ্ধান্তে যুক্ত থাকে, শুধু পরে খবর পায় না।",
    },
  ],
};

const task1: EssayLevel = {
  kind: "writing-essay",
  intro: "Task 1, game length. Describe the chart in about 120 words. In the real exam you have 20 minutes and should write at least 150. Mention figures. Don't explain why the city is like this unless the chart shows it.",
  task: 1,
  prompt: "The chart shows the percentage of households with a piped water connection in four areas of Dhaka in 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  minutes: 6,
  minWords: 80,
  targetWords: 120,
  chart,
  dataWords: ["92", "96", "61", "78", "28", "47", "34", "41", "gulshan", "mirpur", "kamrangirchar", "demra"],
  model: "Overall, piped-water coverage rose in every area, but the gap between the highest and lowest areas stayed wide. Gulshan was already at 92% in 2015 and reached 96% in 2025. Mirpur climbed from 61% to 78%, while Kamrangirchar saw the largest gain, from 28% to 47%. Demra increased only from 34% to 41%, so it fell behind Kamrangirchar. In 2025, Gulshan's figure was still more than twice Demra's.",
};

const task2: EssayLevel = {
  kind: "writing-essay",
  intro: "Boss essay, seven minutes. Write at least 120 words, with a view of your own. The real Task 2 is 40 minutes and at least 250 words. This sprint trains the shape: both sides, then your opinion, with a reason and an example.",
  task: 2,
  prompt: "Some people think that large cities should restrict private cars in order to reduce pollution and congestion. Others say this would be unfair to residents who have no reliable alternative. Discuss both views and give your own opinion.",
  minutes: 7,
  minWords: 120,
  targetWords: 170,
  model: "Restricting cars can cut pollution, but only where buses and walking routes are good enough to replace the trip. In a city like Dhaka, many workers cross the city before dawn, and a ban without a bus that actually arrives would punish the people who already lose hours in traffic. I think the fair step is to restrict cars in the busiest core, charge for entry at peak times, and spend that money on frequent buses and safe footpaths. Residents are right to fear a rule that traps them. They are less likely to object if the alternative is visible on the road before the restriction starts.",
};

const PAYLOADS: Record<string, LevelPayload> = {
  ...speaking,
  ...listening,
  ...reading,
  "wri-1": writingChoice,
  "wri-2": task1,
  "wri-3": writingPara,
  "wri-4": task2,
};

export function levelById(id: string): LevelDef {
  const level = LEVELS.find((item) => item.id === id);
  if (!level) throw new Error(`Unknown level ${id}`);
  return level;
}

export function payloadFor(id: string): LevelPayload {
  const payload = PAYLOADS[id];
  if (!payload) throw new Error(`Missing content ${id}`);
  return payload;
}

export const DUELS: DuelPack[] = [
  {
    id: "duel-listen",
    skill: "listening",
    title: "Same current",
    blurb: "One short briefing. Five questions. Pass the phone.",
    script: [
      { speaker: "Trainer", text: "Tomorrow's hygiene session is at the school, not the clinic. It starts at half past ten and lasts forty minutes." },
      { speaker: "Trainer", text: "Please bring the laminated cards, the ones with the handwashing steps, and leave the heavy posters in the office. If it rains, we still run the session indoors." },
    ],
    items: [
      {
        prompt: "Where is the session?",
        options: ["At the clinic", "At the school", "At the office"],
        answer: 1,
        explain: "She says the school, not the clinic.",
        explainBn: "স্কুল, ক্লিনিক নয়।",
      },
      {
        prompt: "When does it start?",
        options: ["At 10:00", "At 10:30", "At 11:30"],
        answer: 1,
        explain: "Half past ten is 10:30.",
        explainBn: "half past ten মানে ১০:৩০।",
      },
      {
        prompt: "How long is it?",
        options: ["Forty minutes", "Half a day", "Ten minutes"],
        answer: 0,
        explain: "It lasts forty minutes.",
        explainBn: "চল্লিশ মিনিট।",
      },
      {
        prompt: "What should they bring?",
        options: ["The heavy posters", "The laminated handwashing cards", "A new pump"],
        answer: 1,
        explain: "Bring the cards. Leave the posters.",
        explainBn: "কার্ড আনতে হবে, পোস্টার অফিসে থাকবে।",
      },
      {
        prompt: "What if it rains?",
        options: ["The session is cancelled.", "They move it to the clinic.", "They still run it indoors."],
        answer: 2,
        explain: "Rain does not cancel it.",
        explainBn: "বৃষ্টিতেও ভেতরে সেশন হবে।",
      },
    ],
  },
  {
    id: "duel-read",
    skill: "reading",
    title: "Same page",
    blurb: "Four True, False, Not Given calls. No listening required.",
    items: [
      {
        prompt: "Passage: “Shared toilets in the lane are cleaned twice a day by a paid caretaker. The project has not yet measured whether illness has fallen.” Statement: The toilets are cleaned by a paid caretaker.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 0,
        explain: "The passage states this directly.",
        explainBn: "সরাসরি বলা আছে। TRUE।",
      },
      {
        prompt: "Statement: Illness among children has already fallen.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 2,
        explain: "The passage says the project has not measured whether illness fell. It never says that illness fell or that it did not, so this is Not Given.",
        explainBn: "তারা মেপেনি রোগ কমেছে কি না। কমেছে, এটাও বলা নেই। তাই NOT GIVEN।",
      },
      {
        prompt: "Statement: The caretaker is a volunteer.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 1,
        explain: "A paid caretaker is the opposite of a volunteer.",
        explainBn: "তাকে বেতন দেওয়া হয়, স্বেচ্ছাসেবক নন। FALSE।",
      },
      {
        prompt: "Statement: The toilets were built in 2019.",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: 2,
        explain: "No year is given.",
        explainBn: "কোনো বছর নেই। NOT GIVEN।",
      },
    ],
  },
  {
    id: "duel-link",
    skill: "writing",
    title: "Same linkers",
    blurb: "Six linking words. Fastest clean sheet wins.",
    items: [
      {
        prompt: "The tank was repaired. ___, water pressure returned the same week.",
        options: ["As a result", "In contrast", "For example"],
        answer: 0,
        explain: "The repair caused the result.",
        explainBn: "মেরামতের ফল। as a result।",
      },
      {
        prompt: "Buses are crowded. ___, many people still prefer them to sitting in a car for two hours.",
        options: ["However", "Therefore", "Namely"],
        answer: 0,
        explain: "Contrast.",
        explainBn: "বিপরীত তথ্য। however।",
      },
      {
        prompt: "___ collection is irregular, waste ends up in the drain.",
        options: ["When", "Despite", "Whereas"],
        answer: 0,
        explain: "When introduces the condition that leads to the result.",
        explainBn: "যখন সংগ্রহ অনিয়মিত, তখন বর্জ্য ড্রেনে যায়।",
      },
      {
        prompt: "The city opened a new park, ___ the nearby canal was left blocked.",
        options: ["but", "because", "for example"],
        answer: 0,
        explain: "But marks the disappointing contrast.",
        explainBn: "পার্ক হয়েছে, কিন্তু খাল আটকে আছে। but।",
      },
      {
        prompt: "Residents were consulted, ___ the design changed.",
        options: ["so", "whereas", "instead"],
        answer: 0,
        explain: "So shows the consequence.",
        explainBn: "পরামর্শ নেওয়া হয়েছিল, তাই নকশা বদলেছে।",
      },
      {
        prompt: "A soak pit is cheap to build. ___, it needs emptying.",
        options: ["At the same time", "For example", "In other words"],
        answer: 0,
        explain: "At the same time adds a limit without cancelling the first point. “In other words” would restate it.",
        explainBn: "সস্তা, কিন্তু খালি করতে হয়। at the same time।",
      },
    ],
  },
];
