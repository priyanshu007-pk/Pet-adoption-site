// Ninetails Home
// Pets, filters and popups. Settings are in config.js, accounts in accounts.js.


// ---------- Pet list ----------
// To add a pet, copy one block, change the details and put its photo in /photos.

const pets = [
  {
    name: "Bruno",
    type: "Dog",
    breed: "German Shepherd",
    age: "3 years",
    sex: "Male",
    size: "Large",
    photo: "photos/bruno.jpg",
    about: "Playful and loyal. Loves long walks and learns quickly.",
    goodWith: "Active families",
    health: "Vaccinated, neutered",
  },
  {
    name: "Misty",
    type: "Cat",
    breed: "Domestic shorthair",
    age: "3 months",
    sex: "Female",
    size: "Small",
    photo: "photos/misty.jpg",
    about: "Quiet and curious. Likes gentle company and a cosy spot.",
    goodWith: "Flats, calm homes",
    health: "First vaccines done",
  },
  {
    name: "Sheru",
    type: "Dog",
    breed: "Labrador mix",
    age: "4 years",
    sex: "Male",
    size: "Large",
    photo: "photos/sheru.jpg",
    about: "Cheerful, friendly and house trained. Loves a run on the grass.",
    goodWith: "Families, first-time owners",
    health: "Vaccinated, neutered",
  },
  {
    name: "Luna",
    type: "Cat",
    breed: "Ginger and white shorthair",
    age: "2 years",
    sex: "Female",
    size: "Small",
    photo: "photos/luna.jpg",
    about: "Independent but affectionate in the evenings.",
    goodWith: "Working owners",
    health: "Vaccinated, spayed",
  },
  {
    name: "Pepper",
    type: "Dog",
    breed: "Indie puppy",
    age: "4 months",
    sex: "Female",
    size: "Small",
    photo: "photos/pepper.jpg",
    about: "Alert and eager to explore. Still learning, so needs time and patience.",
    goodWith: "Active homes",
    health: "First vaccines done",
  },
  {
    name: "Tiger",
    type: "Cat",
    breed: "Tabby",
    age: "4 months",
    sex: "Male",
    size: "Small",
    photo: "photos/tiger.jpg",
    about: "Relaxed and sweet. Enjoys a nap after play.",
    goodWith: "Flats, first-time owners",
    health: "First vaccines done",
  },
  {
    name: "Simba",
    type: "Dog",
    breed: "Indie puppy",
    age: "3 months",
    sex: "Male",
    size: "Small",
    photo: "photos/simba.jpg",
    about: "Gentle and attentive. Ready to start basic training.",
    goodWith: "Families",
    health: "First vaccines done",
  },
  {
    name: "Coco",
    type: "Rabbit",
    breed: "Dutch mix",
    age: "8 months",
    sex: "Female",
    size: "Small",
    photo: "photos/coco.jpg",
    about: "Gentle and a little shy. Warms up fast when offered greens.",
    goodWith: "Indoor homes, older children",
    health: "Health checked",
  },
];


// ---------- Page elements ----------

const find = (id) => document.getElementById(id);

const petGrid = find("pet-grid");
const filters = find("filters");
const petDialog = find("pet-dialog");
const petDetails = find("pet-details");
const authDialog = find("auth-dialog");
const authForm = find("auth-form");


// ---------- Pet cards ----------

function petImage(pet) {
  return `<img class="pet-photo" src="${pet.photo}" alt="${pet.name}, ${pet.breed.toLowerCase()}">`;
}

function petCard(pet) {
  // The card shows only the first health note, such as "Vaccinated".
  const mainHealthNote = pet.health.split(",")[0];

  return `
    <article class="pet-card">
      ${petImage(pet)}
      <div class="pet-info">
        <h3>${pet.name}</h3>
        <p class="muted">${pet.breed}, ${pet.age}</p>
        <div class="tags">
          <span>${pet.sex}</span>
          <span>${pet.size}</span>
          <span>${mainHealthNote}</span>
        </div>
        <button data-pet="${pet.name}">About ${pet.name}</button>
      </div>
    </article>
  `;
}

function showPets(type) {
  const matches = pets.filter((pet) => type === "All" || pet.type === type);
  petGrid.innerHTML = matches.map(petCard).join("");
}

filters.addEventListener("click", (event) => {
  const clicked = event.target.closest("button");
  if (!clicked) return;

  filters.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", button === clicked);
  });
  showPets(clicked.dataset.filter);
});


// ---------- Pet details popup ----------

function openPetDetails(petName) {
  const pet = pets.find((item) => item.name === petName);

  petDetails.innerHTML = `
    ${petImage(pet)}
    <h3 id="pet-name">${pet.name}</h3>
    <p>${pet.about}</p>
    <dl>
      <dt>Breed</dt>     <dd>${pet.breed}</dd>
      <dt>Age</dt>       <dd>${pet.age}</dd>
      <dt>Sex</dt>       <dd>${pet.sex}</dd>
      <dt>Size</dt>      <dd>${pet.size}</dd>
      <dt>Health</dt>    <dd>${pet.health}</dd>
      <dt>Good with</dt> <dd>${pet.goodWith}</dd>
    </dl>
    <form class="adopt-form" data-pet-name="${pet.name}">
      ${currentUser ? `
        <label>Your phone number
          <input name="phone" type="tel" required maxlength="20" autocomplete="tel">
        </label>
        <label>Tell us about your home
          <textarea name="message" rows="3" maxlength="1000"></textarea>
        </label>` : ""}
      <p id="adopt-message" role="status"></p>
      <button class="solid">${currentUser ? "Send adoption request" : "Log in to adopt " + pet.name}</button>
    </form>
    <button data-close>Close</button>
  `;
  if (!petDialog.open) petDialog.showModal();
}

