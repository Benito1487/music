// ВАЖЛИВО: заміни videoId на ID потрібних відео з YouTube.
// ID — це частина посилання після v=, наприклад youtube.com/watch?v=XXXXXXXXXXX
// Використовуй відео, для яких дозволене вбудовування. Не кожен ролик це підтримує.
const songs = [
  { title:"Spin", artist:"JoJo SBR", category:"game-other", videoId:"6UF_qprQiu0", start:35 },
  { title:"I Really Want to Stay At Your House", artist:"Rosa Walton", category:"game-other", videoId:"", start:40 },
  { title:"Карпато-русинська сколомийка", artist:"unknow", category:"classic", videoId:"6xO3RA1AmVk", start:35 },
  { title:"Піду втоплюся", artist:"Андрій Миколайчук", category:"classic", videoId:"eMCJKclUvWQ", start:30 },
  { title:"Сірожене пірожине", artist:"TIK", category:"classic", videoId:"6wJVb32lhJE", start:25 },
  { title:"Сон", artist:"Степан Гіга", category:"classic", videoId:"2eqMmPBvXQo", start:35 },
  { title:"Юний орел", artist:"Михайло Поплавський", category:"classic", videoId:"EaWN0bu-94o", start:35 },
  { title:"А липи цвітуть", artist:"Іво Бобул", category:"classic", videoId:"fLbqSGm8OzQ", start:30 },
  { title:"Excuse me sir", artist:"Charlie's Inferno", category:"game-other", videoId:"UbR_cocya4Q", start:51 },
  { title:"What Is Love", artist:"Haddaway", category:"classic", videoId:"HEXWRTEbj1I", start:35 },
  { title:"Crazy Frog", artist:"Axel F", category:"classic", videoId:"TabKdopSn_Q", start:43 },
  { title:"Stand Proud", artist:"Jin Hashimoto", category:"game-other", videoId:"dOQWNEv4_6U", start:25 },
  { title:"Blue", artist:"Eiffel 65", category:"classic", videoId:"68ugkg9RePc", start:25 },
  { title:"Підпільник кіндрат", artist:"Андрій Миколайчук", category:"classic", videoId:"E9U3y1T7hXg", start:60 },
  { title:"Red Sun in the sky", artist:"unknown", category:"game-other", videoId:"bBSUVgU4iNg", start:1 },
  { title:"There is nothing we can do", artist:"Armour plastique", category:"classic", videoId:"F0Gkr4MBEO0", start:25 },
  { title:"Charlie Charlie Kirky", artist:"unknown", category:"game-other", videoId:"LZsl4zf-GiI", start:30 },
  { title:"Megalovania", artist:"Toby Fox", category:"game-other", videoId:"0FCvzsVlXpQ", start:25 },
  { title:"The Only Thing They Fear Is You", artist:"Doom Eternal OST", category:"game-other", videoId:"kpnW68Q8ltc", start:35 },
  { title:"Snake Eater", artist:"MGS3 OST", category:"game-other", videoId:"roqkaqOuNZE", start:30 },
  { title:"The Only Think I Know For Real", artist:"JetStream Sam OST", category:"game-other", videoId:"FhHeGZoWl0g", start:48 },
  { title:"Bury The Light", artist:"Casey Edwards", category:"game-other", videoId:"pvy9km7g6fw", start:30 },
  { title:"Vordt of the Boreal Valley", artist:"Dark Souls3 OST", category:"game-other", videoId:"wKPZMc0FpXo", start:25 },
  { title:"GTA SA Theme", artist:"GTA SA OST", category:"game-other", videoId:"6VewzN781wQ", start:25 },
  { title:"Swort of Destiny", artist:"Wild Hunt OST", category:"game-other", videoId:"viM0-3PXef0", start:30 },
  { title:"зомбе", artist:"PVZ OST", category:"game-other", videoId:"ssZoq1eUK-s", start:25 },
  { title:"The Next Episode", artist:"Dr. Dre feat. Snoop Dogg, Kurupt, Nate Dogg", category:"rap", videoId:"QZXc39hT8t4", start:0 },
  { title:"Welcome to Los Santos", artist:"GTA V OST", category:"game-other", videoId:"KzKvPrIPVbE", start:0 },
  { title:"Watermelon", artist:"John + Jane Q. Public", category:"rock", videoId:"h_dJb1LVzD0", start:0 },
  { title:"Hill Climb Racing Theme (Extended)", artist:"Hill Climb Racing OST", category:"game-other", videoId:"MOznJh6T5gE", start:0 },
  { title:"Rollin' In The Rearview", artist:"Headbone feat. Jabu", category:"rap", videoId:"LH0hcr2_bSw", start:0 }
];


