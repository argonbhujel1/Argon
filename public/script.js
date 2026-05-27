const dot = document.querySelector(".cursor-dot");
const ring = document.querySelector(".cursor-ring");

window.addEventListener("mousemove", (e) => {
  const x = e.clientX;
  const y = e.clientY;

  dot.style.left = x + "px";
  dot.style.top = y + "px";

  ring.style.left = x + "px";
  ring.style.top = y + "px";
});

// LIVE FAKE VISITOR COUNTER (UPGRADABLE LATER TO REAL)
let count = Math.floor(Math.random() * 20) + 5;

const el = document.getElementById("visitors");

function updateVisitors(){
  let change = Math.floor(Math.random() * 3) - 1;
  count += change;

  if(count < 1) count = 1;
  el.innerText = count;
}

setInterval(updateVisitors, 3000);

function openChat(){
  document.getElementById("chatBox").style.display = "flex";
}

function closeChat(){
  document.getElementById("chatBox").style.display = "none";
}

async function sendChat(){
  const name = document.getElementById("chatName").value;
  const email = document.getElementById("chatEmail").value;
  const message = document.getElementById("chatMsg").value;
  const status = document.getElementById("chatStatus");

  if(!name || !email || !message){
    status.innerText = "Please fill all fields";
    return;
  }

  try{
    const res = await fetch("/api/messages", {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ name, email, message })
    });

    const data = await res.json();

    if(data.success){
      status.innerText = "Message sent successfully!";
      document.getElementById("chatMsg").value = "";
    } else {
      status.innerText = "Failed to send";
    }

  } catch(err){
    status.innerText = "Server error";
  }
}

function toggleMenu(){
  document.querySelector(".nav-links").classList.toggle("active");
}
const themeToggle = document.getElementById("themeToggle");

// AUTO THEME (TIME BASED)
function setAutoTheme(){
  const hour = new Date().getHours();

  if(hour >= 18 || hour < 6){
    document.body.classList.add("light"); // night = light theme (better visibility)
    themeToggle.innerText = "☀️";
  } else {
    document.body.classList.remove("light");
    themeToggle.innerText = "🌙";
  }
}

// MANUAL TOGGLE
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");

  if(document.body.classList.contains("light")){
    themeToggle.innerText = "☀️";
    localStorage.setItem("theme", "light");
  } else {
    themeToggle.innerText = "🌙";
    localStorage.setItem("theme", "dark");
  }
});

// LOAD SAVED THEME
function loadTheme(){
  const saved = localStorage.getItem("theme");

  if(saved === "light"){
    document.body.classList.add("light");
    themeToggle.innerText = "☀️";
  } else if(saved === "dark"){
    document.body.classList.remove("light");
    themeToggle.innerText = "🌙";
  } else {
    setAutoTheme();
  }
}

loadTheme();
























