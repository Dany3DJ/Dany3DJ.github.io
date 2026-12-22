// Every word the page shows that is not in experience.json or projects.json.
// The page (script.js) and the text files (sync-site.js) both read this, so they cannot drift apart.
const SITE=(()=>{
// Two rows of tools: what the work is built with, then what it connects to.
const ROW1=['Python','AWS','Claude','TypeScript','React','FastAPI','Postgres','Google Cloud','Docker','Cloudflare Workers','Supabase','OpenAI','Node.js','Svelte','DuckDB','AWS Lambda','DynamoDB','S3','Playwright','GitHub Actions','SQL','Gemini','pgvector','Railway'];
const ROW2=['n8n','Airtable','Power BI','Tableau','REST APIs','Meta API','WhatsApp API','Telegram bots','Google Drive API','Zapier','Power Automate','ClickUp','ESP32','Arduino','NFC','C#','PowerShell','VBA','Unity','JavaScript','HTML','Web scraping','RAG','Vector search'];
// AIFH work is not in projects.json, so it lives here.
const AIFH=[
 {title:'Gene Data Platform',folder:'ff',live:'ff',alt:'Animated map: databases orbit a core while each one is fetched, checked a second way and audited.',
  stats:[{value:'37',label:'public databases mirrored'},{value:'743',label:'genes covered'},{value:'3,524',label:'automated tests'},{value:'0',label:'audit failures'}]},
 {title:'AIFH Learn',folder:'learn',live:'learn',alt:'Six screens in a grid: four animated genetics lessons, the sources map and a written guide.',
  stats:[{value:'40',label:'animated chapters'},{value:'81 min',label:'of narrated lessons'},{value:'885',label:'spoken lines fact-checked'}]},
 {title:'Metis',folder:'metis',live:'shots',alt:'Real Metis screens: a verdict with its key findings, a search in progress and the evidence board.',
  stats:[{value:'5',label:'scholarly databases searched'},{value:'1,318',label:'automated Python tests'},{value:'43',label:'error types, each tested'}]}];
// The showcase, in order. Every one is drawn live on the page instead of shown as a screenshot.
const EXTRA={aimina:{},scrapling:{},reportflow:{live:'shots',alt:'Real ReportFlow screens: the campaign report and the report builder.',stats:[{value:'14',label:'media brands reported'},{value:'0',label:'screenshots taken by hand'}]},
 thespyfall_game:{live:'spy',alt:'Three phones playing clips from the real game: setting up a round, passing the phone to reveal cards, and the vote.',stats:[{value:'3-10',label:'players per round'},{value:'72',label:'places'},{value:'132',label:'items'},{value:'0',label:'signups or downloads'}]}};
// Projects taken off the page.
const GONE={};
// Most visitors skim. The tagline says whose project it is, the chips carry the keywords, and **bold** marks the phrases worth catching.
const TAG={ff:"AIFH's single source for genetic reports",learn:"AIFH's staff training platform",metis:"AIFH's verified research tool",aimina:"MO4's daily news agent",scrapling:"Botit's vendor scraper",reportflow:"MO4's campaign report builder",
 botit_sidekick:"Botit's executive dashboard",trader:'Stock signal engine for the Egyptian Exchange',audioviz:'Music-reactive visuals and LED lights',nathalie:"MO4's team notification app",botit_emails:"Botit's daily vendor emails",thespyfall_game:'My own party game'};
const CHIPS={ff:['Python','FastAPI','Data validation','Audit trail'],learn:['Node.js','Narrated lessons','Interactive maps','Fact-checked'],metis:['Claude','FastAPI','Svelte','pgvector','Cited answers'],
 aimina:['RAG','GPT scoring','pgvector','Supabase','Airtable'],scrapling:['FastAPI','Docker','n8n','Postgres','Change detection'],reportflow:['Airtable','Headless Chromium','PDF reports','Instagram'],
 botit_sidekick:['Live KPIs','Vendor health'],trader:['Technical analysis','Gemini','Telegram','Backtesting'],audioviz:['FFT','ESP32','Beat detection'],nathalie:['Push notifications','AI assistant','Airtable'],botit_emails:['Email automation','Live data'],thespyfall_game:['React','Framer Motion','Firebase','Cloudflare Pages']};
const WHY={
 ff:['A genetic report draws on **37 public biology databases**. Checking every fact by hand is slow, and one wrong value can end up in front of a client.','The platform **mirrors every source**, saves each answer raw with a checksum, **checks it a second way** and audits it. Nothing with a failed check reaches a report.'],
 learn:['New staff had to learn a complex genetic-testing system from **scattered documents** and busy colleagues.','**40 narrated, animated lessons**, interactive maps and print-ready guides. Every spoken line is tied to a **checked fact**, so outdated content cannot go live.'],
 aimina:['Editors lost **hours every morning** reading 20+ news feeds to find the few stories worth covering.','Reads **400+ articles a day**, scores each one with AI, drops duplicates and sends the best pitches into the editorial **Airtable**. It **retrains itself weekly** to match each publication.'],
 scrapling:['Tracking prices and stock across **150+ supplier stores** meant opening every site by hand, every day.','Visits every store daily, across **23 e-commerce platforms**, and records what changed: prices, stock and new products. Handles catalogs of **50,000+ items** with no manual checks.'],
 metis:['A clinician cannot read **80 abstracts** between patients, and cannot trust an AI that **invents references**.','Type a supplement, condition or gene. Metis pulls real studies from **5 scholarly databases** and extracts quoted claims. Then **code drops any claim** whose quote or numbers are not in the paper.'],
 reportflow:['Media buyers **screenshotted every post** and assembled each client report by hand.','Pulls campaign data for **14 brands**, captures the live posts and produces branded, **client-ready PDF reports**.'],
 botit_sidekick:['Management pieced together the state of the business from **scattered updates**.','**One live dashboard** for vendor health, team status and the key numbers.'],
 trader:['No one can follow **261 tickers** across 18 sectors by hand.','Scans the market with custom technical analysis, has **AI judge each signal** and sends it on Telegram with one-tap trade logging.'],
 audioviz:['Lights and visuals rarely move with the music **in real time**.','Analyses sound live and drives on-screen effects and **physical LED lights** together, with beat detection.'],
 nathalie:['MO4 teams needed one place for **important notices and announcements**, and management needed quick answers from Airtable.','An internal **push notification app** for MO4 teams. It also has an **assistant** that lets management query Airtable for at-a-glance updates.'],
 botit_emails:['Staff followed up with every vendor **by hand** to confirm nothing had changed.','Sends each vendor a **personalised status email every day**, written from live system data.'],
 thespyfall_game:['One player is **the spy** and has no idea where everyone is. The rest ask careful questions and try not to give the place away. It **ends friendships and starts rematches**.','Plays on **one shared phone** or **online** on separate devices. 72 places, 132 items, optional roles and an **Insanity Mode** that gives some innocent players a believable wrong word. Free, with no signup.',['The game','What I built']]};
return{ROW1,ROW2,AIFH,EXTRA,GONE,TAG,CHIPS,WHY}})();
if(typeof module!=='undefined')module.exports=SITE;
