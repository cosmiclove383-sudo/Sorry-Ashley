/*
  PERSONALIZE THESE VALUES.
  Everything below is safe to edit.
*/
const HER_NAME = "Dyutismita";

// Replace these with the actual things you're apologizing for.
// Keep them honest and specific.
const APOLOGY_POINTS = [
  "I should have listened instead of getting defensive. Your feelings deserved to be heard.",
  "I should have taken your feelings seriously. You never have to hide how you feel from me.",
  "I'm sorry for the ways I hurt you. You didn't deserve to feel hurt by someone who loves you.",
  "You don't have to forgive me immediately. I won't rush you, pressure you, or make you feel guilty for needing time.",
  "I want to prove I'm sorry through my actions. I'm not promising perfection—I'm promising that I'll keep trying to do better."
];

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const characterImage = new Image();
characterImage.src = "character.png";
const dialogue = document.getElementById("dialogue");
const speaker = document.getElementById("speaker");
const dialogueText = document.getElementById("dialogueText");
const nextBtn = document.getElementById("nextBtn");
const heartsEl = document.getElementById("hearts");
const roomName = document.getElementById("roomName");

document.getElementById("herNameDisplay").textContent = HER_NAME;

const keys = {};
let started = false;
let room = 0;
let hearts = 0;
let collected = new Set();
let dialogueQueue = [];
let player = { x: 90, y: 420, size: 24, speed: 4 };
let particles = [];
let transitioning = false;

const rooms = [
  {
    name: "The Things I Should Have Done",
    color: "#8b6170",
    intro: [
      ["Me", "Hey, Dyutismita. Before anything else, I want you to know that I know I messed up."],
      ["Me", "I made you this little game because I wanted to put some real effort into saying what I should have said properly."],
      ["Me", "And I want you to know something from the beginning: you don't have to pretend everything is okay just because I'm apologizing."],
      ["Me", "Walk around and find the five hearts. Each one has something I really want you to hear."]
    ],
    objects: [
      {x:190,y:180,type:"heart",id:0,text:APOLOGY_POINTS[0]},
      {x:470,y:140,type:"heart",id:1,text:APOLOGY_POINTS[1]},
      {x:760,y:210,type:"heart",id:2,text:APOLOGY_POINTS[2]},
      {x:330,y:350,type:"heart",id:3,text:APOLOGY_POINTS[3]},
      {x:700,y:390,type:"heart",id:4,text:APOLOGY_POINTS[4]}
    ]
  },
  {
    name: "The Things I Love About Us",
    color: "#745f82",
    intro: [
      ["Me", "Okay. You found them all."],
      ["Me", "But there's something I want to make especially clear."],
      ["Me", "Nothing about this game is meant to make you feel like you owe me forgiveness."],
      ["Me", "If you're hurt, angry, disappointed, or just need time, you're allowed to feel that way."],
      ["Me", "I love you, Dyutismita. And that means I care about how you feel, even when what you feel isn't easy for me to hear."],
      ["Me", "So... I made one last little room."]
    ],
    objects: [
      {x:260,y:220,type:"note",id:5,text:"I love the little things that make you, you."},
      {x:620,y:310,type:"note",id:6,text:"I love our stupid jokes, our conversations, and all the memories we've made."},
      {x:760,y:150,type:"door",id:7,text:"There is one final thing waiting behind this door."}
    ]
  }
];

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  canvas._scaleX = scaleX;
  canvas._scaleY = scaleY;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

document.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
  if (["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase())) e.preventDefault();
});
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

canvas.addEventListener("click", e => {
  if (!started || dialogueQueue.length) return;
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX-r.left) * canvas.width/r.width;
  const y = (e.clientY-r.top) * canvas.height/r.height;
  interactAt(x,y);
});

function begin() {
  started = true;
  document.getElementById("startScreen").classList.add("hidden");
  showDialogue(rooms[0].intro);
}

document.getElementById("startBtn").onclick = begin;
nextBtn.onclick = advanceDialogue;

function showDialogue(lines) {
  dialogueQueue = [...lines];
  dialogue.classList.remove("hidden");
  advanceDialogue();
}

function advanceDialogue() {
  if (!dialogueQueue.length) {
    dialogue.classList.add("hidden");
    return;
  }
  const [who, text] = dialogueQueue.shift();
  speaker.textContent = who;
  dialogueText.textContent = text;
}

function interactAt(x,y) {
  const objs = rooms[room].objects;
  for (const o of objs) {
    const d = Math.hypot(player.x-o.x, player.y-o.y);
    if (d < 75 && !collected.has(o.id)) {
      collected.add(o.id);
      if (o.type === "heart") {
        hearts++;
        heartsEl.textContent = hearts;
        burst(o.x,o.y);
        showDialogue([["Me", o.text]]);
        if (hearts === 5) {
          setTimeout(() => showDialogue([["Me", "You found every heart. Take a breath. There's nothing you need to click right now—just keep walking."]]), 200);
        }
      } else if (o.type === "note") {
        showDialogue([["Me", o.text]]);
      } else if (o.type === "door") {
        room = 1;
        player.x = 100;
        player.y = 420;
        collected.add(7);
        roomName.textContent = rooms[room].name;
        showDialogue(rooms[room].intro);
      }
      return;
    }
  }
}

