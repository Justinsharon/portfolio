// Every word on the page lives here, so it can be changed without touching the 3D code.
export const INTRO = [
  [0.00, 0.17, "Justin S Sharon", "I find business problems worth solving with AI, then lead the product that solves them."],
  [0.21, 0.40, "Three years at Kyndryl", "Cloud and AIOps for enterprise clients. My GenAI idea cut alert response from 28 minutes to 5."],
  [0.44, 0.60, "Now at Masters’ Union", "PGP in Applied AI and Agentic Systems. Vice President of Prod Man, the Product Management Club."],
  [0.66, 0.90, "Eleven projects ahead", "I’m looking for AI consulting and AI product management roles. Each garage shows one project and what came of it."],
];
// One banner in the crowd for each start light: who I am and how I work, in two short lines
export const BANNERS = [
  ["I started out in", "network operations"],
  ["I ask people first,", "then I build"],
  ["Start small, prove it,", "then scale it"],
  ["AI suggests.", "People decide."],
  ["Off duty: Formula One", "and startup news"],
];
export const HINTS = {
  scroll: "Scroll to start", skip: "Hold to skip", hold: "Hold the mouse to drive. Let go to stop. Move it to steer.",
  touch: "Press and hold to drive. Let go to stop. Slide to steer.",
  pit: "Let go to stop at this garage.", next: "Hold for the next project", toCerts: "Hold to see my certificates", toSkills: "Hold to see my skills", toTalk: "Hold to get in touch",
};
export const PLACES = {
  pit: ["Eleven projects", "One in each garage. Let go beside any of them to stop."],
  tower: ["13 certificates", ""],
  toCerts: ["Next, my certificates", ""],
  skills: ["Now, my skills", "Let me walk you through them. There are five walls ahead, one for each type of work. Drive through each one to see what’s in it."],
  lap: ["One full lap", "Those are my skills. Now sit back: the car drives Suzuka by itself, then stops at the podium to show you what the work has earned."],
  podium: ["Recognition", ""],
  end: ["Let’s talk", "I’m looking for AI consulting and AI product management roles."],
};
// n name, r role, big + sub the headline result, p the four side screens, m the clip, l the links
const GH = "https://github.com/";
export const GARAGES = [
 { n:"Kyndryl", r:"Associate Technical Engineer, Aug 2023 to Dec 2026", c:"#c23a34", big:"28 to 5 minutes", sub:"to respond to a network alert", m:"kyndryl",
   p:[["The problem","Network engineers were flooded with repeat alerts, so genuine faults waited in the same queue."],
      ["What I did","I was the product owner. I defined the problem, workflow and priorities. Our automation team built the tool."],
      ["The decision","Prove it with one client first, improve it using feedback from the engineers, then roll it out to two."],
      ["The result","Response time fell by 82%. The idea ranked first of 47 AI submissions inside the company."]],
   l:[], s:"AI transformation, generative AI, process redesign, ServiceNow" },
 { n:"Uravu Labs", r:"Business Development Intern, Founder’s Office, Jan to May 2023", c:"#3a86c4", big:"40% higher", sub:"client conversion", m:"uravu",
   p:[["The problem","Uravu makes water from air. Clients had to see what that was worth to them before they would sign."],
      ["What I did","I ran more than 27 client and investor conversations, from the first call to the proposal and follow-up."],
      ["The decision","Start with the client’s own needs, then answer with a Power BI dashboard and a proof-of-value deck."],
      ["The result","Client conversion went up by 40% during my five months in the Founder’s Office."]],
   l:[], s:"Go-to-market, stakeholder management, Power BI" },
 { n:"FocusMate", r:"Product Lead, Sep 2026 to now", c:"#d9691c", big:"400 students", sub:"surveyed before we built", m:"focusmate",
   p:[["The problem","In our survey of 400 students, 72% said they struggle to focus and 55% struggle to balance study and work."],
      ["What I did","I led the research, wrote the PRD and the user journeys, and decided what to build first."],
      ["The decision","Build Focus Mode and Park the Task first, because they answer the two biggest problems students gave us."],
      ["The result","100 sign-ups before launch and a feature in the PGP newsletter. We’re exploring a tie-up with the Coach LMS team."]],
   l:[], s:"User research, PRDs, feature prioritisation" },
 { n:"MindSukh", r:"Chief Product Officer, Jul 2025 to now", c:"#0f8a83", big:"50+ cases", sub:"tested with a psychiatrist", m:"nia",
   p:[["The problem","Many companies pay for counselling, but the first step is a form and a stranger. Most employees never take it."],
      ["What I did","I own the product strategy and the final say on priorities for Nia, a voice companion in Hindi and English."],
      ["The decision","In a crisis, nobody is asked to dial a helpline. A counsellor joins the same call and Nia stays on the line."],
      ["The result","A working prototype with views for employees, counsellors and HR. HR only ever sees group numbers."]],
   l:[["GitHub",GH+"Justinsharon/mindsukh-nia"],["Open the app","https://mindsukh-ncl2al4fhq-el.a.run.app"]], s:"Product strategy, voice AI, responsible AI" },
 { n:"The Calm Flame", r:"Product and Growth Lead, Apr 2026 to now", c:"#8f2d4a", big:"28 candles", sub:"live in the online store", m:"calmflame",
   p:[["The problem","A handmade candle brand needed its own store, one that people could understand and buy from quickly."],
      ["What I did","I ran research with 50 people, turned it into wireframes with the founder, and built the store myself."],
      ["The decision","Let anyone buy without an account. Signing in is optional and only saves favourites."],
      ["The result","Launched in December 2026 with 28 candles, online payments and delivery across India. Sales data comes next."]],
   l:[["Visit the store","https://thecalmflames.com"]], s:"UX wireframing, go-to-market, product discovery" },
 { n:"Saffron Energy", r:"Product Lead, team of four, Nov 2026", c:"#b5790f", big:"26% to 98%", sub:"alert precision, on simulated hotel data", m:"saffron",
   p:[["The problem","A full hotel on a hot day uses more power. Simple alarms can’t tell that apart from real waste."],
      ["What I did","I led a team of four from the forecasting models to the dashboards, for four types of hotel user."],
      ["The decision","Judge each hour against its weather, guests and events. Recommend a fix, but never control the equipment."],
      ["The result","Precision rose from 26% to 98% on simulated data the model hadn’t seen. We won Best Pitch among 14 teams."]],
   l:[["GitHub",GH+"Justinsharon/saffron-energy-intelligence"],["Open the app","https://saffron-energy-intelligence-kuzpz2jw5we8g56ypzm3hx.streamlit.app"]], s:"AI evaluation, Python, success metrics" },
 { n:"Outreach Agent", r:"Team build for the Sprinto case, Dec 2026", c:"#31479c", big:"104 of 105", sub:"test cases passed on 22 December 2026", m:"outreach",
   p:[["The problem","Sprinto sells security compliance software. Finding companies that need it, and writing to each one, is slow work."],
      ["What we built","Agents that read funding news, score each company, find the right contact, write the first email and handle the replies."],
      ["The decision","A person approves every first email. The agent learns from each edit, and hands over when it doesn’t know the answer."],
      ["The result","It researched 62 companies and found 26 worth contacting. In the demo, every email went to a test inbox."]],
   l:[["GitHub",GH+"Justinsharon/sprinto-lead-discovery"]], s:"Multi-agent systems, lead scoring, AI evaluation, human review" },
 { n:"FindThat", r:"Search Developer, team of three, Dec 2026", c:"#6344b8", big:"100 of 115", sub:"searches had the right file in the top five", m:"findthat",
   p:[["The problem","People remember what a file looked like. They don’t remember its name or where they saved it."],
      ["What I did","I built the voice search and the hybrid search across screenshots, files and browser history."],
      ["The decision","Run it on the user’s own computer, because this is a search through private files."],
      ["The result","The right file was in the top five for 100 of 115 test searches, at about 6 milliseconds each."]],
   l:[["GitHub",GH+"amisha-0709/FindThat"]], s:"RAG, Python, voice AI" },
 { n:"MemoryOps IQ", r:"Solo build, Jun 2026", c:"#1c7fb0", big:"1 of 2,000", sub:"entries selected, Microsoft Agents League", m:"memoryops",
   p:[["The problem","When a system fails, the fix is often in an old incident that nobody can find in time."],
      ["What I did","I designed and built it alone on Azure: 11 AI agents that work through an incident step by step."],
      ["The decision","Search the past in two separate ways and compare the answers before any agent names a cause."],
      ["The result","It suggests a likely cause, a fix and a summary. Selected from 2,000 entries in the hackathon."]],
   l:[["GitHub",GH+"Justinsharon/memoryops-iq"]], s:"Multi-agent systems, Azure, RAG" },
 { n:"BasketBuddy", r:"AI product build, Nov 2026", c:"#2a8a50", big:"3 of 3", sub:"questions it couldn’t answer, it declined", m:"basket",
   p:[["The problem","Search for a grocery item and you get a long list. Shoppers want a straight answer they can trust."],
      ["What I did","I built a shopping assistant that answers questions from a catalogue of about 26,000 products."],
      ["The decision","If the catalogue doesn’t have the answer, say so. A wrong answer costs more trust than no answer."],
      ["The result","I tested it with 11 questions. Three had no answer in the catalogue, and it declined all three."]],
   l:[["GitHub",GH+"Justinsharon/Bigbasket"]], s:"RAG, AI evaluation, Python" },
 { n:"Build Lab", r:"Smaller builds, 2026", c:"#b04a76", big:"3 more builds", sub:"on screen: chess played by voice", m:"voiceplay",
   p:[["VoicePlay","Ludo and chess by voice, in Hindi, English or both, for people who can’t use their hands. Built with a team."],
      ["HealthTwin AI","Turns medical reports, symptoms and habits into one clear summary for the patient."],
      ["Career-Ops India","Seven AI agents that tailor a CV and cover letter to a job in the Indian market."],
      ["Why it’s here","I test an idea by building a small version of it before I recommend it to anyone."]],
   l:[["VoicePlay code",GH+"amisha-0709/voiceplay"],["Play it","https://voiceplay-tau.vercel.app"],["HealthTwin code",GH+"Justinsharon/healthtwin-ai"],["Career-Ops code",GH+"Justinsharon/career-ops-india"]], s:"Generative AI, LLMs, prompt engineering" },
];
export const CERTS = [["McKinsey Forward Program","McKinsey.org, Jun 2026"],["Power BI Data Analyst, PL-300","Microsoft, Apr 2026"],["Azure AI Engineer, AI-102","Microsoft, Feb 2026"],["Azure Administrator, AZ-104","Microsoft, Jan 2026"],["CCNA","Cisco"],["Claude Code in Action","Anthropic, Mar 2026"],["Introduction to Agent Skills","Anthropic, Mar 2026"],["Introduction to MCP","Anthropic, Mar 2026"],["Excellerate Agentic AI","Microsoft and Kyndryl, Mar 2026"],["Technical Product Management","LinkedIn Learning, Apr 2026"],["Building a Product Strategy","LinkedIn Learning, Apr 2026"],["Transitioning to Product Management","LinkedIn Learning, Apr 2026"],["Product Management First Steps","LinkedIn Learning, Apr 2026"]];
export const SKILLS = [
 ["Strategy",["Technology strategy","AI transformation","Current-state assessment","Process redesign","Programme management"]],
 ["Delivery",["Stakeholder management","Requirements gathering","Go-to-market","Team leadership","Roadmapping","Agile"]],
 ["Product",["Product strategy","Product discovery","User research","PRDs","Feature prioritisation","Success metrics","UX wireframing"]],
 ["Tools",["Excel","PowerPoint","Python","SQL","Power BI","Tableau","Azure","Google Cloud","ServiceNow","Power Automate"]],
 ["AI",["Generative AI","LLMs","Multi-agent systems","RAG","Voice AI","Prompt engineering","AI evaluation","Responsible AI"]],
];
export const PODIUM = [
 ["First of 47","AI ideas submitted inside Kyndryl"],
 ["Best Pitch, Applied AI Challenge","Won among 14 teams with Saffron Energy."],
 ["In the PGP newsletter","FocusMate was featured in the Masters’ Union PGP newsletter."],
 ["12 recognitions","From 8 Kyndryl colleagues in 2026."],
 ["Degree","B.Tech in Mechatronics, REVA University."],
];
// The colour of each room outside the garages
export const ROOMC = { start:"#cc4f1c", car:"#2f6fc4", certs:"#cf4f35", podium:"#8e1a20", end:"#b8242a", skills:"#b10f17" };
// Certificates by subject: numbers are positions in the list above
export const CERTSETS = [["Strategy",[0]],["Data and cloud",[1,2,3,4]],["AI agents",[5,6,7,8]],["Product management",[9,10,11,12]]];
export const OFFTRACK = "Case competitions, AI hackathons, Formula One, and reading about startups and fundraising.";
export const LINKS = { mail:"justinsharon56@gmail.com", phone:"+91 95356 48967", linkedin:"https://www.linkedin.com/in/justin-sharon", github:"https://github.com/Justinsharon" };
