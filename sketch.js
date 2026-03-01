let inputArea, actionBtn, resetBtn, canvas;
let rounds = [];
let currentPlayers = [];
let gameOver = false;
let activeSelector = null;

const JOBS = ["未選擇", "劍術士", "斧術士", "暗黑騎士", "絕槍戰士", "幻術士", "學者", "占星術師", "賢者", "格鬥家", "龍騎士", "雙劍士", "武士", "奪魂者", "毒蛇劍士", "弓術士", "機工士", "舞者", "咒術士", "巴術士", "赤魔道士", "繪靈法師", "青魔道士"];

function setup() {
  let mainContainer = select('#main-container');

  // 頂部標題與控制區
  let header = createDiv('<h2>流光旅人 PVP 隨機抽籤賽程系統</h2>');
  header.style('background', '#1a1a1a');
  header.style('color', '#f1c40f');
  header.style('padding', '10px');
  header.style('text-align', 'center');
  header.parent(mainContainer);

  let controls = createDiv('');
  controls.style('padding', '15px');
  controls.style('background', '#eee');
  controls.parent(mainContainer);

  inputArea = createElement('textarea');
  inputArea.attribute('placeholder', '輸入玩家名單，每行一個名字...');
  inputArea.style('width', '100%');
  inputArea.style('height', '60px');
  inputArea.style('margin-bottom', '10px');
  inputArea.parent(controls);

  let btnRow = createDiv('');
  btnRow.parent(controls);

  actionBtn = createButton('生成下一輪 (隨機重骰)');
  actionBtn.mousePressed(handleAction);
  styleButton(actionBtn, '#27ae60');
  actionBtn.parent(btnRow);

  resetBtn = createButton('重置所有賽程');
  resetBtn.mousePressed(resetAll);
  styleButton(resetBtn, '#c0392b');
  resetBtn.parent(btnRow);

  // 建立畫布容器
  let canvasDiv = createDiv('');
  canvasDiv.id('canvas-parent');
  canvasDiv.parent(mainContainer);

  canvas = createCanvas(2500, 800);
  canvas.parent('canvas-parent');
}

function styleButton(btn, bgColor) {
  btn.style('padding', '10px 20px');
  btn.style('margin-right', '10px');
  btn.style('background', bgColor);
  btn.style('color', 'white');
  btn.style('border', 'none');
  btn.style('border-radius', '4px');
  btn.style('cursor', 'pointer');
  btn.style('font-weight', 'bold');
}

function handleAction() {
  if (rounds.length === 0) {
    let names = inputArea.value().trim().split('\n').filter(n => n !== "");
    if (names.length < 2) return alert("人數不足！");
    currentPlayers = names.map(n => ({ name: n, job: "未選擇" }));
    inputArea.attribute('disabled', 'true');
    resizeCanvas(2500, max(800, currentPlayers.length * 110));
    generateNewRound();
  } else {
    let lastRound = rounds[rounds.length - 1];
    let finished = lastRound.every(m => m.winner !== null || m.bye === true);
    if (finished) {
      if (lastRound.length === 1) {
        gameOver = true;
        alert("賽事結束！");
      } else {
        collectNextRoundPlayers(lastRound);
        generateNewRound();
      }
    } else {
      alert("請先選出本輪所有勝者！");
    }
  }
}

function collectNextRoundPlayers(lastRound) {
  let nextPool = [];
  lastRound.forEach(m => {
    let winnerName = m.bye ? m.p1.name : m.winner;
    nextPool.push({ name: winnerName, job: "未選擇" });
  });
  currentPlayers = nextPool;
}

function generateNewRound() {
  shuffle(currentPlayers, true);
  let newMatches = [];
  for (let i = 0; i < currentPlayers.length; i += 2) {
    if (i + 1 < currentPlayers.length) {
      newMatches.push({ p1: currentPlayers[i], p2: currentPlayers[i + 1], winner: null, bye: false });
    } else {
      newMatches.push({ p1: currentPlayers[i], p2: null, winner: null, bye: true });
    }
  }
  rounds.push(newMatches);
}

function draw() {
  background(255);
  if (rounds.length === 0) return;

  let colW = 320;
  let boxW = 220;
  let boxH = 90;
  let startYOffset = 60;

  for (let r = 0; r < rounds.length; r++) {
    let x = 50 + r * colW;
    let matches = rounds[r];

    fill(100);
    noStroke();
    textSize(16);
    textAlign(LEFT, TOP);
    text("Round " + (r + 1), x, startYOffset - 35);

    for (let m = 0; m < matches.length; m++) {
      let y = startYOffset + m * 180;
      drawMatchBox(x, y, boxW, boxH, matches[m], r, m);
      if (r < rounds.length - 1) drawSeedingLine(x, y, r, m, colW, boxW, boxH, startYOffset);
    }
  }
  if (activeSelector) drawJobMenu();
}