function update() {
  if (!started || dialogueQueue.length) return;
  let dx=0,dy=0;
  if (keys["arrowleft"] || keys["a"]) dx--;
  if (keys["arrowright"] || keys["d"]) dx++;
  if (keys["arrowup"] || keys["w"]) dy--;
  if (keys["arrowdown"] || keys["s"]) dy++;

  if (dx || dy) {
    const len = Math.hypot(dx,dy);
    player.x += dx/len * player.speed;
    player.y += dy/len * player.speed;
  }

  player.x = Math.max(30, Math.min(canvas.width-30, player.x));
  player.y = Math.max(70, Math.min(canvas.height-35, player.y));

  for (const p of particles) {
    p.y -= p.v;
    p.life--;
  }
  particles = particles.filter(p=>p.life>0);

  // Automatically trigger the final door when all hearts are collected and nearby.
  if (room===0 && hearts===5) {
    const d = Math.hypot(player.x-900, player.y-440);
    if (d<70 && !transitioning) {
      transitioning=true;
      room=1;
      player.x=100; player.y=420;
      roomName.textContent=rooms[1].name;
      showDialogue(rooms[1].intro);
      setTimeout(()=>transitioning=false,500);
    }
  }

  if (room===1) {
    const door = rooms[1].objects.find(o=>o.type==="door");
    if (Math.hypot(player.x-door.x,player.y-door.y)<70 && !transitioning) {
      transitioning=true;
      setTimeout(()=>{
        document.getElementById("endingScreen").classList.remove("hidden");
        transitioning=false;
      },250);
    }
  }
}

function burst(x,y) {
  for(let i=0;i<14;i++) {
    particles.push({x,y,v:.5+Math.random()*1.7,life:30+Math.random()*20, char:"♥"});
  }
}

function draw() {
  const r = rooms[room];
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // background
  ctx.fillStyle=r.color;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // floor
  ctx.fillStyle="rgba(255,255,255,.06)";
  for(let x=0;x<canvas.width;x+=48)
    for(let y=60;y<canvas.height;y+=48)
      if(((x/48)+(y/48))%2===0) ctx.fillRect(x,y,48,48);

  // little stars / floating dots
  ctx.fillStyle="rgba(255,255,255,.14)";
  for(let i=0;i<35;i++){
    const x=(i*137)%canvas.width;
    const y=75+((i*79)%430);
    ctx.fillRect(x,y,3,3);
  }

  // objects
  for(const o of r.objects) {
    if(collected.has(o.id) && o.type!=="door") continue;
    drawObject(o);
  }

  // exit indicator in room 0
  if(room===0 && hearts===5){
    ctx.fillStyle="#fff";
    ctx.font="bold 15px Quicksand";
    ctx.fillText("→ keep going",830,405);
  }

  // player
const characterSize = 86;

if (characterImage.complete) {
  ctx.drawImage(
    characterImage,
    player.x - characterSize / 2,
    player.y - characterSize / 2,
    characterSize,
    characterSize
  );
}

  // particles
  ctx.font="16px serif";
  for(const p of particles){
    ctx.globalAlpha=Math.max(0,p.life/50);
    ctx.fillStyle="#ffb1cb";
    ctx.fillText(p.char,p.x,p.y);
  }
  ctx.globalAlpha=1;

  // controls hint
  if(started && !dialogueQueue.length){
    ctx.fillStyle="rgba(0,0,0,.25)";
    ctx.fillRect(15,490,250,30);
    ctx.fillStyle="#fff";
    ctx.font="13px Quicksand";
    ctx.fillText("WASD / Arrow Keys • Click to Pickup",28,510);
  }
}

function drawObject(o) {
  if(o.type==="heart"){
    ctx.font="32px serif";
    ctx.fillStyle="#ff9cbd";
    ctx.textAlign="center";
    ctx.fillText("♥",o.x,o.y+11);
    ctx.textAlign="left";
  } else if(o.type==="note"){
    ctx.fillStyle="#fff4cf";
    ctx.fillRect(o.x-25,o.y-32,50,64);
    ctx.fillStyle="#d59eaa";
    for(let i=0;i<4;i++) ctx.fillRect(o.x-17,o.y-18+i*10,34,2);
  } else {
    ctx.fillStyle="#e7b1c3";
    ctx.fillRect(o.x-35,o.y-65,70,100);
    ctx.fillStyle="#fff0f5";
    ctx.fillRect(o.x-25,o.y-55,50,90);
    ctx.fillStyle="#8d536b";
    ctx.font="bold 12px Quicksand";
    ctx.textAlign="center";
    ctx.fillText("LOVE",o.x,o.y-5);
    ctx.fillText("→",o.x,o.y+18);
    ctx.textAlign="left";
  }
}

function loop(){
  update();
  draw();
  requestAnimationFrame(loop);
}
loop();

document.getElementById("yesBtn").onclick = () => {
  const response = document.getElementById("response");
  response.classList.remove("hidden");
  response.innerHTML = "🥹 <strong>Thank you, Dyutismita.</strong><br><br>I'll never treat your forgiveness like a free pass. I want to keep earning your trust, keep listening to you, and keep showing you how much you mean to me. I love you—not just when everything is perfect, but through the difficult moments too.";
  document.querySelector(".choice").style.display="none";
};

document.getElementById("timeBtn").onclick = () => {
  const response = document.getElementById("response");
  response.classList.remove("hidden");
  response.innerHTML = "That's okay, Dyutismita. ❤️<br><br>You don't owe me an immediate answer, forgiveness, or anything else. Take whatever time you need. I won't chase you for an answer or make you feel bad for needing space. I'll still be here, and I'll still care about you. I made this because I wanted to say I'm sorry—not because I wanted to pressure you into saying it back.";
  document.querySelector(".choice").style.display="none";
};
