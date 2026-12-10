// Thin wrappers around localStorage so the rest of the app
// doesn't care where data lives. Easy to swap for a backend later.

function getUsers() {
  return JSON.parse(localStorage.getItem("jp_users") || "[]");
}
function saveUsers(users) {
  localStorage.setItem("jp_users", JSON.stringify(users));
}

function getSession() {
  return localStorage.getItem("jp_session");
}
function setSession(email) {
  localStorage.setItem("jp_session", email);
}
function clearSession() {
  localStorage.removeItem("jp_session");
}

function getStored(key) {
  return JSON.parse(localStorage.getItem("jp_" + key) || "[]");
}
function saveStored(key, a) {
  localStorage.setItem("jp_" + key, JSON.stringify(a));
}
