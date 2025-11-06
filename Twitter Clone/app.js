// Minimal app logic for timeline, dark mode, trending, login, compose, routing, and persistence.

const DEFAULT_TWEETS = [
	{ id:1, user:"Emmanuel", handle:"@emmanuel", text:"Hello Devs! ✨", time:"1h" },
	{ id:2, user:"Zodwa", handle:"@zodwa", text:"Building UI is super fun.", time:"2h" },
	{ id:3, user:"Zanele", handle:"@zanele", text:"responsive layouts are really cool!", time:"1d" },
	{ id:4, user:"Zibuyile", handle:"@zibuyile", text:"being a developer is fun", time:"3h" }
];

const trends = [
	"#WebDev", "#CSS", "#JavaScript", "#OpenSource", "#BuildInPublic"
];

const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

/* Persistence */
const TWEETS_STORAGE_KEY = "tc_tweets_v2"; // versioned to surface new defaults
function loadTweets(){
	try{
		const raw = localStorage.getItem(TWEETS_STORAGE_KEY);
		if(!raw) return DEFAULT_TWEETS.slice();
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed : DEFAULT_TWEETS.slice();
	}catch{
		return DEFAULT_TWEETS.slice();
	}
}

function saveTweets(){
	localStorage.setItem(TWEETS_STORAGE_KEY, JSON.stringify(tweets));
}

let tweets = loadTweets();

function renderTweets(){
	const container = $("#tweets");
	container.innerHTML = "";
	for(const t of tweets.slice().reverse()){
		const el = document.createElement("article");
		el.className = "tweet";
		el.innerHTML = `
			<div class="avatar" aria-hidden="true"></div>
			<div class="body">
				<div class="meta"><strong>${escapeHtml(t.user)}</strong> <span class="muted">${escapeHtml(t.handle)}</span> · <span class="muted">${t.time}</span></div>
				<p>${escapeHtml(t.text)}</p>
			</div>
		`;
		container.appendChild(el);
	}
}

function renderTrends(){
	const list = $("#trendingList");
	list.innerHTML = "";
	for(const tag of trends){
		const li = document.createElement("li");
		li.textContent = tag;
		list.appendChild(li);
	}

	// Mirror into Explore page list
	const explore = $("#exploreTrends");
	if(explore){
		explore.innerHTML = "";
		for(const tag of trends){
			const li = document.createElement("li");
			li.textContent = tag;
			explore.appendChild(li);
		}
	}
}

/* Dark mode (Custom feature — implemented without Cursor) */
const themeToggle = $("#themeToggle");
function setTheme(dark){
	if(dark) document.documentElement.classList.add("dark");
	else document.documentElement.classList.remove("dark");
	localStorage.setItem("tc_theme", dark ? "dark" : "light");
	themeToggle.textContent = dark ? "☀️" : "🌙";
}
themeToggle.addEventListener("click", ()=> setTheme(!document.documentElement.classList.contains("dark")));
setTheme(localStorage.getItem("tc_theme")==="dark");

/* Tweet posting */
const tweetInput = $("#tweetInput");
const charCount = $("#charCount");
const tweetError = $("#tweetError");
tweetInput.addEventListener("input", ()=> charCount.textContent = 280 - tweetInput.value.length);
tweetInput.addEventListener("input", ()=>{
	if(tweetInput.value.trim()){
		tweetInput.removeAttribute("aria-invalid");
		tweetError.textContent = "";
	}
});

$("#postTweet").addEventListener("click", ()=>{
	const txt = tweetInput.value.trim();
	if(!txt){
		tweetInput.setAttribute("aria-invalid","true");
		tweetError.classList.add("error");
		tweetError.textContent = "Please enter text before tweeting.";
		return;
	}
	const newTweet = { id:Date.now(), user:currentUserName(), handle:currentUserHandle(), text:txt, time:"now" };
	tweets.push(newTweet);
	saveTweets();
	tweetInput.value = ""; charCount.textContent = 280; tweetError.textContent = ""; tweetInput.removeAttribute("aria-invalid");
	renderTweets();
});

/* Trending render */
renderTrends();
renderTweets();

/* Simple escape to avoid injection in this demo */
function escapeHtml(s){ return (s+"").replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c])); }

