const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let WIDTH = canvas.width;
let HEIGHT = canvas.height;

let running = false;
let score = 0;
let enemies = [];
let lastSpawn = 0;
let difficulty = 2;

let animationId = null;

const menu = document.getElementById("menu");
const gameScreen = document.getElementById("game");
const startBtn = document.getElementById("startGameBtn");
const restartBtn = document.getElementById("restartBtn");
const scoreEl = document.getElementById("score");

const playerFile = document.getElementById("playerFile");
const enemyFiles = document.getElementById("enemyFiles");
const difficultySlider = document.getElementById("difficulty");

const player = {
  x: WIDTH/2,
  y: HEIGHT - 100,
  w: 55,
  h: 55,
  image: null
};

let enemyImages = [];

function loadFile(file){
  return new Promise((resolve)=>{
    const img = new Image();
    img.onload = ()=> resolve(img);
    img.src = URL.createObjectURL(file);
  });
}

// START GAME
startBtn.addEventListener("click", async()=>{
  difficulty = Number(difficultySlider.value);

  // PLAYER
  if(playerFile.files[0]){
    player.image = await loadFile(playerFile.files[0]);
  }

  // ENEMY
  enemyImages = [];
  for(let f of enemyFiles.files){
    enemyImages.push(await loadFile(f));
  }

  // Pindah ke layar game
  menu.classList.add("hidden");
  gameScreen.classList.remove("hidden");

  startGame();
});

// ENEMY SPAWN
function spawnEnemy(){
  const w = 40 + Math.random()*40;
  const x = Math.random() * (WIDTH - w);
  const speed = 2 + Math.random()*difficulty;

  const img = enemyImages.length
    ? enemyImages[Math.floor(Math.random()*enemyImages.length)]
    : null;

  enemies.push({ x, y:-w, w, h:w, speed, img });
}

// COLLISION
function hit(a,b){
  return !(
    a.x + a.w < b.x ||
    a.x > b.x + b.w ||
    a.y + a.h < b.y ||
    a.y > b.y + b.h
  );
}

// PLAYER FOLLOW TOUCH
let pointer={active:false,x:player.x,y:player.y};

canvas.addEventListener("touchstart",e=>{
  pointer.active = true;
  let r=canvas.getBoundingClientRect();
  let t=e.touches[0];
  pointer.x = (t.clientX - r.left)*(WIDTH/r.width);
  pointer.y = (t.clientY - r.top)*(HEIGHT/r.height);
});

canvas.addEventListener("touchmove",e=>{
  let r=canvas.getBoundingClientRect();
  let t=e.touches[0];
  pointer.x = (t.clientX - r.left)*(WIDTH/r.width);
  pointer.y = (t.clientY - r.top)*(HEIGHT/r.height);
});

canvas.addEventListener("touchend",()=> pointer.active=false);

// LOOP
function loop(ts){
  if(!running) return;

  ctx.clearRect(0,0,WIDTH,HEIGHT);

  // MOVE PLAYER
  player.x += (pointer.x - player.x) * 0.2;
  player.y += (pointer.y - player.y) * 0.2;

  // DRAW PLAYER
  if(player.image){
    ctx.drawImage(player.image, player.x-player.w/2, player.y-player.h/2, player.w, player.h);
  } else {
    ctx.fillStyle="#38bdf8";
    ctx.beginPath();
    ctx.arc(player.x,player.y,25,0,Math.PI*2);
    ctx.fill();
  }

  // SPAWN
  if(ts - lastSpawn > 900 - difficulty*120){
    spawnEnemy();
    lastSpawn = ts;
  }

  // ENEMY UPDATE
  for(let e of enemies){
    e.y += e.speed;

    if(e.img)
      ctx.drawImage(e.img, e.x, e.y, e.w, e.h);
    else{
      ctx.fillStyle="#ff6a6a";
      ctx.fillRect(e.x,e.y,e.w,e.h);
    }

    if(hit(player,e)){
      end();
      return;
    }
  }

  enemies = enemies.filter(e=>e.y < HEIGHT+50);

  score++;
  scoreEl.textContent = "Score: " + score;

  animationId = requestAnimationFrame(loop);
}

// START
function startGame(){
  running = true;
  score = 0;
  enemies = [];
  pointer.x = player.x = WIDTH/2;
  pointer.y = player.y = HEIGHT - 100;
  lastSpawn = 0;
  animationId = requestAnimationFrame(loop);
}

// GAME OVER
function end(){
  running = false;
  cancelAnimationFrame(animationId);
  alert("Game Over! Skor kamu: "+score);
}

restartBtn.addEventListener("click",()=>{
  startGame();
});
