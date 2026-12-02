// Accounts and adoption requests, using Firebase.
// In preview mode (no Firebase settings) nothing leaves the browser.

const FIREBASE_URL = "https://www.gstatic.com/firebasejs/12.6.0";
const isLive = SITE_CONFIG.firebase.apiKey !== "";

let firebase = null;   // filled in by startAccounts()

// Calls onChange(user) whenever someone logs in or out.
let notify = () => {};

async function startAccounts(onChange) {
  notify = onChange;
  if (!isLive) return;

  const [app, auth, store] = await Promise.all([
    import(`${FIREBASE_URL}/firebase-app.js`),
    import(`${FIREBASE_URL}/firebase-auth.js`),
    import(`${FIREBASE_URL}/firebase-firestore.js`),
  ]);
  const project = app.initializeApp(SITE_CONFIG.firebase);

  firebase = {
    ...auth,
    ...store,
    auth: auth.getAuth(project),
    database: store.getFirestore(project),
  };

  firebase.onAuthStateChanged(firebase.auth, (user) => {
    notify(user && { name: user.displayName || user.email.split("@")[0] });
  });
}

function requireConnection() {
  if (!firebase) throw { code: "not-connected" };
}

async function signUp(name, email, password) {
  if (!isLive) return notify({ name });
  requireConnection();

  const { user } = await firebase.createUserWithEmailAndPassword(firebase.auth, email, password);
  await firebase.updateProfile(user, { displayName: name });
  await firebase.sendEmailVerification(user);
  notify({ name });
}

async function logIn(email, password) {
  if (!isLive) return notify({ name: email.split("@")[0] });
  requireConnection();
  await firebase.signInWithEmailAndPassword(firebase.auth, email, password);
}

async function logOut() {
  if (!isLive) return notify(null);
  requireConnection();
  await firebase.signOut(firebase.auth);
}

async function resetPassword(email) {
  requireConnection();
  await firebase.sendPasswordResetEmail(firebase.auth, email);
}

async function sendAdoptionRequest(petName, phone, message) {
  if (!isLive) return;
  requireConnection();

  const user = firebase.auth.currentUser;
  await user.reload();

  if (!user.emailVerified) {
    await firebase.sendEmailVerification(user).catch(() => {});
    throw { code: "email-not-verified" };
  }
  await user.getIdToken(true);   // picks up the verified status

  // One request per person per pet: the database rules refuse a second one.
  const record = firebase.doc(firebase.database, "adoptionRequests", `${user.uid}_${petName}`);
  await firebase.setDoc(record, {
    userId: user.uid,
    email: user.email,
    name: user.displayName || "",
    pet: petName,
    phone,
    message,
    createdAt: firebase.serverTimestamp(),
  });
}

// Turns an error code into a sentence a visitor can act on.
function explainError(error) {
  const messages = {
    "auth/email-already-in-use": "That email already has an account. Try logging in.",
    "auth/invalid-credential": "The email or password is wrong.",
    "auth/invalid-email": "That email address doesn't look right.",
    "auth/weak-password": "Choose a longer password.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
    "email-not-verified": "Please confirm your email first. Open the link we emailed you, then send the request again.",
    "permission-denied": "We couldn't save this. You may have already asked about this pet.",
    "not-connected": "We couldn't connect. Check your internet connection and reload the page.",
  };
  return messages[error.code] || "Something went wrong. Please try again.";
}
