import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  serverTimestamp,
  doc,
  setDoc,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAi1G_UtjIlUMrQj7Fwl7nqAVwdPBry708",
  authDomain: "savings-12e3e.firebaseapp.com",
  projectId: "savings-12e3e",
  storageBucket: "savings-12e3e.firebasestorage.app",
  messagingSenderId: "812066029101",
  appId: "1:812066029101:web:c0cddcd8b0b3f58d5d42a4",
  measurementId: "G-LLT30S2MST",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const authForm = document.getElementById("authForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const statusBox = document.getElementById("statusBox");
const submitBtn = document.getElementById("submitBtn");
const signInTab = document.getElementById("signInTab");
const signUpTab = document.getElementById("signUpTab");
const togglePasswordBtn = document.getElementById("togglePassword");
const themeToggleBtn = document.getElementById("themeToggle");

let mode = "signin";

const showMessage = (message, type = "") => {
  statusBox.textContent = message;
  statusBox.className = "status-box";
  if (type) {
    statusBox.classList.add(type);
  }
};

const setLoading = (loading) => {
  submitBtn.disabled = loading;
  submitBtn.textContent = loading
    ? mode === "signin"
      ? "Signing in..."
      : "Creating account..."
    : mode === "signin"
    ? "Sign In"
    : "Create Account";
};

const updateModeUi = () => {
  const isSignIn = mode === "signin";
  signInTab.classList.toggle("active", isSignIn);
  signUpTab.classList.toggle("active", !isSignIn);
  signInTab.setAttribute("aria-selected", String(isSignIn));
  signUpTab.setAttribute("aria-selected", String(!isSignIn));
  submitBtn.textContent = isSignIn ? "Sign In" : "Create Account";
  passwordInput.setAttribute("autocomplete", isSignIn ? "current-password" : "new-password");
  showMessage("");
};

const persistUserToFirestore = async (user, isNewUser) => {
  const userRef = doc(db, "users", user.uid);
  await setDoc(
    userRef,
    {
      uid: user.uid,
      email: user.email,
      updatedAt: serverTimestamp(),
      ...(isNewUser ? { createdAt: serverTimestamp() } : {}),
    },
    { merge: true }
  );
};

signInTab.addEventListener("click", () => {
  mode = "signin";
  updateModeUi();
});

signUpTab.addEventListener("click", () => {
  mode = "signup";
  updateModeUi();
});

togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
  togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

themeToggleBtn.addEventListener("click", () => {
  const root = document.documentElement;
  const currentTheme = root.dataset.theme || "dark";
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  root.dataset.theme = nextTheme;
  localStorage.setItem("theme", nextTheme);
});

const initializeTheme = () => {
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = savedTheme || (prefersDark ? "dark" : "light");
};

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !password) {
    showMessage("Please enter both email and password.", "error");
    return;
  }

  setLoading(true);
  showMessage("");

  try {
    if (mode === "signin") {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      await persistUserToFirestore(credential.user, false);
      showMessage("Signed in successfully. Welcome back!", "success");
    } else {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await persistUserToFirestore(credential.user, true);
      showMessage("Account created successfully. You are now signed in.", "success");
    }
  } catch (error) {
    const message = error?.message || "Authentication failed. Please try again.";
    showMessage(message, "error");
  } finally {
    setLoading(false);
  }
});

onAuthStateChanged(auth, (user) => {
  if (!user) return;
  showMessage(`Authenticated as ${user.email}`, "success");
});

initializeTheme();
updateModeUi();
