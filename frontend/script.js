// ----- Utility & Data -----
const DEFAULT_TARGETS = {
  calories: 2000,
  protein: 75,   // grams
  carbs: 275,
  fats: 70
};

// Simple sample meal-recipes database (for demo)
const SAMPLE_MEALS = [
  { id: "oats-protein", name: "Protein Oats", ingredients: ["oats","milk","banana","protein powder"],
    kcal: 420, protein: 28, carbs: 55, fat: 9,
    recipe: ["1. Mix oats + milk","2. Add mashed banana","3. Stir in protein powder","4. Serve hot"] },
  { id: "chickpea-salad", name: "Chickpea Salad", ingredients: ["chickpeas","tomato","cucumber","olive oil"],
    kcal: 380, protein: 16, carbs: 40, fat: 14,
    recipe: ["1. Drain chickpeas","2. Chop veggies","3. Toss with olive oil & salt","4. Serve chilled"] },
  { id: "grilled-chicken", name: "Grilled Chicken Bowl", ingredients: ["chicken breast","rice","broccoli"],
    kcal: 550, protein: 45, carbs: 50, fat: 12,
    recipe: ["1. Season chicken","2. Grill until cooked","3. Serve with rice & steamed broccoli"] }
];

// Simple AI-insights pool
const AI_INSIGHTS = [
  "Swap refined carbs for whole grains to maintain energy longer.",
  "Add a lean protein source to keep hunger at bay and support muscle recovery.",
  "Healthy fats (avocado, nuts) support nutrient absorption and satiety.",
  "Spread protein intake across meals to optimize muscle protein synthesis."
];

// ---------- Shared helpers ----------
function saveProfileToStorage(profile){ localStorage.setItem("nc_profile", JSON.stringify(profile)); }
function getProfile(){ return JSON.parse(localStorage.getItem("nc_profile") || "null"); }
function saveLastMeal(meal){ localStorage.setItem("nc_lastMeal", JSON.stringify(meal)); }
function getLastMeal(){ return JSON.parse(localStorage.getItem("nc_lastMeal") || "null"); }
function saveBadges(arr){ localStorage.setItem("nc_badges", JSON.stringify(arr)); }
function getBadges(){ return JSON.parse(localStorage.getItem("nc_badges") || "[]"); }

// ---------- Landing demo modal ----------
document.addEventListener("DOMContentLoaded", () => {
  // Modal logic
  const demoBtn = document.getElementById("demoBtn");
  const demoModal = document.getElementById("demoModal");
  const closeDemo = document.getElementById("closeDemo");

  if (demoBtn && demoModal && closeDemo) {
    demoBtn.addEventListener("click", () => {
      demoModal.classList.remove("hidden");
    });

    closeDemo.addEventListener("click", () => {
      demoModal.classList.add("hidden");
    });

    // Optional: close modal when clicking outside the inner content
    demoModal.addEventListener("click", (e) => {
      if (e.target === demoModal) {
        demoModal.classList.add("hidden");
      }
    });
  }

  // Initialize page-specific logic
  if (typeof initProfilePage === "function") initProfilePage();
  if (typeof initScanPage === "function") initScanPage();
  if (typeof initDashboardPage === "function") initDashboardPage();
  if (typeof initSuggestionsPage === "function") initSuggestionsPage();
  if (typeof initShoppingPage === "function") initShoppingPage();
});

// ---------- Profile page logic ----------
function initProfilePage(){
  const form = document.getElementById("profileForm");
  if(!form) return;

  let step = 1;
  const totalSteps = 3;
  const nextBtn = document.getElementById("nextBtn");
  const prevBtn = document.getElementById("prevBtn");
  const stepLabels = document.querySelectorAll(".step-label");

  function showStep(s){
    document.querySelectorAll(".form-step").forEach(el=>{
      el.classList.toggle("hidden", Number(el.dataset.step) !== s);
    });
    stepLabels.forEach((lab,idx)=> lab.classList.toggle("active", idx+1 === s));
    prevBtn.classList.toggle("hidden", s === 1);
    nextBtn.textContent = (s === totalSteps) ? "Get Started" : "Next";
  }
  showStep(step);

  nextBtn.addEventListener("click", ()=>{
    if(step < totalSteps){
      step++;
      showStep(step);
      return;
    }
    // final submit
    const profile = {
      name: document.getElementById("name").value || "User",
      age: Number(document.getElementById("age").value) || 0,
      weight: Number(document.getElementById("weight").value) || null,
      height: Number(document.getElementById("height").value) || null,
      usertype: document.getElementById("usertype").value || "general",
      restrictions: document.getElementById("restrictions").value || "",
      activity: document.getElementById("activity").value || "moderate",
      goal: document.getElementById("goal").value || "maintain",
      targets: DEFAULT_TARGETS
    };
    saveProfileToStorage(profile);
    // reset badges & last meal demo
    saveBadges([]);
    localStorage.removeItem("nc_lastMeal");
    alert("Profile saved! Redirecting to Scan page.");
    window.location.href = "scan.html";
  });

  prevBtn.addEventListener("click", ()=> {
    if(step > 1){ step--; showStep(step); }
  });
}

