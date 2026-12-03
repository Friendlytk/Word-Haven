(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const packs = [
    ["PLANET",["PLANET","PLATEN","PLANE","PLANT","PLATE","PANEL","LATE","TALE","NEAT","LEAN"]],
    ["GARDEN",["GARDEN","ANGER","RANGE","DANGER","GEAR","DEAR","READ","DARE","NEAR"]],
    ["STREAM",["STREAM","MASTER","TAMER","TEARS","STARE","STEAM","MEAT","TEAM","EAST"]],
    ["SILENT",["SILENT","LISTEN","ENLIST","TINSEL","LINES","TILES","NEST","LENT","TENS"]],
    ["CANDLE",["CANDLE","CLEAN","DANCE","LANCE","LAND","LANE","DEAL","LEAD","ACNE"]],
    ["ORANGE",["ORANGE","ANGER","RANGE","ORGAN","GEAR","GONE","NEAR","EARN","RANG"]],
    ["CASTLE",["CASTLE","SCALE","SLATE","STALE","STEAL","TALES","LACE","SEAL","EAST"]],
    ["POETRY",["POETRY","PORE","PORE","POET","ROPE","TORE","TYPE","YORE","TOY"]],
    ["BRIGHT",["BRIGHT","BIRTH","RIGHT","GIRTH","GRIT","RIB","HIT"]],
    ["CREDIT",["CREDIT","TRICE","TRIED","RICE","TIRE","TIDE","EDIT","RIDE","TIER"]],
    ["RESCUE",["RESCUE","SECURE","CURES","CURE","USER","SURE","RUSE","SUE","USE"]],
    ["THRONE",["THRONE","OTHER","THORN","NORTH","NOTE","TONE","THEN","RENT","HONE"]],
    ["MARKET",["MARKET","MAKER","TAMER","TAKER","TEAM","MEAT","RATE","MAKE","TAKE"]],
    ["FATHER",["FATHER","HEART","EARTH","HATER","HEAR","HEAT","RATE","FEAR","FAR"]],
    ["GUITAR",["GUITAR","GRIT","GAIT","TRIG","RUG","AIR","RAG"]],
    ["POCKET",["POCKET","POKE","POET","COPE","COKE","TOCK","PECK","TOP","PET"]],
    ["SILVER",["SILVER","LIVER","RIVES","VEIL","LIVE","EVIL","VILE","RISE","SIRE"]],
    ["FLOWER",["FLOWER","LOWER","WOLF","FOWL","FLOW","ROLE","WORE","FLEW"]],
    ["PLANES",["PLANES","PLANE","PANEL","PLANS","PENS","LEAN","SALE","SEAL","PEAL"]],
    ["GLOVES",["GLOVES","GLOVE","LOVES","LOSE","SOLE","LOGE","LOVE","SLOG"]]
  ];
  const extras = new Set(("ABLE ACID ACT AGE AGO AIR ALE ALL AND ANT ANY APE ARC ARE ARM ART ASH ASK ATE BAD BAG BAR BAT BAY BED BEE BEG BET BIG BIT BOW BOX BOY BUS BUT BUY CAB CAN CAP CAR CAT COB COD COP COT COW CUE CUP CUT DAY DEN DID DIE DIG DIM DIP DOG DOT DRY DUE EAR EAT EEL EGG ELF END ERA EVE EYE FAN FAR FAT FED FEE FEW FIG FIN FIR FIT FIX FLY FOG FOR FOX FRY FUN GAP GAS GAY GEL GET GIG GIN GOD GOT GUM GUN GUT GUY HAD HAM HAS HAT HAY HEN HER HID HIM HIP HIS HIT HOG HOT HOW HUG HUT ICE ILL INK INN ION ITS JAM JAR JAW JET JOB JOY KEY KID KIN KIT LAB LAD LAG LAP LAW LAY LED LEG LET LID LIE LIP LIT LOG LOT LOW MAD MAN MAP MAT MAY MEN MET MIX MOB MOD MOP MUD MUG NAG NAP NET NEW NOD NOR NOT NOW NUN NUT OAK OAR OAT ODD OFF OFT OIL OLD ONE OUR OUT OWE OWL OWN PAD PAL PAN PAR PAT PAW PAY PEA PEE PEN PER PET PIE PIG PIN PIT POD POP POT PUT RAG RAN RAP RAT RAW RAY RED REF RIB RID RIG RIP ROB ROD ROT ROW RUB RUG RUM RUN SAD SAG SAP SAT SAW SAY SEA SEE SET SEW SHE SHY SIN SIP SIR SIT SIX SKI SKY SOB SOD SON SOP SOT SOU SPA SPY SUN TAB TAG TAN TAP TAR TAX TEA TEN THE TIE TIN TIP TOE TON TOO TOP TOY TRY TUB TUG TWO USE VAN VAT VET VIA VIE VOW WAR WAS WAY WEB WED WET WHO WHY WIN WIT WOK WON WOO WOW YAK YAM YAP YAW YES YET YOU ZAP ZEN").split(" "));
  const commonWords = new Set(("PLATEN A AN AS AT BE BY DO GO HE IF IN IS IT ME MY NO OF OH ON OR OX SO TO UP US WE AM ARE THE AND ANY ALL CAN DID FOR GET HAD HAS HER HIM HIS HOW ITS LET MAN NEW NOT NOW OFF OLD ONE OUR OUT OWN PUT SAY SEE SHE TOO USE WAY WHO WHY YES YET YOU").toLowerCase().split(" "));
  let dictionary = new Set([...extras,...commonWords].map(word=>word.toLowerCase()));
  let dictionaryReady = false;
  let dictionaryPromise = Promise.resolve();
  function openDictionaryDB(){return new Promise((resolve,reject)=>{const request=indexedDB.open("word-haven-dictionary",1);request.onupgradeneeded=()=>request.result.createObjectStore("wordlists");request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
  async function loadDictionary(){
    let db=null;
    try {
      db=await openDictionaryDB();
      const cacheKey="english-2-6-v4";
      const cached=await new Promise((resolve,reject)=>{const tx=db.transaction("wordlists","readonly");const req=tx.objectStore("wordlists").get(cacheKey);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
      if(Array.isArray(cached)&&cached.length>=10000){
        dictionary=new Set([...extras,...commonWords,...cached,...preferredWords].map(word=>word.toLowerCase()));
        dictionaryReady=true;
      } else {
        const response=await fetch("./words_alpha.txt",{cache:"no-store"});
        if(!response.ok)throw new Error("Bundled offline dictionary file is missing");
        const source=await response.text();
        const words=[...new Set(source.toLowerCase().split(/\s+/).filter(word=>/^[a-z]{2,6}$/.test(word)))];
        if(words.length<10000)throw new Error("Bundled dictionary is incomplete ("+words.length+" entries)");
        dictionary=new Set([...extras,...commonWords,...words,...preferredWords].map(word=>word.toLowerCase()));
        await new Promise((resolve,reject)=>{const tx=db.transaction("wordlists","readwrite");tx.objectStore("wordlists").put(words,cacheKey);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
        dictionaryReady=true;
      }
    } catch(error) {
      dictionaryReady=false;
      console.warn("Word Haven bundled dictionary unavailable; using built-in starter words.",error);
    } finally {
      if(db)db.close();
    }
    if(!$("game-screen").classList.contains("hidden"))setFeedback(dictionaryReady?"Offline English dictionary ready.":"Built-in words available; install the latest offline dictionary build for the full word list.",dictionaryReady?"good":"");
  }
  const state = {level:1,coins:120,hints:0,found:new Set(),bonus:new Set(),bonusClaimed:new Set(),completedLevels:new Set(),targets:[],hinted:{},choosingHint:false,selected:[],letters:[],sound:false,resumeAvailable:false};
  const packForLevel = n => {const pool=n>=20?packs.filter(pack=>pack[0]!=="GUITAR"&&pack[0]!=="POCKET"):packs;return pool[(n-1)%pool.length];};
  const wordLengthRange = level => level<=10?[3,4]:level<20?[4,5]:[5,6];
  const canMakeWord = (word,letters) => {word=String(word).toUpperCase();const counts={};for(const ch of letters)counts[ch]=(counts[ch]||0)+1;for(const ch of word){if(!counts[ch])return false;counts[ch]--;}return true;};
  const preferredWords = [
    "THE AND FOR ARE BUT NOT YOU ALL CAN HER WAS ONE OUR OUT DAY GET HAS HIM HIS HOW MAN NEW NOW OLD SEE TWO WAY WHO BOY DID ITS LET SAY SHE TOO USE",
    "ABLE ACID ALSO BACK BALL BAND BANK BARE BASE BATH BEAR BEAT BEEN BEST BIRD BLOW BLUE BOAT BODY BOOK BOTH BOWL CALL CAME CAMP CARE CASE CASH CITY COLD COME COST DARK DATE DEAL DEAR DEEP DOES DONE DOOR DOWN DRAW EACH EARN EAST EASY EVEN EVER FACE FACT FAIR FALL FARM FAST FEAR FEEL FEET FELL FELT FILE FILL FILM FIND FINE FIRE FISH FIVE FOOD FOOT FORM FOUR FREE FROM FULL GAME GAVE GEAR GIFT GIRL GIVE GOAL GOES GOLD GONE GOOD GROW HALF HAND HANG HARD HAVE HEAD HEAR HEAT HELD HELP HERE HERO HIGH HILL HOME HOPE HOST HOUR HUGE IDEA INTO IRON ITEM JOIN JUMP JUST KEEP KEPT KIND KING KNEW KNOW LAND LANE LAST LATE LEAD LEAN LEFT LESS LIFE LIFT LIKE LINE LINK LIST LIVE LONG LOOK LORD LOST LOVE MADE MAIN MAKE MANY MARK MEAN MEET MILE MIND MINE MISS MODE MORE MOST MOVE MUCH MUST NAME NEAR NEED NEWS NEXT NICE NINE NOTE ONCE ONLY OPEN OVER PAGE PAID PAIN PAIR PARK PART PASS PAST PATH PEAK PICK PILE PLAN PLAY POEM POET POOL POOR POST PULL PURE PUSH RACE RAIN RANK RATE READ REAL REST RICE RICH RIDE RING RISE ROAD ROCK ROLE ROOM ROOT ROSE RULE SAFE SAID SAME SAVE SEAT SEEN SELF SELL SEND SENT SHIP SHOP SHOW SIDE SIGN SIZE SKIN SLOW SNOW SOME SONG SOON SORT STAR STAY STEP STOP SUCH SURE TAKE TALE TALK TALL TEAM TELL TEND TERM TEST THAN THAT THEM THEN THEY THIN THIS TIME TINY TOLD TONE TOOK TOOL TOPS TOUR TOWN TREE TRIP TRUE TURN TYPE UNIT UPON USED USER VARY VERY VIEW VOTE WAIT WAKE WALK WALL WANT WARM WASH WAVE WAYS WEAR WEEK WELL WENT WERE WEST WHAT WHEN WIDE WIFE WILD WILL WIND WINE WING WISH WITH WORD WORK YEAR YOUR ZERO"
  ].join(" ").toLowerCase().split(/\s+/);
  preferredWords.push(...("ABOUT ABOVE ABROAD ABSENT ABSORB ACCEPT ACCESS ACCORD ACCUSE ACROSS ACTING ACTION ACTIVE ACTUAL ADVICE ADVISE AFFAIR AFFECT AFFORD AFRAID AGENCY AGENDA AGENT AGREE AHEAD ALARM ALBUM ALERT ALIVE ALLOW ALMOST ALONE ALONG ALREADY ALTER ALWAYS AMOUNT ANCIENT ANIMAL ANNUAL ANSWER ANYONE ANYWAY APPEAR APPLE APPLY ARGUE AROUND ARRIVE ARTIST ASLEEP ASPECT ASSIST ASSUME ATTACK ATTEMPT ATTEND AUGUST AUTHOR AVENUE AVOID AWAKE AWARD AWARE BADLY BAKER BALANCE BANANA BARELY BATTLE BEACH BEAUTY BECAME BECOME BEFORE BEGINS BEHALF BEHAVE BEHIND BELIEF BELONG BELOW BESIDE BETTER BEYOND BISHOP BOTTLE BOTTOM BRANCH BREATH BRIDGE BRIGHT BROKEN BUDGET BUFFER BUTTON CAMERA CANDLE CANNOT CAREER CARPET CARRY CASTLE CAUGHT CENTER CHANCE CHANGE CHARGE CHART CHASE CHEAP CHECK CHEESE CHERRY CHOICE CHOOSE CHURCH CIRCLE CLIENT CLIMB CLOCK CLOSE CLOTH CLOUD COACH COAST COFFEE COLLECT COLOUR COMING COMMON COMPANY CORNER COTTON COUNTY COURSE CREATE CREDIT CRISIS CUSTOM DANGER DEALER DEBATE DECADE DECIDE DEEPER DEGREE DEMAND DEPTH DESIGN DESIRE DETAIL DEVICE DINNER DIRECT DOCTOR DOLLAR DOUBLE DRIVER DURING EASILY EATING EDITOR EFFECT EFFORT EITHER ENERGY ENGINE ENOUGH ENSURE ENTIRE ENTRY EQUAL ESCAPE ESTATE ETHICS EVENT EVERY EXACT EXCEPT EXCESS EXCUSE EXPERT EXPORT EXTEND FABRIC FACING FACTOR FAILED FAMILY FAMOUS FATHER FELLOW FIGURE FINGER FINISH FIRMly FOLLOW FORCE FOREST FORGET FORMAL FORMER FOSTER FOURTH FRIEND FROZEN FUTURE GARDEN GATHER GENTLE GLOBAL GOLDEN GROUND GROWTH GUARD GUESS HANDLE HAPPEN HARDLY HEALTH HEAVEN HEIGHT HELPER HONEST HONOUR HORSE HOSPITAL HOTEL HUMAN HUNGRY HUNTER IGNORE IMAGE IMAGINE IMPACT IMPORT INCOME INDEED INFORM INJURY INSIDE INSIST INTEND INVEST ISLAND ITSELF JACKET JOINED JOURNAL JUDGE JUICE KEEPER KERNEL KETTLE KIDNEY KITTEN KNIGHT LABOUR LADDER LANGUAGE LARGER LATEST LAUNCH LAWYER LEADER LEAGUE LEARN LEAST LEGACY LEGEND LENGTH LETTER LEVEL LIBERTY LIKELY LIMIT LISTEN LITTLE LIVING LONELY LONGER LUCKY MACHINE MAGNET MAJOR MANAGE MANNER MARKET MARBLE MASTER MATTER MEDIUM MEMBER MEMORY MENTAL METHOD MIDDLE MIGHTY MINUTE MIRROR MOBILE MODERN MOMENT MONKEY MOSTLY MOTHER MOTION MOUNTAIN MUSEUM MUTUAL NARROW NATION NATIVE NATURE NEARLY NEEDED NERVOUS NEVER NORMAL NOTICE NUMBER OBJECT OBLIGE OBSERVE OBTAIN OCCUPY OCEAN OFFICE ONLINE OPTION ORANGE ORIGIN OUTPUT OXYGEN PALACE PARENT PARTLY PEOPLE PERIOD PERSON PHRASE PICKED PLANET PLAYER PLEASE PLENTY POCKET POETRY POLICE POLICY POPULAR PORTAL POSTER POTATO POWDER POWER PRAYER PRETTY PRINCE PRISON PROFIT PROPER PROTECT PROUDLY PUBLIC PURPLE PURPOSE PUZZLE RATHER READER REALLY REASON RECALL RECEIVE RECENT RECORD REDUCE REGION RELATE RELIEF REMAIN REMIND REMOVE REPAIR REPEAT REPLACE REPORT RESCUE RESULT RETURN REVEAL REVIEW RIBBON RISING RIVER ROBBER ROCKET ROLLING SAFELY SAFETY SAMPLE SAVING SCHEME SCHOOL SCREEN SEARCH SEASON SECOND SECRET SECTOR SECURE SEEING SELECT SENIOR SERIES SERVER SETTLE SEVERE SHADOW SHARED SHOULD SIGNAL SILENT SILVER SIMPLE SIMPLY SINGLE SISTER SKETCH SLEEVE SLOWLY SMOOTH SOCIAL SOURCE SPEECH SPIRIT SPREAD SPRING SQUARE STATION STATUS STEADY STREAM STREET STRONG STRUCK STUDENT STUDIO SUBMIT SUBTLE SUDDEN SUMMER SUPPLY SURELY SYSTEM TABLET TAKING TALENT TARGET TEACHER TEMPLE TENDER TENNIS THEORY THINGS THIRTY THOUGHT THREAD THREAT THRONE TICKET TIMING TISSUE TODAY TOGETHER TOMATO TOPICS TRAVEL TREATY TRIPLE TROUBLE TRUSTY TRYING TUNNEL TWELVE TWENTY UNABLE UNIQUE UNITED UNLESS UNLIKE UPDATE USEFUL VALLEY VALUE VARIED VICTIM VIDEO VILLAGE VIOLET VISION VISUAL VOLUME WARMTH WEALTH WEAPON WEIGHT WELCOME WHEELS WINDOW WINNER WINTER WISDOM WONDER WORKER WORLD WORTHY WRITER YELLOW YOUNG YOUNGER").toLowerCase().split(/\s+/).filter(word=>/^[a-z]{3,6}$/.test(word)));
  for (const word of preferredWords) dictionary.add(word);
  const lettersForPack = (pack) => {
    const [min,max]=wordLengthRange(state.level),source=pack[0].split("");
    const scoreLetters = selected => {
      let count=0;
      for(const word of dictionary){if(word.length>=min&&word.length<=max&&canMakeWord(word,selected))count++;}
      for(const word of pack[1])if(word.length>=min&&word.length<=max&&canMakeWord(word,selected))count+=3;
      return count;
    };
    let best=source.slice(0,max),bestScore=-1;
    const choose=(start,selected)=>{
      if(selected.length===max){const score=scoreLetters(selected);if(score>bestScore){bestScore=score;best=selected.slice();}return;}
      for(let i=start;i<=source.length-(max-selected.length);i++)choose(i+1,[...selected,source[i]]);
    };
    choose(0,[]);
    return best;
  };
  const targetWords = pack => {
    const [min,max]=wordLengthRange(state.level),pool=state.letters.length?state.letters:lettersForPack(pack);
    const makeable=word=>word.length>=min&&word.length<=max&&canMakeWord(word,pool);
    const preferred=[...new Set(pack[1])].filter(makeable);
    const common=[...new Set([...preferredWords,...[...extras].map(word=>word.toLowerCase())])].filter(word=>!preferred.includes(word.toUpperCase())&&makeable(word.toUpperCase())).map(word=>word.toUpperCase());
    const generated=[...dictionary].filter(makeable).sort((a,b)=>a.length-b.length||a.localeCompare(b)).map(word=>word.toUpperCase());
    return [...new Set([...preferred,...common,...generated])].slice(0,12).sort((a,b)=>a.length-b.length||a.localeCompare(b));
  };
  const save = () => { try { const activeGame=state.targets.length&&state.found.size<state.targets.length?{level:state.level,letters:state.letters,targets:state.targets,found:[...state.found],bonus:[...state.bonus],hinted:state.hinted}:null;localStorage.setItem("wordhaven-save",JSON.stringify({level:state.level,coins:state.coins,bonusClaimed:[...state.bonusClaimed],completedLevels:[...state.completedLevels],activeGame})); } catch(e){} };
  const load = () => { try { const s=JSON.parse(localStorage.getItem("wordhaven-save")||"{}");if(Number.isInteger(s.level)&&s.level>0)state.level=s.level;if(Number.isInteger(s.coins)&&s.coins>=0)state.coins=s.coins;if(Array.isArray(s.bonusClaimed))state.bonusClaimed=new Set(s.bonusClaimed.filter(Number.isInteger));if(Array.isArray(s.completedLevels))state.completedLevels=new Set(s.completedLevels.filter(n=>Number.isInteger(n)&&n>0));const g=s.activeGame;if(g&&g.level===state.level&&Array.isArray(g.letters)&&g.letters.length>=3&&Array.isArray(g.targets)&&g.targets.length&&Array.isArray(g.found)){state.letters=g.letters.filter(x=>/^[A-Z]$/.test(x));state.targets=g.targets.filter(x=>/^[A-Z]{3,6}$/.test(x));state.found=new Set(g.found.filter(x=>state.targets.includes(x)));state.bonus=new Set(Array.isArray(g.bonus)?g.bonus.filter(x=>/^[A-Z]{2,6}$/.test(x)).slice(0,5):[]);state.hinted=g.hinted&&typeof g.hinted==="object"?g.hinted:{};state.resumeAvailable=state.letters.length>=3&&state.targets.length>0;} } catch(e){} };
  const show = id => { ["home-screen","game-screen","complete-screen"].forEach(x=>$(x).classList.toggle("hidden",x!==id)); };
  const updateCoins = () => { $("coin-count").textContent=state.coins; $("hint-button").querySelector("b").textContent=state.hints?state.hints:20; };
  const setFeedback = (msg,type="") => { $("feedback").textContent=msg; $("feedback").className="feedback "+type; };
  const shuffled = a => { const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b; };
  const currentPack = () => packForLevel(state.level);
  function renderHome(){ $("home-level").textContent="Level "+state.level;$("home-progress").textContent=state.resumeAvailable?"Puzzle in progress · Continue where you stopped":state.level===1?"A fresh beginning":"Your next quiet challenge awaits";updateCoins(); }
  function renderBoard(){ const words=state.targets.length?state.targets:targetWords(currentPack());$("word-board").innerHTML="";words.forEach(word=>{const isFound=state.found.has(word),slot=document.createElement("div");slot.className="word-slot"+(isFound?" found":"")+(state.choosingHint&&!isFound?" hint-selectable":"");slot.setAttribute("aria-label",isFound?word:word.length+" letters");if(state.choosingHint&&!isFound){slot.setAttribute("role","button");slot.setAttribute("tabindex","0");slot.addEventListener("click",()=>applyHint(word));slot.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();applyHint(word);}});}for(let i=0;i<word.length;i++){const cell=document.createElement("span");cell.className="slot-letter";cell.textContent=isFound?word[i]:(state.hinted[word]&&state.hinted[word][i]?word[i]:"");slot.appendChild(cell);} $("word-board").appendChild(slot);});$("found-count").textContent=state.found.size+" / "+words.length+" words";$("bonus-count").textContent="✦ "+state.bonus.size+"/5 bonus";$("progress-fill").style.width=(state.found.size/words.length*100)+"%"; }
  function renderLetters(){ const wheel=$("letter-wheel");wheel.innerHTML="";const count=state.letters.length,cx=150,cy=state.letters.length>7?82:83,rx=state.letters.length>7?111:100,ry=state.letters.length>7?69:67;state.letters.forEach((letter,i)=>{const angle=(-Math.PI/2)+(2*Math.PI*i/count);const tile=document.createElement("button");tile.type="button";tile.className="letter-tile";tile.textContent=letter;tile.dataset.index=i;tile.style.left=(cx+Math.cos(angle)*rx)+"px";tile.style.top=(cy+Math.sin(angle)*ry)+"px";tile.setAttribute("aria-label","Select letter "+letter);tile.addEventListener("pointerdown",e=>{e.preventDefault();beginSelect(i);});tile.addEventListener("click",()=>beginSelect(i));wheel.appendChild(tile);}); }
  function renderCurrent(){ $("current-word").textContent=state.selected.map(i=>state.letters[i]).join("");document.querySelectorAll(".letter-tile").forEach(t=>t.classList.toggle("selected",state.selected.includes(Number(t.dataset.index)))); }
  function beginSelect(i){if(state.selected.includes(i))return;state.selected.push(i);renderCurrent();setFeedback("Keep connecting letters");}
  function resetSelection(){state.selected=[];renderCurrent();}
  async function startLevel(){show("game-screen");setFeedback("Preparing your puzzle…");await dictionaryPromise;state.resumeAvailable=false;state.found.clear();state.bonus.clear();state.targets=[];state.hinted={};state.choosingHint=false;state.selected=[];state.letters=lettersForPack(currentPack());state.targets=targetWords(currentPack());$("level-title").textContent="Level "+state.level;renderBoard();renderLetters();renderCurrent();const [min,max]=wordLengthRange(state.level);setFeedback("Find "+min+"–"+max+" letter words. Swipe or tap letters.");save();}
  function resumeLevel(){state.choosingHint=false;state.selected=[];show("game-screen");$("level-title").textContent="Level "+state.level;renderBoard();renderLetters();renderCurrent();setFeedback("Puzzle restored. Continue where you left off.","good");}
  function submit(){const word=state.selected.map(i=>state.letters[i]).join("");if(!word){setFeedback("Choose a few letters first","bad");return;}const targets=state.targets;if(targets.includes(word)){if(state.found.has(word)){setFeedback("You already found that word","bad");}else{state.found.add(word);setFeedback("Lovely find. Keep going!","good");renderBoard();if(state.found.size===targets.length){setTimeout(completeLevel,450);}}}else if(word.length>=2&&word.length<=6&&dictionary.has(word.toLowerCase())){if(state.bonus.has(word)){setFeedback("That bonus word is already counted","bad");}else if(state.bonus.size>=5){setFeedback("You have reached this level’s 5-word bonus limit.","bad");}else{state.bonus.add(word);if(state.bonus.size===5){if(!state.bonusClaimed.has(state.level)){state.bonusClaimed.add(state.level);state.coins+=2;updateCoins();save();setFeedback("Bonus limit reached! +2 coins earned for this level","good");}else{setFeedback("Bonus limit reached. This level’s reward was already claimed.","good");}}else{setFeedback("Bonus word accepted · "+state.bonus.size+"/5","good");}renderBoard();}}else{setFeedback("Not a word in this puzzle. Try another","bad");}resetSelection();save();}
  function completeLevel(){const firstClear=!state.completedLevels.has(state.level),reward=firstClear?30:0;if(firstClear){state.completedLevels.add(state.level);state.coins+=reward;}updateCoins();$("earned-coins").textContent=reward;$("reward-note").textContent=firstClear?"First-clear reward added to your collection":"This level’s coin reward was already collected";save();show("complete-screen");}
  function hint(){const remaining=state.targets.filter(w=>!state.found.has(w));if(!remaining.length){setFeedback("All word boxes are already filled.","good");return;}if(state.coins<20){setFeedback("You need 20 coins for a hint","bad");return;}state.choosingHint=!state.choosingHint;renderBoard();setFeedback(state.choosingHint?"Choose the empty word box you want a hint for.":"Hint selection cancelled.");}
  function applyHint(word){if(!state.choosingHint||state.found.has(word))return;if(state.coins<20){state.choosingHint=false;renderBoard();setFeedback("You need 20 coins for a hint","bad");return;}const revealed=state.hinted[word]||{};const index=word.split("").findIndex((ch,i)=>!revealed[i]);if(index<0){state.choosingHint=false;renderBoard();setFeedback("Every letter in that box has already been hinted.","bad");return;}state.coins-=20;revealed[index]=true;state.hinted[word]=revealed;state.choosingHint=false;updateCoins();save();renderBoard();setFeedback("Hint: letter "+(index+1)+" is "+word[index]+".","good");}
  $("play-button").addEventListener("click",()=>state.resumeAvailable?resumeLevel():startLevel());$("home-button").addEventListener("click",()=>{renderHome();show("home-screen");});$("submit-button").addEventListener("click",submit);$("shuffle-button").addEventListener("click",()=>{state.letters=shuffled(state.letters);resetSelection();renderLetters();save();setFeedback("Letters shuffled");});$("hint-button").addEventListener("click",hint);$("next-button").addEventListener("click",()=>{state.level++;save();renderHome();startLevel();});$("replay-button").addEventListener("click",startLevel);
  const updateDialog=$("update-dialog"),downloadUpdate=$("download-update");
  if(!window.Capacitor||typeof window.Capacitor.isNativePlatform!=="function"||!window.Capacitor.isNativePlatform())$("update-button").classList.add("hidden");
  async function checkForUpdates(){
    $("update-button").disabled=true;
    $("update-title").textContent="Checking for updates";
    $("update-message").textContent="Looking for the latest Android release…";
    downloadUpdate.classList.add("hidden");
    updateDialog.showModal();
    try{
      const localResponse=await fetch("./app-version.json",{cache:"no-store"});
      const localInfo=localResponse.ok?await localResponse.json():{versionCode:0,versionName:"Unknown"};
      const response=await fetch("https://api.github.com/repos/Friendlytk/Word-Haven/releases/latest",{headers:{Accept:"application/vnd.github+json"},cache:"no-store"});
      if(!response.ok)throw new Error("GitHub release check failed ("+response.status+")");
      const release=await response.json();
      const match=String(release.tag_name||"").match(/^word-haven-android-(\d+)$/);
      const latestCode=match?Number(match[1]):0;
      const apk=(release.assets||[]).find(asset=>asset.name==="Word-Haven.apk");
      if(!latestCode||!apk)throw new Error("The latest release does not contain a supported Android APK.");
      if(latestCode>Number(localInfo.versionCode||0)){
        $("update-title").textContent="An update is available";
        $("update-message").textContent="Version "+(release.name||latestCode)+" is ready. Your saved levels and coins remain on this device when Android installs it as an update. Tap Download update, then open the downloaded APK and approve the installation.";
        downloadUpdate.href=apk.browser_download_url;
        downloadUpdate.classList.remove("hidden");
      }else{
        $("update-title").textContent="You’re up to date";
        $("update-message").textContent="You are using "+(localInfo.versionName||"the latest version")+". No newer Android release is available.";
      }
    }catch(error){
      $("update-title").textContent="Could not check for updates";
      $("update-message").textContent="Connect to the internet and try again. "+(error&&error.message?error.message:"");
    }finally{$("update-button").disabled=false;}
  }
  $("update-button").addEventListener("click",checkForUpdates);
  $("close-update").addEventListener("click",()=>updateDialog.close());
  $("close-update-action").addEventListener("click",()=>updateDialog.close());
  $("how-button").addEventListener("click",()=>$("help-dialog").showModal());$("close-help").addEventListener("click",()=>$("help-dialog").close());$("got-it").addEventListener("click",()=>$("help-dialog").close());$("sound-toggle").addEventListener("click",e=>{state.sound=!state.sound;e.currentTarget.textContent=state.sound?"♫":"♪";e.currentTarget.setAttribute("aria-label",state.sound?"Sound on":"Sound off");});
  let pointerActive=false,pointerMoved=false;const wheel=$("letter-wheel");document.addEventListener("pointermove",e=>{if(!pointerActive)return;const el=document.elementFromPoint(e.clientX,e.clientY)?.closest(".letter-tile");if(el&&wheel.contains(el)){const index=Number(el.dataset.index);if(!state.selected.includes(index))pointerMoved=true;beginSelect(index);}});document.addEventListener("pointerup",()=>{if(!pointerActive)return;const shouldSubmit=pointerMoved&&state.selected.length>=2;pointerActive=false;pointerMoved=false;if(shouldSubmit)submit();});document.addEventListener("pointercancel",()=>{pointerActive=false;pointerMoved=false;resetSelection();setFeedback("Selection cancelled. Try again.");});document.addEventListener("keydown",e=>{if($("game-screen").classList.contains("hidden"))return;if(e.key==="Escape"){if(state.choosingHint){state.choosingHint=false;renderBoard();setFeedback("Hint selection cancelled.");}else if(state.selected.length){resetSelection();setFeedback("Selection cleared.");}return;}if(e.key==="Enter"){if(!state.choosingHint){e.preventDefault();submit();}return;}if(e.key==="Backspace"){if(state.selected.length){e.preventDefault();state.selected.pop();renderCurrent();setFeedback("Last letter removed.");}return;}if(/^[a-z]$/i.test(e.key)&&!e.repeat&&!state.choosingHint){const index=state.letters.findIndex((letter,i)=>letter.toLowerCase()===e.key.toLowerCase()&&!state.selected.includes(i));if(index>=0)beginSelect(index);}});;wheel.addEventListener("pointerdown",e=>{if(e.target.closest(".letter-tile")){pointerActive=true;pointerMoved=false;}});
  load();renderHome();dictionaryPromise=loadDictionary();if("serviceWorker" in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();