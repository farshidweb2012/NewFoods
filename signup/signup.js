const form = document.getElementById("form");
let users = [];
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  console.log(formData);
  const data = Object.fromEntries(formData.entries());
 
  let StoredUsers = JSON.parse(localStorage.getItem("users")) || [];
  const existingUser = StoredUsers.find(
    (user) => user.username === data.username,
  );
  if (existingUser) {
    showNotification("این کاربر قبلا ثبت نام کرده است", (type = "error"));
    return;
  }

  users.push({ username: data.username, password: data.password });

  localStorage.setItem("users", JSON.stringify(users));
  showNotification("ثبت نام کاربر موفقیت امیز بود", (type = "success"));
});

function showNotification(message, type = "success") {
  const notificationDivElemnt = document.getElementById("notification");
  notificationDivElemnt.innerHTML = message;
  notificationDivElemnt.className = type === "error" ? "show error" : "show";
  setTimeout(() => {
    notificationDivElemnt.style.display = "none";
  }, 4000);
  notificationDivElemnt.style.display = "block";
}