// ---------- Scan page logic ----------
function initScanPage(){
  const fileInput = document.getElementById("mealFile");
  if(!fileInput) return;
  const previewWrap = document.getElementById("previewWrap");
  const previewImg = document.getElementById("previewImg");
  const analyzeBtn = document.getElementById("analyzeBtn");
  const resultDiv = document.getElementById("analysisResult");

  fileInput.addEventListener("change", (e)=>{
    const file = e.target.files[0];
    if(!file) return;
    const url = URL.createObjectURL(file);
    previewImg.src = url;
    previewWrap.classList.remove("hidden");
    analyzeBtn.disabled = false;
  });

  analyzeBtn.addEventListener("click", ()=>{
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";
    // Mock AI analysis: pick a sample meal randomly and add small randomness
   analyzeBtn.addEventListener("click", async ()=>{
  const file = fileInput.files[0];
  if(!file) return;

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = "Analyzing...";

  try {
    const formData = new FormData();
    formData.append("meal", file);

    const res = await fetch("http://localhost:5000/analyze", {
      method: "POST",
      body: formData
    });

    if(!res.ok) throw new Error("Backend error");

    const data = await res.json();
    const foodsDetected = data.foods.map(f => f.name).join(", ");

    // Optional: for now, mock nutrient values until you integrate real nutrition API
    const mealResult = {
      name: foodsDetected,
      calories: 400, // placeholder
      protein: 25,
      carbs: 50,
      fat: 12,
      ingredients: data.foods.map(f=>f.name),
      recipe: ["Recipe coming soon..."]
    };

    // show results
    document.getElementById("resCalories").textContent = mealResult.calories + " kcal";
    document.getElementById("resProtein").textContent = mealResult.protein + " g";
    document.getElementById("resCarbs").textContent = mealResult.carbs + " g";
    document.getElementById("resFat").textContent = mealResult.fat + " g";
    document.getElementById("analysisText").textContent = `Detected: ${mealResult.name}. Ingredients: ${mealResult.ingredients.join(", ")}`;
    resultDiv.classList.remove("hidden");

    // save to storage & update dashboard
    saveLastMeal(mealResult);
    let consumed = JSON.parse(localStorage.getItem("nc_consumed") || "{}");
    consumed.calories = (consumed.calories||0) + mealResult.calories;
    consumed.protein = (consumed.protein||0) + mealResult.protein;
    consumed.carbs = (consumed.carbs||0) + mealResult.carbs;
    consumed.fat = (consumed.fat||0) + mealResult.fat;
    localStorage.setItem("nc_consumed", JSON.stringify(consumed));

  } catch(err){
    alert("Failed to analyze meal. Check backend.");
    console.error(err);
  } finally {
    analyzeBtn.textContent = "Analyze Meal";
    analyzeBtn.disabled = false;
  }
});

  });
}

// ---------- Dashboard logic ----------
function initDashboardPage(){
  const calBar = document.getElementById("calBar");
  const proteinBar = document.getElementById("proteinBar");
  const carbsBar = document.getElementById("carbsBar");
  const fatBar = document.getElementById("fatBar");
  if(!calBar) return; // not on this page

  const profile = getProfile() || { targets: DEFAULT_TARGETS };
  const targets = profile.targets || DEFAULT_TARGETS;
  const consumed = JSON.parse(localStorage.getItem("nc_consumed") || "{}");

  const cals = consumed.calories || 0;
  const prot = consumed.protein || 0;
  const carbs = consumed.carbs || 0;
  const fats = consumed.fat || 0;

  // set texts
  document.getElementById("calText").textContent = `${cals} / ${targets.calories} kcal`;
  document.getElementById("proteinText").textContent = `${prot} / ${targets.protein} g`;
  document.getElementById("carbText").textContent = `${carbs} / ${targets.carbs} g`;
  document.getElementById("fatText").textContent = `${fats} / ${targets.fats} g`;

  // set bars
  const pct = (a,b) => Math.min(100, Math.round((a/b||0)*100));
  setTimeout(()=>{ // animate
    calBar.style.width = pct(cals, targets.calories) + "%";
    proteinBar.style.width = pct(prot, targets.protein) + "%";
    carbsBar.style.width = pct(carbs, targets.carbs) + "%";
    fatBar.style.width = pct(fats, targets.fats) + "%";
  }, 140);

  // badges: simple rules (protein champion if >= 100% protein)
  const badges = getBadges();
  if(prot >= targets.protein && !badges.includes("Protein Champion")){
    badges.push("Protein Champion");
    saveBadges(badges);
  }
  if(cals >= targets.calories && !badges.includes("Calorie Crusher")){
    badges.push("Calorie Crusher");
    saveBadges(badges);
  }
  // render badges list
  const bList = document.getElementById("badgesList");
  bList.innerHTML = "";
  (getBadges()||[]).forEach(b=>{
    const d = document.createElement("div");
    d.className = "badge";
    d.innerHTML = `<strong>${b}</strong><div class="muted">Unlocked</div>`;
    bList.appendChild(d);
  });
}