petDetails.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const petName = form.dataset.petName;

  if (!currentUser) {
    petWaitingFor = petName;
    petDialog.close();
    openAuth("login");
    return;
  }

  const button = form.querySelector("button");
  const status = find("adopt-message");
  button.disabled = true;
  status.textContent = "Sending...";

  try {
    await sendAdoptionRequest(petName, form.phone.value.trim(), form.message.value.trim());
    status.textContent = isLive
      ? "Request sent. We'll contact you."
      : "This is a preview, so no request was sent.";
  } catch (error) {
    status.textContent = explainError(error);
    button.disabled = false;
  }
});


// ---------- Log in and sign up ----------

let authMode = "login";     // "login" or "signup"
let currentUser = null;     // the logged-in visitor, or null
let petWaitingFor = null;   // pet the visitor wanted before logging in

function openAuth(mode) {
  authMode = mode;
  const isSignup = mode === "signup";
  const password = find("password-input");

  find("auth-title").textContent = isSignup ? "Create your account" : "Log in";
  find("auth-submit").textContent = isSignup ? "Sign up" : "Log in";
  find("auth-switch").textContent = isSignup
    ? "Already have an account? Log in"
    : "New here? Create an account";
  find("name-field").hidden = !isSignup;
  find("name-input").required = isSignup;
  find("forgot-button").hidden = isSignup || !isLive;
  find("auth-message").textContent = "";

  password.autocomplete = isSignup ? "new-password" : "current-password";
  if (isSignup) password.minLength = 8;
  else password.removeAttribute("minlength");

  if (!authDialog.open) authDialog.showModal();
}

function updateMenu() {
  const loggedIn = currentUser !== null;

  find("greeting").textContent = loggedIn ? `Hi, ${currentUser.name}` : "";
  find("greeting").hidden = !loggedIn;
  find("logout-button").hidden = !loggedIn;
  find("login-button").hidden = loggedIn;
  find("signup-button").hidden = loggedIn;
}

// Called by accounts.js when someone logs in or out.
function userChanged(user) {
  currentUser = user;
  updateMenu();
}

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = find("email-input").value.trim();
  const password = find("password-input").value;
  const name = find("name-input").value.trim() || email.split("@")[0];
  const submit = find("auth-submit");
  const isSignup = authMode === "signup";
  submit.disabled = true;

  try {
    if (isSignup) await signUp(name, email, password);
    else await logIn(email, password);

    // Firebase reports a log in a moment later, so set the name now.
    if (!currentUser) userChanged({ name: email.split("@")[0] });

    authForm.reset();
    authDialog.close();

    if (petWaitingFor) {
      openPetDetails(petWaitingFor);
      petWaitingFor = null;
      if (isSignup && isLive) {
        find("adopt-message").textContent = "We emailed you a link. Open it before sending your request.";
      }
    } else if (isSignup && isLive) {
      find("notice").textContent = "Account created. Open the link we emailed you to confirm your address.";
      find("notice").hidden = false;
    }
  } catch (error) {
    find("auth-message").textContent = explainError(error);
  } finally {
    submit.disabled = false;
  }
});

find("forgot-button").addEventListener("click", async () => {
  const emailInput = find("email-input");
  const status = find("auth-message");

  if (!emailInput.value || !emailInput.checkValidity()) {
    status.textContent = "Type your email above first.";
    return;
  }
  try {
    await resetPassword(emailInput.value.trim());
    status.textContent = "If that email has an account, a reset link is on its way.";
  } catch (error) {
    status.textContent = explainError(error);
  }
});

// Pressing Escape cancels the pending adoption.
authDialog.addEventListener("cancel", () => {
  petWaitingFor = null;
});

find("login-button").addEventListener("click", () => openAuth("login"));
find("signup-button").addEventListener("click", () => openAuth("signup"));

find("auth-switch").addEventListener("click", () => {
  openAuth(authMode === "login" ? "signup" : "login");
});

find("logout-button").addEventListener("click", () => logOut());


// ---------- Donate ----------

find("donate-button").addEventListener("click", () => {
  if (SITE_CONFIG.donateLink) {
    window.open(SITE_CONFIG.donateLink, "_blank", "noopener");
    return;
  }
  const message = find("donate-message");
  message.hidden = !message.hidden;
});


// ---------- Buttons created by this script ----------

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.pet) {
    openPetDetails(button.dataset.pet);
  }

  if (button.hasAttribute("data-close")) {
    button.closest("dialog").close();
    petWaitingFor = null;
  }
});


// ---------- Settings from config.js ----------

find("year").textContent = new Date().getFullYear();

document.querySelectorAll("[data-contact]").forEach((item) => {
  const value = SITE_CONFIG.contact[item.dataset.contact];
  if (value) item.textContent = value;
  else if (item.closest(".footer-contact")) item.hidden = true;
});

// If no contact details are filled in yet, show a short note in the footer.
find("footer-contact-empty").hidden =
  Object.values(SITE_CONFIG.contact).some((value) => value);

if (!SITE_CONFIG.samplePets) {
  document.querySelectorAll("[data-sample]").forEach((item) => (item.hidden = true));
}
if (isLive) {
  document.querySelectorAll("[data-preview]").forEach((item) => (item.hidden = true));
}


// ---------- Start ----------

showPets("All");
startAccounts(userChanged).catch(() => {
  console.error("Could not load Firebase.");
});