const categoryNames = {all:"ВСЕ ПІДРЯД",classic:"КЛАСИКА", "game-other":"GAME OST / OTHER",rap:"ХІП-ХОП / РЕП",rock:"РОК"};
const DIFFICULTIES = {
  hard:{label:"Складно",seconds:5,points:100},
  medium:{label:"Середньо",seconds:10,points:75},
  easy:{label:"Легко",seconds:15,points:50}
};
const HINT_COSTS={genre:10,artist:25};
const difficultyOrder=["hard","medium","easy"];
let selectedCategory="all", deck=[], round=0, score=0, correct=0, answered=0, current=null, player=null;
let progressTimer=null, seconds=10, isPlaying=false, soundOn=true, playerReady=false;
let selectedDifficulty="medium", clipDuration=10, clipStartSeconds=0, clipEndSeconds=null, clipExpired=false;
let roundHintsUsed=new Set(), currentStreak=0, streakBroken=false;
const USERS_STORAGE_KEY="musicQuizUsersV1", ACTIVE_USER_KEY="musicQuizActiveUserV1", ADMIN_STORAGE_KEY="musicQuizAdminV1";
let userRecords={}, currentUser=null, currentUserKey=null, authMode="login", adminConfig=null, adminSetupMode=false, adminPreviewing=false, gameFinished=false;
const $=id=>document.getElementById(id);
function showScreen(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("active"));$(id).classList.add("active");}
function hasDifficulty(value){return Object.prototype.hasOwnProperty.call(DIFFICULTIES,value);}
function syncDifficultyControls(){
  const difficulty=DIFFICULTIES[selectedDifficulty];
  const gameActive=$("gameScreen").classList.contains("active");
  $("difficulty").value=selectedDifficulty;
  $("gameDifficulty").value=selectedDifficulty;
  Array.from($("gameDifficulty").options).forEach(option=>{
    option.disabled=gameActive&&difficultyOrder.indexOf(option.value)<difficultyOrder.indexOf(selectedDifficulty);
  });
  $("difficultyHint").textContent=`${difficulty.label} · ${difficulty.seconds} с · ${difficulty.points} балів за відповідь`;
  $("pointsPerAnswer").textContent=`За правильну відповідь — ${difficulty.points} балів`;
}
function shuffle(a){return [...a].sort(()=>Math.random()-.5);}
function availableSongs(){return songs.filter(s=>(selectedCategory==="all"||s.category===selectedCategory)&&s.videoId.trim());}
function onYouTubeIframeAPIReady(){
  player=new YT.Player("youtubePlayer",{height:"113",width:"200",videoId:"",playerVars:{playsinline:1,rel:0,controls:1,modestbranding:1},events:{onReady:()=>{playerReady=true;player.setVolume(Number($("volumeControl").value));},onStateChange:onPlayerStateChange,onError:()=>{ $("playerStatus").textContent="Це відео не вдалося відтворити. Перевір Video ID або вибери інше відео.";isPlaying=false;clipExpired=true;stopTimers();}}});
}
function onPlayerStateChange(e){
  if(adminPreviewing){
    if(e.data===YT.PlayerState.PLAYING)$("adminPreviewStatus").textContent="Відтворюється у YouTube-плеєрі під грою.";
    else if(e.data===YT.PlayerState.ENDED||e.data===YT.PlayerState.PAUSED)$("adminPreviewStatus").textContent="Прослуховування завершено або призупинено.";
    return;
  }
  if(e.data===YT.PlayerState.PLAYING){
    isPlaying=true;$("playBtn").textContent="Ⅱ";$("playState").textContent="ЗАРАЗ ГРАЄ";
    if(current){configureClipBounds(current.start);startTimers();}
  }else if(e.data===YT.PlayerState.PAUSED){
    isPlaying=false;stopTimers();$("playBtn").textContent="▶";
    if(!clipExpired){$("playState").textContent="ПРИЗУПИНЕНО";updateClipProgress();}
  }else if(e.data===YT.PlayerState.ENDED){
    isPlaying=false;finishClip();
  }else if(e.data===YT.PlayerState.CUED&&current){
    isPlaying=false;clipExpired=false;configureClipBounds(current.start);
    $("playBtn").textContent="▶";$("playState").textContent="ГОТОВИЙ ДО СТАРТУ";
  }
}
function startGame(){
  const pool=availableSongs();
  if(pool.length<4){alert("Поки що в цій категорії недостатньо налаштованих пісень. Додай YouTube Video ID щонайменше для 4 треків у файлі script.js. Інструкція — у README.");return;}
  if(currentUser&&currentUser.activeGame&&!confirm("У профілі є незавершена гра. Почати нову й замінити збережену гру?"))return;
  adminPreviewing=false;document.body.classList.remove("admin-previewing");
  gameFinished=false;currentStreak=0;streakBroken=false;renderStreakMascot();
  deck=shuffle(pool).slice(0,Math.min(15,pool.length));round=0;score=0;correct=0;answered=0;updateStats();showScreen("gameScreen");syncDifficultyControls();nextRound();
}
function nextRound(){
  stopTimers();if(adminPreviewing){adminPreviewing=false;document.body.classList.remove("admin-previewing");}
  if(round>=deck.length){finishGame();return;}
  roundHintsUsed.clear();
  current=deck[round];round++;isPlaying=false;clipExpired=false;clipStartSeconds=current.start;
  clipDuration=DIFFICULTIES[selectedDifficulty].seconds;clipEndSeconds=current.start+clipDuration;seconds=clipDuration;
  $("roundNumber").textContent=String(round).padStart(2,"0");$("sideRound").textContent=round;$("categoryLabel").textContent=categoryNames[selectedCategory];
  $("playerStatus").textContent=current.videoId?"Натисни ▶, щоб послухати фрагмент":"Для цього треку ще не додано YouTube Video ID";
  $("playState").textContent="ГОТОВИЙ ДО СТАРТУ";$("timeLeft").textContent=formatTime(clipDuration);$("progressFill").style.width="0%";syncDifficultyControls();updateHintUI();
  $("feedback").textContent="";$("feedback").className="feedback";$("nextBtn").disabled=true;
  if(playerReady){
    clipExpired=true;
    player.stopVideo();
    player.cueVideoById({videoId:current.videoId,startSeconds:current.start,endSeconds:current.start+clipDuration});
  }
  const distractors=shuffle(songs.filter(s=>s!==current)).slice(0,3);
  const options=shuffle([current,...distractors]);
  $("answers").innerHTML="";
  options.forEach((s,i)=>{const b=document.createElement("button");b.className="answer-btn";b.innerHTML=`<span class="answer-key">${String.fromCharCode(65+i)}</span><span>${escapeHtml(s.title)}</span>`;b.addEventListener("click",()=>chooseAnswer(s,b));$("answers").appendChild(b);});
  $("nextBtn").textContent=round===deck.length?"Побачити результат →":"Наступна пісня →";
  saveActiveGame(false);
}
function escapeHtml(str){return String(str).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function playClip(){
  if(!current||!playerReady)return;
  if(!current.videoId){$("playerStatus").textContent="Додай Video ID для цієї пісні у script.js";return;}
  adminPreviewing=false;document.body.classList.remove("admin-previewing");
  const state=player.getPlayerState();
  if(state===YT.PlayerState.PLAYING){player.pauseVideo();return;}
  if(state===YT.PlayerState.PAUSED&&!clipExpired){player.playVideo();return;}
  clipExpired=false;configureClipBounds(current.start);
  player.loadVideoById({videoId:current.videoId,startSeconds:clipStartSeconds,endSeconds:clipEndSeconds});
  $("playerStatus").textContent="Фрагмент відтворюється у YouTube-плеєрі під грою.";
}
function formatTime(value){const total=Math.max(0,Math.floor(value));return Math.floor(total/60)+":"+String(total%60).padStart(2,"0");}
function configureClipBounds(startSeconds){
  clipStartSeconds=startSeconds;
  clipDuration=DIFFICULTIES[selectedDifficulty].seconds;
  clipEndSeconds=startSeconds+clipDuration;
  seconds=clipDuration;
  $("timeLeft").textContent=formatTime(clipDuration);
}
function updateClipProgress(){
  if(!playerReady||!current||clipEndSeconds===null||clipDuration<=0)return;
  const position=player.getCurrentTime();
  const elapsed=Math.max(0,position-clipStartSeconds);
  const remaining=Math.max(0,clipEndSeconds-position);
  seconds=Math.ceil(remaining);
  $("timeLeft").textContent=formatTime(seconds);
  $("progressFill").style.width=Math.min(100,elapsed/clipDuration*100)+"%";
  if(remaining<=0.05)finishClip();
}
function finishClip(){
  if(clipExpired)return;
  clipExpired=true;isPlaying=false;stopTimers();
  $("playBtn").textContent="▶";$("playState").textContent="ФРАГМЕНТ ЗАВЕРШЕНО";
  $("timeLeft").textContent="0:00";$("progressFill").style.width="100%";
  if(player&&player.getPlayerState()===YT.PlayerState.PLAYING)player.pauseVideo();
}
function setDifficulty(value){
  if(!hasDifficulty(value)){
    console.error("Невідомий рівень складності:",value);
    $("feedback").textContent="Не вдалося змінити рівень складності.";
    syncDifficultyControls();
    return;
  }
  const gameActive=$("gameScreen").classList.contains("active");
  if(gameActive&&difficultyOrder.indexOf(value)<difficultyOrder.indexOf(selectedDifficulty)){
    $("feedback").textContent="Підвищити складність у поточній грі не можна.";
    syncDifficultyControls();
    return;
  }
  if(value===selectedDifficulty){syncDifficultyControls();return;}
  selectedDifficulty=value;syncDifficultyControls();
  if(!gameActive||!current)return;
  stopTimers();isPlaying=false;clipExpired=true;
  configureClipBounds(current.start);
  $("progressFill").style.width="0%";$("playBtn").textContent="▶";$("playState").textContent="ГОТОВИЙ ДО СТАРТУ";
  if(playerReady&&current.videoId){
    player.stopVideo();
    player.cueVideoById({videoId:current.videoId,startSeconds:current.start,endSeconds:current.start+clipDuration});
  }
  saveActiveGame(answered>=round);
}
function startTimers(){
  stopTimers();
  if(!playerReady||!current||clipEndSeconds===null||clipDuration<=0)return;
  updateClipProgress();
  if(!clipExpired)progressTimer=setInterval(updateClipProgress,100);
}
function stopTimers(){clearInterval(progressTimer);progressTimer=null;}
function updateHintUI(){
  const active=Boolean(current)&&answered<round;
  $("genreHintBtn").disabled=!active||roundHintsUsed.has("genre");
  $("artistHintBtn").disabled=!active||roundHintsUsed.has("artist");
  const revealed=[];
  if(current&&roundHintsUsed.has("genre"))revealed.push(`Жанр: ${categoryNames[current.category]||current.category} (−${HINT_COSTS.genre})`);
  if(current&&roundHintsUsed.has("artist"))revealed.push(`Виконавець: ${current.artist} (−${HINT_COSTS.artist})`);
  $("hintReveal").textContent=revealed.join(" · ");
}
function useHint(type){
  if(!current||answered>=round||roundHintsUsed.has(type))return;
  const values={
    genre:categoryNames[current.category]||current.category,
    artist:current.artist
  };
  if(!Object.prototype.hasOwnProperty.call(HINT_COSTS,type)||!values[type]){
    console.error("Невідома підказка:",type);
    return;
  }
  roundHintsUsed.add(type);score-=HINT_COSTS[type];updateStats();updateHintUI();
  saveActiveGame(false);
}
function chooseAnswer(song,button){
  if(answered>=round)return;
  answered++;stopTimers();player?.pauseVideo();updateHintUI();
  document.querySelectorAll(".answer-btn").forEach(b=>b.disabled=true);
  const isCorrect=song.title===current.title;
  if(isCorrect){const points=DIFFICULTIES[selectedDifficulty].points;score+=points;correct++;currentStreak++;streakBroken=false;button.classList.add("correct");$("feedback").textContent=`Правильно! +${points} балів 🎉`;$("feedback").className="feedback good";}
  else{currentStreak=0;streakBroken=true;button.classList.add("wrong");$("feedback").textContent=`Не зовсім! Правильна відповідь: ${current.title} — ${current.artist}`;$("feedback").className="feedback bad";document.querySelectorAll(".answer-btn").forEach(b=>{if(b.textContent.includes(current.title))b.classList.add("correct");});}
  renderStreakMascot();
  $("playerStatus").textContent=`${current.title} — ${current.artist}`;$("nextBtn").disabled=false;updateStats();saveActiveGame(true);
}
function renderStreakMascot(){
  let mood="idle",face="😶",message="Чекаю на першу відповідь";
  if(streakBroken){mood="sad";face="😢";message="Серія збилася…";}
  else if(currentStreak>=4){mood="flow";face="😡🔥";message="Я В ПОТОЦІ!!!";}
  else if(currentStreak===3){mood="fire";face="🤩🔥";message="Я загорівся!";}
  else if(currentStreak===2){mood="smile";face="🙂";message="Вже є серія!";}
  else if(currentStreak===1){mood="calm";face="😐";message="Перша правильна!";}
  $("streakMascot").dataset.mood=mood;
  $("mascotFace").textContent=face;
  $("mascotMood").textContent=message;
  $("streakCount").textContent=`Серія: ${currentStreak}`;
}
function updateStats(){
  $("score").textContent=score;$("sideScore").textContent=score;$("correctCount").textContent=correct;
  $("accuracy").textContent=answered?Math.round(correct/answered*100)+"%":"—";
}
function finishGame(){
  stopTimers();player?.stopVideo();showScreen("resultScreen");
  const pct=answered?Math.round(correct/answered*100):0;
  $("finalScore").textContent=score;$("finalCorrect").textContent=correct;$("finalTotal").textContent=answered;$("finalAccuracy").textContent=pct+"%";
  $("resultTitle").textContent=pct>=80?"Ти музичний геній!":pct>=50?"Гарний результат!":"Є куди прокачуватись!";
  $("resultText").textContent=pct>=80?"Ти знаєш українську музику на відмінно.": "Послухай ще трохи хітів і спробуй знову!";
  recordCompletedGame(pct);
}
function setAccountMessage(message){$("accountMessage").textContent=message;}
function setAdminMessage(message){$("adminMessage").textContent=message;}
function loadUserRecords(){
  try{
    const raw=localStorage.getItem(USERS_STORAGE_KEY);
    if(!raw)return {};
    const parsed=JSON.parse(raw);
    if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))throw new Error("Неправильний формат профілів");
    return parsed;
  }catch(error){
    console.error("Не вдалося завантажити локальні профілі:",error);
    setAccountMessage("Не вдалося прочитати локальні профілі. Перевір сховище браузера.");
    return {};
  }
}
function persistUserRecords(){
  try{
    localStorage.setItem(USERS_STORAGE_KEY,JSON.stringify(userRecords));
    return true;
  }catch(error){
    console.error("Не вдалося зберегти локальні профілі:",error);
    setAccountMessage("Не вдалося зберегти дані. Перевір доступне місце у сховищі браузера.");
    return false;
  }
}
function readAdminConfig(){
  try{
    const raw=localStorage.getItem(ADMIN_STORAGE_KEY);
    if(!raw)return null;
    const parsed=JSON.parse(raw);
    if(!parsed||typeof parsed.salt!=="string"||typeof parsed.hash!=="string")throw new Error("Неправильний формат коду адміністратора");
    return parsed;
  }catch(error){
    console.error("Не вдалося прочитати локальний код адміністратора:",error);
    return null;
  }
}
function randomSalt(){
  const bytes=crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode.apply(null,bytes));
}
async function deriveHash(value,salt){
  if(!crypto.subtle)throw new Error("Для локального захисту потрібен сучасний браузер і адреса localhost або HTTPS.");
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(value),"PBKDF2",false,["deriveBits"]);
  const saltBytes=Uint8Array.from(atob(salt),character=>character.charCodeAt(0));
  const bits=await crypto.subtle.deriveBits({name:"PBKDF2",salt:saltBytes,iterations:120000,hash:"SHA-256"},key,256);
  return Array.from(new Uint8Array(bits),byte=>byte.toString(16).padStart(2,"0")).join("");
}
function normalizedUsername(value){return value.trim().toLocaleLowerCase();}
function createProfile(username,salt,passwordHash){
  return {username,salt,passwordHash,stats:{matchesPlayed:0,totalScore:0,bestScore:0,totalCorrect:0,totalAnswered:0},history:[],activeGame:null};
}
function setCurrentUser(key){
  currentUserKey=key;
  currentUser=userRecords[key]||null;
  if(currentUser){
    try{localStorage.setItem(ACTIVE_USER_KEY,key);}
    catch(error){console.error("Не вдалося запам'ятати активний профіль:",error);setAccountMessage("Профіль увійшов, але браузер не запам'ятав вхід.");}
  }
  renderAccountUI();
}
function setAuthMode(mode){
  authMode=mode;
  $("accountForm").classList.remove("hidden");
  $("profilePanel").classList.add("hidden");
  $("accountTitle").textContent=mode==="register"?"Створити профіль":"Увійти";
  $("accountSubmit").textContent=mode==="register"?"Зареєструватися":"Увійти";
  $("accountPassword").autocomplete=mode==="register"?"new-password":"current-password";
  $("authModeToggle").textContent=mode==="register"?"Уже є профіль? Увійти":"Створити новий профіль";
  setAccountMessage("");
}
function openAccountModal(){
  if(currentUser){
    $("accountTitle").textContent="Мій профіль";
    $("accountForm").classList.add("hidden");
    $("authModeToggle").classList.add("hidden");
    $("profilePanel").classList.remove("hidden");
    renderProfile();
  }else{
    $("authModeToggle").classList.remove("hidden");
    setAuthMode(authMode);
  }
  $("accountModal").classList.remove("hidden");
}
async function submitAccountForm(event){
  event.preventDefault();
  const username=$("accountUsername").value.trim();
  const password=$("accountPassword").value;
  const key=normalizedUsername(username);
  if(username.length<3||username.length>24){setAccountMessage("Ім'я має містити від 3 до 24 символів.");return;}
  if(password.length<6){setAccountMessage("Пароль має містити щонайменше 6 символів.");return;}
  $("accountSubmit").disabled=true;
  try{
    if(authMode==="register"){
      if(userRecords[key]){setAccountMessage("Такий профіль уже існує. Увійди або вибери інше ім'я.");return;}
      const salt=randomSalt();
      const passwordHash=await deriveHash(password,salt);
      userRecords[key]=createProfile(username,salt,passwordHash);
      if(!persistUserRecords()){delete userRecords[key];return;}
      setCurrentUser(key);
      $("accountPassword").value="";
      $("accountForm").classList.add("hidden");
      $("authModeToggle").classList.add("hidden");
      $("profilePanel").classList.remove("hidden");
      renderProfile();
      setAccountMessage("Профіль створено. Прогрес зберігається в цьому браузері.");
      return;
    }
    const profile=userRecords[key];
    if(!profile){setAccountMessage("Профіль не знайдено. Створи новий або перевір ім'я.");return;}
    const passwordHash=await deriveHash(password,profile.salt);
    if(passwordHash!==profile.passwordHash){setAccountMessage("Неправильне ім'я або пароль.");return;}
    setCurrentUser(key);
    $("accountPassword").value="";
    $("accountForm").classList.add("hidden");
    $("authModeToggle").classList.add("hidden");
    $("profilePanel").classList.remove("hidden");
    renderProfile();
  }catch(error){
    console.error("Не вдалося виконати операцію з профілем:",error);
    setAccountMessage(error.message||"Не вдалося виконати операцію. Перевір налаштування браузера.");
  }finally{
    $("accountSubmit").disabled=false;
  }
}
function renderAccountUI(){
  $("accountBtn").textContent=currentUser?"👤 "+currentUser.username:"Увійти";
  renderResumeButton();
}
function renderResumeButton(){
  const saved=currentUser&&currentUser.activeGame;
  $("resumeBtn").hidden=!saved;
  if(saved)$("resumeBtn").textContent="Продовжити гру · раунд "+(saved.answeredCurrent?saved.round+1:saved.round);
}
function renderProfile(){
  if(!currentUser)return;
  const stats=currentUser.stats||{};
  const totalAnswered=Number(stats.totalAnswered)||0;
  $("profileName").textContent=currentUser.username;
  $("profileMatches").textContent=Number(stats.matchesPlayed)||0;
  $("profileBest").textContent=Number(stats.bestScore)||0;
  $("profileAccuracy").textContent=totalAnswered?Math.round((Number(stats.totalCorrect)||0)/totalAnswered*100)+"%":"—";
  const history=Array.isArray(currentUser.history)?currentUser.history:[];
  $("profileHistory").innerHTML=history.length?history.slice(0,10).map(match=>{
    const date=new Date(match.date);
    const dateText=Number.isNaN(date.getTime())?"Дата невідома":date.toLocaleString();
    return `<article class="history-entry"><div><b>${escapeHtml(match.categoryLabel||"Гра")}</b><small>${escapeHtml(dateText)} · ${Number(match.correct)||0}/${Number(match.total)||0} правильних</small></div><strong>${Number(match.score)||0} балів</strong></article>`;
  }).join(""):"<p class=\"muted\">Завершені ігри з'являться тут.</p>";
}
function songKey(song){return [song.videoId,song.title,song.artist].join("::");}
function saveActiveGame(answeredCurrent){
  if(!currentUser||!current||!deck.length||gameFinished)return;
  currentUser.activeGame={songKeys:deck.map(songKey),round,score,correct,answered,category:selectedCategory,difficulty:selectedDifficulty,duration:DIFFICULTIES[selectedDifficulty].seconds,hintsUsed:Array.from(roundHintsUsed),currentStreak,streakBroken,answeredCurrent:Boolean(answeredCurrent)};
  persistUserRecords();
  renderResumeButton();
}
function resumeSavedGame(){
  if(!currentUser||!currentUser.activeGame)return;
  const saved=currentUser.activeGame;
  const savedKeys=Array.isArray(saved.songKeys)?saved.songKeys:[];
  const restoredDeck=savedKeys.map(key=>songs.find(song=>songKey(song)===key));
  if(!restoredDeck.length||restoredDeck.some(song=>!song)||saved.round<1||saved.round>restoredDeck.length){
    currentUser.activeGame=null;
    persistUserRecords();
    renderResumeButton();
    setAccountMessage("Збережену гру не вдалося відновити: каталог пісень змінився.");
    return;
  }
  const savedHints=Array.isArray(saved.hintsUsed)?saved.hintsUsed.filter(hint=>hint==="genre"||hint==="artist"):[];
  deck=restoredDeck;
  selectedCategory=categoryNames[saved.category]?saved.category:"all";
  if(hasDifficulty(saved.difficulty))selectedDifficulty=saved.difficulty;
  else{
    const savedDuration=Number(saved.duration);
    selectedDifficulty=!Number.isFinite(savedDuration)?"medium":savedDuration===0||savedDuration>=15?"easy":savedDuration<=5?"hard":"medium";
  }
  score=Number(saved.score)||0;correct=Number(saved.correct)||0;answered=Number(saved.answered)||0;
  const savedStreak=Number(saved.currentStreak);
  currentStreak=Number.isFinite(savedStreak)?Math.max(0,Math.floor(savedStreak)):0;
  streakBroken=saved.streakBroken===true;
  if(streakBroken)currentStreak=0;
  round=saved.answeredCurrent?saved.round:saved.round-1;
  gameFinished=false;
  document.querySelectorAll(".category-card").forEach(card=>card.classList.toggle("selected",card.dataset.category===selectedCategory));
  updateStats();
  showScreen("gameScreen");
  syncDifficultyControls();renderStreakMascot();
  nextRound();
  if(!saved.answeredCurrent){
    roundHintsUsed=new Set(savedHints);
    updateHintUI();
    saveActiveGame(false);
  }
}
function recordCompletedGame(accuracy){
  gameFinished=true;
  if(!currentUser)return;
  const stats=currentUser.stats||(currentUser.stats={matchesPlayed:0,totalScore:0,bestScore:0,totalCorrect:0,totalAnswered:0});
  stats.matchesPlayed=(Number(stats.matchesPlayed)||0)+1;
  stats.totalScore=(Number(stats.totalScore)||0)+score;
  stats.bestScore=Math.max(Number(stats.bestScore)||0,score);
  stats.totalCorrect=(Number(stats.totalCorrect)||0)+correct;
  stats.totalAnswered=(Number(stats.totalAnswered)||0)+answered;
  const history=Array.isArray(currentUser.history)?currentUser.history:[];
  history.unshift({date:new Date().toISOString(),category:selectedCategory,categoryLabel:categoryNames[selectedCategory]||selectedCategory,score,correct,total:answered,accuracy});
  currentUser.history=history.slice(0,50);
  currentUser.activeGame=null;
  persistUserRecords();
  renderAccountUI();
  if(!$("accountModal").classList.contains("hidden"))renderProfile();
}
function openAdminGate(){
  if(adminPreviewing){adminPreviewing=false;document.body.classList.remove("admin-previewing");player?.stopVideo();}
  adminConfig=readAdminConfig();
  adminSetupMode=!adminConfig;
  $("adminTitle").textContent=adminSetupMode?"Створи локальний код адміністратора":"Доступ до адмін-панелі";
  $("adminCodeLabel").textContent=adminSetupMode?"Новий код (щонайменше 8 символів)":"Код доступу";
  $("adminCodeSubmit").textContent=adminSetupMode?"Зберегти код":"Відкрити";
  $("adminCodeInput").value="";
  $("adminCodeForm").classList.remove("hidden");
  $("adminPanel").classList.add("hidden");
  setAdminMessage(adminSetupMode?"Код створюється лише для цього браузера й не є реальною серверною авторизацією.":"");
  $("adminModal").classList.remove("hidden");
  $("adminCodeInput").focus();
}
async function submitAdminCode(event){
  event.preventDefault();
  const code=$("adminCodeInput").value;
  if(code.length<8){setAdminMessage("Використай щонайменше 8 символів.");return;}
  $("adminCodeSubmit").disabled=true;
  try{
    if(adminSetupMode){
      const salt=randomSalt();
      const hash=await deriveHash(code,salt);
      const config={salt,hash};
      try{localStorage.setItem(ADMIN_STORAGE_KEY,JSON.stringify(config));}
      catch(error){console.error("Не вдалося зберегти код адміністратора:",error);setAdminMessage("Не вдалося зберегти код у браузері.");return;}
      adminConfig=config;
    }else{
      const hash=await deriveHash(code,adminConfig.salt);
      if(hash!==adminConfig.hash){setAdminMessage("Неправильний код доступу.");return;}
    }
    $("adminCodeInput").value="";
    $("adminCodeForm").classList.add("hidden");
    $("adminPanel").classList.remove("hidden");
    setAdminMessage("");
    renderAdminSongs();
  }catch(error){
    console.error("Не вдалося перевірити код адміністратора:",error);
    setAdminMessage(error.message||"Не вдалося перевірити код.");
  }finally{
    $("adminCodeSubmit").disabled=false;
  }
}
function renderAdminSongs(){
  const query=$("adminSearch").value.trim().toLocaleLowerCase();
  const visible=songs.map((song,index)=>({song,index})).filter(({song})=>
    [song.title,song.artist,song.category,categoryNames[song.category],song.videoId].join(" ").toLocaleLowerCase().includes(query)
  );
  $("adminSongCount").textContent=songs.length;
  $("adminSongs").innerHTML=visible.length?visible.map(({song,index})=>{
    const category=categoryNames[song.category]||song.category;
    const videoLabel=song.videoId?"YouTube ID: "+song.videoId:"Відео ще не додано";
    return `<article class="admin-song-row"><div class="admin-song-copy"><b>${escapeHtml(song.title)}</b><small>${escapeHtml(song.artist)} · ${escapeHtml(category)} · ${escapeHtml(videoLabel)}</small></div><button class="replay-btn admin-preview-btn" type="button" data-preview-song="${index}" ${song.videoId?"":"disabled"} aria-label="Прослухати ${escapeHtml(song.title)}">▶</button></article>`;
  }).join(""):"<p class=\"muted\">Нічого не знайдено.</p>";
}
function playAdminSong(index){
  const song=songs[index];
  if(!song)return;
  if(!song.videoId){$("adminPreviewStatus").textContent="Для цього треку ще немає YouTube ID.";return;}
  if(!playerReady){$("adminPreviewStatus").textContent="YouTube-плеєр ще завантажується.";return;}
  adminPreviewing=true;
  document.body.classList.add("admin-previewing");
  $("adminPreviewStatus").textContent="Завантажую: "+song.title;
  player.loadVideoById({videoId:song.videoId,startSeconds:song.start});
  player.playVideo();
  $("adminModal").classList.add("hidden");
  $("youtubePlayer").scrollIntoView({behavior:"smooth",block:"center"});
}
function closeAdminModal(){
  if(adminPreviewing){player?.stopVideo();adminPreviewing=false;}
  document.body.classList.remove("admin-previewing");
  $("adminModal").classList.add("hidden");
}
function initializeLocalFeatures(){
  userRecords=loadUserRecords();
  adminConfig=readAdminConfig();
  try{
    const key=localStorage.getItem(ACTIVE_USER_KEY);
    if(key&&userRecords[key]){
      currentUserKey=key;
      currentUser=userRecords[key];
      currentUser.stats=currentUser.stats||{matchesPlayed:0,totalScore:0,bestScore:0,totalCorrect:0,totalAnswered:0};
      currentUser.history=Array.isArray(currentUser.history)?currentUser.history:[];
    }
  }catch(error){
    console.error("Не вдалося відновити активний профіль:",error);
    setAccountMessage("Не вдалося відновити активний профіль із браузера.");
  }
  renderAccountUI();
}
document.querySelectorAll(".category-card").forEach(card=>card.addEventListener("click",()=>{document.querySelectorAll(".category-card").forEach(c=>c.classList.remove("selected"));card.classList.add("selected");selectedCategory=card.dataset.category;}));
$("startBtn").addEventListener("click",startGame);$("resumeBtn").addEventListener("click",resumeSavedGame);
$("modalStart").addEventListener("click",()=>{$("howModal").classList.add("hidden");startGame();});
$("howBtn").addEventListener("click",()=>$("howModal").classList.remove("hidden"));$("closeModal").addEventListener("click",()=>$("howModal").classList.add("hidden"));
$("backBtn").addEventListener("click",()=>{saveActiveGame(answered>=round);stopTimers();player?.stopVideo();showScreen("homeScreen");});
$("nextBtn").addEventListener("click",nextRound);$("playBtn").addEventListener("click",playClip);$("replayBtn").addEventListener("click",()=>{if(current&&playerReady&&current.videoId){adminPreviewing=false;document.body.classList.remove("admin-previewing");stopTimers();clipExpired=false;configureClipBounds(current.start);player.loadVideoById({videoId:current.videoId,startSeconds:clipStartSeconds,endSeconds:clipEndSeconds});}});
$("againBtn").addEventListener("click",startGame);$("homeBtn").addEventListener("click",()=>showScreen("homeScreen"));
$("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;if(playerReady){if(soundOn)player.unMute();else player.mute();}$("soundToggle").textContent=soundOn?"🔊":"🔇";});
$("volumeControl").addEventListener("input",e=>{if(playerReady)player.setVolume(Number(e.target.value));});
$("difficulty").addEventListener("change",e=>setDifficulty(e.target.value));
$("gameDifficulty").addEventListener("change",e=>setDifficulty(e.target.value));
$("genreHintBtn").addEventListener("click",()=>useHint("genre"));
$("artistHintBtn").addEventListener("click",()=>useHint("artist"));
$("accountBtn").addEventListener("click",openAccountModal);
$("accountClose").addEventListener("click",()=>$("accountModal").classList.add("hidden"));
$("accountForm").addEventListener("submit",submitAccountForm);
$("authModeToggle").addEventListener("click",()=>setAuthMode(authMode==="login"?"register":"login"));
$("logoutBtn").addEventListener("click",()=>{
  if(currentUser&&current)saveActiveGame(answered>=round);
  try{localStorage.removeItem(ACTIVE_USER_KEY);}catch(error){console.error("Не вдалося завершити локальну сесію:",error);}
  currentUser=null;currentUserKey=null;
  $("accountForm").classList.remove("hidden");$("authModeToggle").classList.remove("hidden");$("profilePanel").classList.add("hidden");
  setAuthMode("login");renderAccountUI();
});
$("adminAccessBtn").addEventListener("click",openAdminGate);
$("adminCodeForm").addEventListener("submit",submitAdminCode);
$("adminClose").addEventListener("click",closeAdminModal);
$("adminSearch").addEventListener("input",renderAdminSongs);
$("adminSongs").addEventListener("click",event=>{
  const button=event.target.closest("[data-preview-song]");
  if(button)playAdminSong(Number(button.dataset.previewSong));
});
window.addEventListener("beforeunload",()=>saveActiveGame(answered>=round));
syncDifficultyControls();updateHintUI();renderStreakMascot();
initializeLocalFeatures();
