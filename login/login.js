const form = document.querySelector("form");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = form.username.value;
  const password = form.password.value;
 
  let users = JSON.parse(localStorage.getItem("users")) || [];
  if (users.length === 0) {
    alert("No users found. Please register first.");
    return;
  }
  const validUser = users.find(
    (u) => u.username === username && u.password === password,
  );
  if (validUser) {
    const userToken = {
      username: username,
      expireTime: Date.now() + 86000000,
    };
    const token = btoa(JSON.stringify(userToken));
    localStorage.setItem("token", token);
    localStorage.setItem("loggedInUser", JSON.stringify(validUser));
    showNotification("ورود موفقیت آمیز بود", (type = "success"));
    window.location.href = "http://127.0.0.1:5500/index.html";
  }
  else {
    showNotification("نام کاربری یا رمز عبور اشتباه است", (type = "error"));
  }
}

 
);




function showNotification(message, type = "success") {
  const notificationDivElemnt = document.getElementById("notification");
  notificationDivElemnt.innerHTML = message;
  notificationDivElemnt.className = type === "error" ? "show error" : "show";
  setTimeout(() => {
    notificationDivElemnt.style.display = "none";
  }, 4000);
  notificationDivElemnt.style.display = "block";
}