// ---------- Suggestions page logic ----------
function initSuggestionsPage(){
  const ingList = document.getElementById("smartIngredients");
  if(!ingList) return;

  // derive smart ingredients from last meal & profile
  const profile = getProfile() || {};
  const lastMeal = getLastMeal() || SAMPLE_MEALS[0];
  const consumed = JSON.parse(localStorage.getItem("nc_consumed") || "{}");
  const targets = (profile.targets || DEFAULT_TARGETS);

  // simple heuristic: if protein below target, suggest protein-rich ingredients
  const suggestions = [];
  if((consumed.protein||0) < targets.protein) suggestions.push("Chicken breast / Tofu / Greek yogurt / Lentils");
  if((consumed.carbs||0) < targets.carbs) suggestions.push("Brown rice / Oats / Sweet potato");
  if((consumed.fat||0) < targets.fats) suggestions.push("Olive oil / Avocado / Nuts");
  if(profile.usertype === "vegan") suggestions.push("Tofu / Chickpeas / Quinoa");

  // populate smart ingredients
  ingList.innerHTML = "";
  suggestions.forEach(s=>{
    const li = document.createElement("li");
    li.textContent = s;
    ingList.appendChild(li);
  });

  // meal ideas (pick sample meals that match missing nutrients)
  const mealIdeasWrap = document.getElementById("mealIdeas");
  mealIdeasWrap.innerHTML = "";
  SAMPLE_MEALS.forEach(m=>{
    const el = document.createElement("div");
    el.className = "meal";
    el.dataset.id = m.id;
    el.innerHTML = `<strong>${m.name}</strong><div class="muted">${m.ingredients.join(", ")}</div>`;
    el.addEventListener("click", ()=> openRecipeModal(m));
    mealIdeasWrap.appendChild(el);
  });

  // AI insight random pick
  document.getElementById("aiInsight").textContent = AI_INSIGHTS[Math.floor(Math.random()*AI_INSIGHTS.length)];
}

// Recipe modal
function openRecipeModal(meal){
  const modal = document.getElementById("recipeModal");
  const content = document.getElementById("recipeContent");
  content.innerHTML = `<h3>${meal.name}</h3><p class="muted">Ingredients: ${meal.ingredients.join(", ")}</p>
    <ol>${meal.recipe.map(s=>`<li>${s}</li>`).join("")}</ol>
    <div style="margin-top:12px"><a class="btn primary" href="shopping.html?ing=${encodeURIComponent(meal.ingredients.join(","))}">Buy Ingredients</a></div>`;
  modal.classList.remove("hidden");
  document.getElementById("closeRecipe").onclick = ()=> modal.classList.add("hidden");
}

// ---------- Shopping page logic ----------
function initShoppingPage(){
  const wrap = document.getElementById("shoppingList");
  if(!wrap) return;

  // read query param for ingredients (from recipe "buy" button) or build from suggestions
  const urlParams = new URLSearchParams(window.location.search);
  const ingParam = urlParams.get("ing"); // comma-separated
  let items = [];
  if(ingParam){
    items = ingParam.split(",").map(s=>s.trim());
  } else {
    // fallback: gather smart ingredients from suggestions
    const lastMeal = getLastMeal();
    items = (lastMeal && lastMeal.ingredients) ? lastMeal.ingredients.slice(0,6) : ["milk","eggs","rice"];
  }

  wrap.innerHTML = "";
  items.forEach(ing => {
    const el = document.createElement("div");
    el.className = "shopping-item";
    const name = document.createElement("div");
    name.innerHTML = `<strong>${ing}</strong>`;
    const actions = document.createElement("div");
    // Zepto search + Blinkit search (open in new tab). These search URLs might vary by region.
    const zp = document.createElement("a");
    zp.href = `https://www.zepto.com/search?q=${encodeURIComponent(ing)}`;
    zp.target = "_blank";
    zp.className = "btn outline";
    zp.textContent = "Order on Zepto";
    const bk = document.createElement("a");
    bk.href = `https://blinkit.com/search?query=${encodeURIComponent(ing)}`;
    bk.target = "_blank";
    bk.className = "btn outline";
    bk.textContent = "Order on Blinkit";
    actions.appendChild(zp);
    actions.appendChild(bk);
    el.appendChild(name);
    el.appendChild(actions);
    wrap.appendChild(el);
  });
}
