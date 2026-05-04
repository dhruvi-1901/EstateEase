function adminLogin(){

const email = document.getElementById("adminEmail").value;
const password = document.getElementById("adminPassword").value;

const adminEmail = "admin@estateease.com";
const adminPassword = "admin123";

if(email === adminEmail && password === adminPassword){

localStorage.setItem("adminLoggedIn", "true");

window.location.href = "admin-dashboard.html";

}else{

document.getElementById("errorMsg").innerText =
"Invalid Admin Credentials";

}

}