function drawMatchBox(x, y, w, h, match, rIdx, mIdx) {
  stroke(210);
  fill(255);
  rect(x, y, w, h, 6);

  drawPlayer(x, y, w, h / 2, match.p1, match.winner === match.p1.name, rIdx, mIdx, 'p1');
  if (!match.bye) {
    line(x, y + h / 2, x + w, y + h / 2);
    drawPlayer(x, y + h / 2, w, h / 2, match.p2, match.winner === match.p2.name, rIdx, mIdx, 'p2');
  } else {
    fill(150); noStroke(); textSize(11); textAlign(CENTER, CENTER);
    text("輪空晉級", x + w / 2 + 30, y + h * 0.75);
  }
}

function drawPlayer(x, y, w, h, pObj, isWinner, rIdx, mIdx, type) {
  if (isWinner) {
    noStroke(); fill(255, 140, 0, 80);
    rect(x, y, w, h, 6);
    fill(255, 69, 0); rect(x + w - 25, y, 25, h, 0, 6, 6, 0);
    fill(255); textSize(12); textAlign(CENTER, CENTER); text("W", x + w - 12, y + h / 2);
  }
  fill(0); textAlign(LEFT, TOP); textSize(14);
  text(pObj.name, x + 10, y + 6);

  fill(52, 152, 219); noStroke();
  rect(x + 10, y + 24, 110, 16, 3);
  fill(255); textSize(10); textAlign(LEFT, CENTER);
  text("▼ " + pObj.job, x + 15, y + 32);
}

function drawSeedingLine(x, y, r, m, colW, boxW, boxH, startYOffset) {
  stroke(220); strokeWeight(2);
  let midX = x + boxW + (colW - boxW) / 2;
  line(x + boxW, y + boxH / 2, midX, y + boxH / 2);
  if (rounds[r + 1]) {
    let nextMatchIdx = Math.floor(m / 2);
    let targetY = startYOffset + nextMatchIdx * 180 + (m % 2 === 0 ? 22 : 68);
    line(midX, y + boxH / 2, midX, targetY);
    line(midX, targetY, x + colW - 10, targetY);
  }
}

function drawJobMenu() {
  let { x, y, rIdx, mIdx, type } = activeSelector;
  let menuW = 130;
  let menuH = JOBS.length * 18;
  if (y + menuH > height) y = height - menuH - 10;
  fill(255); stroke(100);
  rect(x, y, menuW, menuH, 4);
  JOBS.forEach((job, i) => {
    let itemY = y + i * 18;
    if (mouseX > x && mouseX < x + menuW && mouseY > itemY && mouseY < itemY + 18) fill(230, 240, 255);
    else fill(255);
    noStroke();
    rect(x + 1, itemY + 1, menuW - 2, 16);
    fill(0); textSize(11); textAlign(LEFT, CENTER);
    text(job, x + 10, itemY + 9);
  });
}

function mousePressed() {
  if (activeSelector) {
    let { x, y, rIdx, mIdx, type } = activeSelector;
    let menuW = 130;
    let menuH = JOBS.length * 18;
    if (y + menuH > height) y = height - menuH - 10;
    JOBS.forEach((job, i) => {
      let itemY = y + i * 18;
      if (mouseX > x && mouseX < x + menuW && mouseY > itemY && mouseY < itemY + 18) {
        rounds[rIdx][mIdx][type].job = job;
      }
    });
    activeSelector = null;
    return;
  }
  if (rounds.length === 0 || gameOver) return;
  let colW = 320; let r = rounds.length - 1; let startYOffset = 60;
  for (let m = 0; m < rounds[r].length; m++) {
    let x = 50 + r * colW;
    let y = startYOffset + m * 180;
    if (mouseX > x + 10 && mouseX < x + 120) {
      if (mouseY > y + 24 && mouseY < y + 40) { activeSelector = { x: mouseX, y: mouseY, rIdx: r, mIdx: m, type: 'p1' }; return; }
      if (!rounds[r][m].bye && mouseY > y + 69 && mouseY < y + 85) { activeSelector = { x: mouseX, y: mouseY, rIdx: r, mIdx: m, type: 'p2' }; return; }
    }
    if (mouseX > x && mouseX < x + 220) {
      if (mouseY > y && mouseY < y + 45) rounds[r][m].winner = rounds[r][m].p1.name;
      if (!rounds[r][m].bye && mouseY > y + 45 && mouseY < y + 90) rounds[r][m].winner = rounds[r][m].p2.name;
    }
  }
}

function resetAll() {
  rounds = []; currentPlayers = []; gameOver = false;
  activeSelector = null;
  inputArea.removeAttribute('disabled');
  actionBtn.html('開始第一輪隨機抽籤');
  resizeCanvas(2500, 800);
}