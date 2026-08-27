/**
 * 진입점 — DOM을 게임에 연결한다.
 * 게임 로직은 game.js가, 화면 표시는 여기가 담당한다.
 */

import { createGame } from './game.js';

const canvas = document.getElementById('game-canvas');
const titleScreen = document.getElementById('title-screen');
const resultScreen = document.getElementById('result-screen');
const startButton = document.getElementById('start-button');
const retryButton = document.getElementById('retry-button');

const hpFill = document.getElementById('hp-fill');
const hpText = document.getElementById('hp-text');
const timeText = document.getElementById('time-text');
const killText = document.getElementById('kill-text');
const aliveText = document.getElementById('alive-text');

const resultTitle = document.getElementById('result-title');
const resultTime = document.getElementById('result-time');
const resultKills = document.getElementById('result-kills');

/** 초 → "M:SS" */
function formatTime(seconds) {
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    return `${minutes}:${String(total % 60).padStart(2, '0')}`;
}

// DOM 쓰기는 값이 바뀔 때만 — 매 프레임 textContent를 건드리면 낭비다
const lastHud = { hp: -1, time: -1, kills: -1, alive: -1 };

function renderHud(hud) {
    if (hud.hp !== lastHud.hp) {
        lastHud.hp = hud.hp;
        hpFill.style.width = `${(hud.hp / hud.maxHp) * 100}%`;
        hpText.textContent = `${Math.ceil(hud.hp)} / ${hud.maxHp}`;
    }

    const seconds = Math.floor(hud.time);
    if (seconds !== lastHud.time) {
        lastHud.time = seconds;
        timeText.textContent = formatTime(hud.time);
    }

    if (hud.kills !== lastHud.kills) {
        lastHud.kills = hud.kills;
        killText.textContent = hud.kills;
    }

    if (hud.alive !== lastHud.alive) {
        lastHud.alive = hud.alive;
        aliveText.textContent = hud.alive;
    }
}

function showResult(result) {
    resultTitle.textContent = result.cleared ? '생존 성공!' : '쓰러졌다';
    resultTime.textContent = formatTime(result.time);
    resultKills.textContent = result.kills;
    resultScreen.hidden = false;
}

const game = createGame(canvas, {
    onHud: renderHud,
    onGameOver: showResult
});

function beginRun() {
    titleScreen.hidden = true;
    resultScreen.hidden = true;
    // 값이 같아도 다시 그리도록 캐시를 무효화한다
    lastHud.hp = -1;
    lastHud.time = -1;
    lastHud.kills = -1;
    lastHud.alive = -1;
    game.start();
}

startButton.addEventListener('click', beginRun);
retryButton.addEventListener('click', beginRun);

window.addEventListener('resize', () => game.resize());
game.resize();
