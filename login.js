import { auth } from "./firebase-config.js";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup
} from "https://www.gstatic.com/firebasejs/12.9.0/firebase-auth.js";

const loginBtn = document.getElementById("google-login-btn");
const message = document.getElementById("login-message");

onAuthStateChanged(auth, function (user) {
  if (user) {
    window.location.href = "index.html";
  }
});

loginBtn.addEventListener("click", async function () {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });

  const originalLabel = loginBtn.textContent;
  loginBtn.disabled = true;
  loginBtn.textContent = "Signing in...";
  showMessage("");

  try {
    await signInWithPopup(auth, provider);
    window.location.href = "index.html";
  } catch (error) {
    showMessage(getGoogleAuthErrorMessage(error));
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = originalLabel;
  }
});

function showMessage(text) {
  message.textContent = text;
}

function getGoogleAuthErrorMessage(error) {
  const code = error && error.code ? error.code : "auth/unknown";

  if (code === "auth/popup-closed-by-user") {
    return "Sign-in popup was closed before completing login.";
  }

  if (code === "auth/unauthorized-domain") {
    return "Add localhost and 127.0.0.1 under Firebase Authentication authorized domains.";
  }

  if (code === "auth/operation-not-allowed") {
    return "Enable Google sign-in provider in Firebase Authentication.";
  }

  if (code === "auth/network-request-failed") {
    return "Network issue while signing in. Check internet connection and retry.";
  }

  return `Google sign-in failed (${code}). Check browser console for details.`;
}