/* --- Login modal (Custom feature — Cursor-assisted) --- */
/* The following login modal and handlers were constructed with Cursor-based assistance.
   They implement a minimal mock login flow and persist user name in sessionStorage. */

const loginBtn = $("#loginBtn");
const loginModal = $("#loginModal");
const loginForm = $("#loginForm");
const closeLogin = $("#closeLogin");

loginBtn.addEventListener("click", ()=> openModal(loginModal));
closeLogin.addEventListener("click", ()=> closeModal(loginModal));
loginForm.addEventListener("submit", (e)=>{
	e.preventDefault();
	const name = $("#username").value.trim();
	// Mock login: persist username
	if(name){
		sessionStorage.setItem("tc_user", name);
		updateProfileDisplay();
		closeModal(loginModal);
	}
});

/* --- Compose modal (Custom feature — Cursor-assisted) --- */
/* Cursor-assisted compose modal: allows writing a tweet in a focused modal. */

const composeBtn = $("#composeBtn");
const composeModal = $("#composeModal");
const composeInput = $("#composeInput");
const composePost = $("#composePost");
const closeCompose = $("#closeCompose");
const composeError = $("#composeError");

composeBtn.addEventListener("click", ()=> openModal(composeModal));
closeCompose.addEventListener("click", ()=> closeModal(composeModal));
composePost.addEventListener("click", ()=>{
	const txt = composeInput.value.trim();
	if(!txt){
		composeInput.setAttribute("aria-invalid","true");
		composeError.classList.add("error");
		composeError.textContent = "Please enter text before tweeting.";
		return;
	}
	const newTweet = { id:Date.now(), user:currentUserName(), handle:currentUserHandle(), text:txt, time:"now" };
	tweets.push(newTweet);
	saveTweets();
	composeInput.value = "";
	closeModal(composeModal);
	renderTweets();
});

composeInput.addEventListener("input", ()=>{
	if(composeInput.value.trim()){
		composeInput.removeAttribute("aria-invalid");
		composeError.textContent = "";
	}
});

/* modal helpers */
function openModal(m){ m.classList.remove("hidden"); }
function closeModal(m){ m.classList.add("hidden"); }

/* Profile display & simple user helpers */
function currentUserName(){ return sessionStorage.getItem("tc_user") || "Guest"; }
function currentUserHandle(){ const u = sessionStorage.getItem("tc_user"); return u ? "@" + u.toLowerCase().replace(/\s+/g,"") : "@guest"; }

function updateProfileDisplay(){
	const img = document.querySelector(".profile-card img");
	const nameEl = document.querySelector(".profile-card strong");
	const handleEl = document.querySelector(".profile-card .muted");
	nameEl.textContent = currentUserName();
	handleEl.textContent = currentUserHandle();
	loginBtn.textContent = sessionStorage.getItem("tc_user") ? "Account" : "Log in";
}

updateProfileDisplay();

/* Accessibility: close modals with Escape */
document.addEventListener("keydown", (e)=>{
	if(e.key === "Escape"){
		closeModal(loginModal);
		closeModal(composeModal);
	}
});

/* Simple client-side routing between Home and Explore */
const routes = {
	home: { show: () => { $(".timeline").classList.remove("hidden"); $("#explorePage").classList.add("hidden"); } },
	explore: { show: () => { $(".timeline").classList.add("hidden"); $("#explorePage").classList.remove("hidden"); } },
	notifications: { show: () => { /* reserved for future */ routes.home.show(); } },
	messages: { show: () => { /* reserved for future */ routes.home.show(); } }
};

function activateRoute(name){
	// Update sidebar active state and aria-current
	$$('.sidebar nav li').forEach(li => {
		if(li.getAttribute('data-route') === name){
			li.classList.add('active');
			li.setAttribute('aria-current','page');
		}else{
			li.classList.remove('active');
			li.removeAttribute('aria-current');
		}
	});
	(routes[name] || routes.home).show();
}

$$('.sidebar nav li').forEach(li => {
	li.addEventListener('click', () => activateRoute(li.getAttribute('data-route')));
	li.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activateRoute(li.getAttribute('data-route')); } });
});

// Initialize route to home
activateRoute('home');
