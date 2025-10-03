// --- All Element Selectors ---
const setupForm = document.querySelector("#match-setup-form");
const lineupScreen = document.querySelector("#lineup-screen");
const scoringScreen = document.querySelector("#scoring-screen");
const lineupTitle = document.querySelector("#lineup-title");
const confirmLineupBtn = document.querySelector("#confirm-lineup-btn");
const lineupInputs = document.querySelectorAll(".lineup-grid input");
const libero1Input = document.querySelector("#libero-1-input");
const libero2Input = document.querySelector("#libero-2-input");
const scoreTeamAName = document.querySelector("#score-team-a-name");
const scoreTeamBName = document.querySelector("#score-team-b-name");
const teamAScoreDisplay = document.querySelector("#team-a-score");
const teamBScoreDisplay = document.querySelector("#team-b-score");
const addPointA_Btn = document.querySelector("#add-point-a");
const addPointB_Btn = document.querySelector("#add-point-b");
const liveLineupA = document.querySelector("#live-lineup-a");
const liveLineupB = document.querySelector("#live-lineup-b");
const runningScoreA = document.querySelector("#running-score-a");
const runningScoreB = document.querySelector("#running-score-b");
const timeoutA_Btn = document.querySelector("#timeout-a");
const timeoutB_Btn = document.querySelector("#timeout-b");
const subA_Btn = document.querySelector("#sub-a");
const subB_Btn = document.querySelector("#sub-b");
const liberoSubA_Btn = document.querySelector("#libero-sub-a");
const liberoSubB_Btn = document.querySelector("#libero-sub-b");
const sanctionBtn = document.querySelector("#sanction-btn");
const subModal = document.querySelector("#sub-modal");
const liberoSubModal = document.querySelector("#libero-sub-modal");
const sanctionModal = document.querySelector("#sanction-modal");
const subForm = document.querySelector("#sub-form");
const liberoSubForm = document.querySelector("#libero-sub-form");
const sanctionForm = document.querySelector("#sanction-form");
const cancelBtns = document.querySelectorAll(".cancel-btn");
const subLogA = document.querySelector("#sub-log-a");
const subLogB = document.querySelector("#sub-log-b");
const sanctionsLog = document.querySelector("#sanctions-log");
const setNumberDisplay = document.querySelector("#set-number");
const setResultsLog = document.querySelector("#set-results-log");

// --- Global variables ---
let teamAName = "", teamBName = "";
let teamALineup = {}, teamBLineup = {};
let teamALiberos = [], teamBLiberos = [];
let teamAScore = 0, teamBScore = 0;
let teamATimeouts = 2, teamBTimeouts = 2;
let teamASubs = 12, teamBSubs = 12;
let setNumber = 1;
let subTargetTeam = null;
let servingTeam = null;
let setStartTime;
let isSettingTeamB = false;
let matchState = { a: 0, b: 0, isOver: false };

// --- Setup Logic ---
setupForm.addEventListener("submit", (event) => {
    event.preventDefault();
    teamAName = document.querySelector("#team-a-name").value;
    teamBName = document.querySelector("#team-b-name").value;
    lineupTitle.textContent = `Set ${teamAName} Lineup`;
    setupForm.style.display = "none";
    lineupScreen.style.display = "block";
    document.querySelector("#sanction-team-a").textContent = teamAName;
    document.querySelector("#sanction-team-b").textContent = teamBName;
});

confirmLineupBtn.addEventListener("click", () => {
    const currentLineup = {};
    lineupInputs.forEach(input => {
        currentLineup[input.id.replace('pos', '')] = input.value;
    });
    const currentLiberos = [libero1Input.value, libero2Input.value].filter(Boolean);
    if (!isSettingTeamB) {
        teamALineup = currentLineup;
        teamALiberos = currentLiberos;
        lineupTitle.textContent = `Set ${teamBName} Lineup`;
        lineupInputs.forEach(input => input.value = '');
        libero1Input.value = ''; libero2Input.value = '';
        isSettingTeamB = true;
    } else {
        teamBLineup = currentLineup;
        teamBLiberos = currentLiberos;
        lineupScreen.style.display = "none";
        const firstServer = prompt(`Who is serving first? Type '${teamAName}' or '${teamBName}'`);
        servingTeam = (firstServer && firstServer.toLowerCase() === teamAName.toLowerCase()) ? 'A' : 'B';
        scoringScreen.style.display = "block";
        scoreTeamAName.textContent = teamAName;
        scoreTeamBName.textContent = teamBName;
        startSet();
    }
});

// --- Scoring Logic ---
addPointA_Btn.addEventListener("click", () => {
    if (matchState.isOver) return;
    teamAScore++;
    teamAScoreDisplay.textContent = teamAScore;
    const server = teamALineup['1'];
    const isLiberoServing = teamALiberos.includes(server);
    if (servingTeam === 'B') {
        servingTeam = 'A';
        teamALineup = rotate(teamALineup);
    }
    const pointEl = document.querySelector(`#point-a-${teamAScore}`);
    if (isLiberoServing) {
        pointEl.classList.add('libero-serve');
    } else {
        pointEl.classList.add('slashed');
    }
    renderLineup(teamALineup, liveLineupA, teamALineup['1'], teamALiberos);
    checkSetEnd();
    saveGameState();
});

addPointB_Btn.addEventListener("click", () => {
    if (matchState.isOver) return;
    teamBScore++;
    teamBScoreDisplay.textContent = teamBScore;
    const server = teamBLineup['1'];
    const isLiberoServing = teamBLiberos.includes(server);
    if (servingTeam === 'A') {
        servingTeam = 'B';
        teamBLineup = rotate(teamBLineup);
    }
    const pointEl = document.querySelector(`#point-b-${teamBScore}`);
    if (isLiberoServing) {
        pointEl.classList.add('libero-serve');
    } else {
        pointEl.classList.add('slashed');
    }
    renderLineup(teamBLineup, liveLineupB, teamBLineup['1'], teamBLiberos);
    checkSetEnd();
    saveGameState();
});


// --- Other Button Event Listeners ---
timeoutA_Btn.addEventListener("click", () => handleTimeout('A'));
timeoutB_Btn.addEventListener("click", () => handleTimeout('B'));
subA_Btn.addEventListener("click", () => openSubModal('A', 'regular'));
subB_Btn.addEventListener("click", () => openSubModal('B', 'regular'));
liberoSubA_Btn.addEventListener("click", () => openSubModal('A', 'libero'));
liberoSubB_Btn.addEventListener("click", () => openSubModal('B', 'libero'));
sanctionBtn.addEventListener("click", () => { sanctionModal.style.display = "flex"; });
cancelBtns.forEach(btn => btn.addEventListener("click", () => {
    subModal.style.display = "none";
    liberoSubModal.style.display = "none";
    sanctionModal.style.display = "none";
}));

// --- Form Submission Logic ---
subForm.addEventListener("submit", (event) => { event.preventDefault(); handleRegularSub(); });
liberoSubForm.addEventListener("submit", (event) => { event.preventDefault(); handleLiberoSub(); });
sanctionForm.addEventListener("submit", (event) => { event.preventDefault(); handleSanction(); });

// --- HELPER FUNCTIONS ---
function startSet() {
    setStartTime = new Date().getTime();
    renderLineup(teamALineup, liveLineupA, servingTeam === 'A' ? teamALineup['1'] : null, teamALiberos);
    renderLineup(teamBLineup, liveLineupB, servingTeam === 'B' ? teamBLineup['1'] : null, teamBLiberos);
    populateRunningScore(runningScoreA, 'a');
    populateRunningScore(runningScoreB, 'b');
    saveGameState();
}

function checkSetEnd() {
    const winScore = (setNumber >= 5) ? 15 : 25;
    const isSetOver = (teamAScore >= winScore && teamAScore - teamBScore >= 2) || (teamBScore >= winScore && teamBScore - teamAScore >= 2);
    if (isSetOver) {
        const winner = teamAScore > teamBScore ? teamAName : teamBName;
        if(winner === teamAName) matchState.a++; else matchState.b++;
        const endTime = new Date().getTime();
        const duration = Math.round((endTime - setStartTime) / 1000);
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        setResultsLog.innerHTML += `<div>Set ${setNumber}: ${winner} wins ${teamAScore}-${teamBScore} (${minutes}m ${seconds}s)</div>`;
        if (matchState.a === 3 || matchState.b === 3) {
            matchState.isOver = true;
            setTimeout(() => alert(`${winner} wins the match! Final Score: ${matchState.a}-${matchState.b}`), 100);
            document.querySelectorAll('.action-buttons button').forEach(b => b.disabled = true);
            localStorage.removeItem('volleyballGameState');
        } else {
            servingTeam = (winner === teamAName) ? 'B' : 'A';
            alert(`${winner} wins Set ${setNumber}!`);
            resetForNextSet();
        }
    }
}

function resetForNextSet() {
    setNumber++;
    setNumberDisplay.textContent = `Set ${setNumber}`;
    teamAScore = 0; teamBScore = 0;
    teamATimeouts = 2; teamBTimeouts = 2;
    teamASubs = 12; teamBSubs = 12;
    subLogA.innerHTML = ''; subLogB.innerHTML = '';
    timeoutA_Btn.disabled = false; timeoutB_Btn.disabled = false;
    startSet();
}

function handleTimeout(team) {
    if (team === 'A' && teamATimeouts > 0) {
        document.querySelector(`#timeout-a-${3 - teamATimeouts}`).textContent = `T${3 - teamATimeouts}: ${teamAScore}:${teamBScore}`;
        teamATimeouts--;
        if (teamATimeouts === 0) timeoutA_Btn.disabled = true;
    } else if (team === 'B' && teamBTimeouts > 0) {
        document.querySelector(`#timeout-b-${3 - teamBTimeouts}`).textContent = `T${3 - teamBTimeouts}: ${teamAScore}:${teamBScore}`;
        teamBTimeouts--;
        if (teamBTimeouts === 0) timeoutB_Btn.disabled = true;
    }
    saveGameState();
}

function handleRegularSub() {
    const playerOut = document.querySelector("#player-out").value;
    const playerIn = document.querySelector("#player-in").value;
    let targetLineup = (subTargetTeam === 'A') ? teamALineup : teamBLineup;
    let positionToUpdate = Object.keys(targetLineup).find(pos => targetLineup[pos] === playerOut);
    if (positionToUpdate) {
        targetLineup[positionToUpdate] = playerIn;
        const subLog = (subTargetTeam === 'A') ? subLogA : subLogB;
        subLog.innerHTML += `<div>${playerOut}➞${playerIn} (${teamAScore}:${teamBScore})</div>`;
        renderLineup(targetLineup, subTargetTeam === 'A' ? liveLineupA : liveLineupB, servingTeam === subTargetTeam ? targetLineup['1'] : null, subTargetTeam === 'A' ? teamALiberos : teamBLiberos);
    } else { alert("Player not found!"); }
    subForm.reset();
    subModal.style.display = "none";
    saveGameState();
}

function handleLiberoSub() {
    const regularPlayer = document.querySelector("#regular-player").value;
    let targetLineup = (subTargetTeam === 'A') ? teamALineup : teamBLineup;
    let targetLiberos = (subTargetTeam === 'A') ? teamALiberos : teamBLiberos;
    const subLog = (subTargetTeam === 'A') ? subLogA : subLogB;
    const liberoOnCourt = Object.values(targetLineup).find(p => targetLiberos.includes(p));
    if (liberoOnCourt) { // Libero is coming OUT
        let positionToUpdate = Object.keys(targetLineup).find(pos => targetLineup[pos] === liberoOnCourt);
        targetLineup[positionToUpdate] = regularPlayer;
        subLog.innerHTML += `<div>L${liberoOnCourt}➞${regularPlayer} (${teamAScore}:${teamBScore})</div>`;
    } else { // Libero is coming IN
        let positionToUpdate = Object.keys(targetLineup).find(pos => targetLineup[pos] === regularPlayer);
        const backRowPositions = ['1', '5', '6'];
        if (positionToUpdate && backRowPositions.includes(positionToUpdate)) {
            targetLineup[positionToUpdate] = targetLiberos[0];
            subLog.innerHTML += `<div>${regularPlayer}➞L${targetLiberos[0]} (${teamAScore}:${teamBScore})</div>`;
        } else {
            alert("Illegal substitution: Player not found or is in the front row.");
            return;
        }
    }
    renderLineup(targetLineup, subTargetTeam === 'A' ? liveLineupA : liveLineupB, servingTeam === subTargetTeam ? targetLineup['1'] : null, targetLiberos);
    liberoSubForm.reset();
    liberoSubModal.style.display = "none";
    saveGameState();
}

function handleSanction() {
    const team = document.querySelector("#sanction-team").value;
    const player = document.querySelector("#sanction-player").value;
    const type = document.querySelector("#sanction-type").value;
    sanctionsLog.innerHTML += `<div>[${type}] Team ${team}, #${player} at ${teamAScore}-${teamBScore}</div>`;
    sanctionForm.reset();
    sanctionModal.style.display = "none";
    saveGameState();
}

function rotate(lineup) {
    const old = { ...lineup };
    lineup['1']=old['2']; lineup['2']=old['3']; lineup['3']=old['4'];
    lineup['4']=old['5']; lineup['5']=old['6']; lineup['6']=old['1'];
    return lineup;
}

function openSubModal(team, type) {
    subTargetTeam = team;
    if (type === 'regular') {
        document.querySelector("#sub-modal-title").textContent = `Substitution for ${team === 'A' ? teamAName : teamBName}`;
        subModal.style.display = "flex";
    } else {
        document.querySelector("#libero-sub-modal-title").textContent = `Libero Replacement for ${team === 'A' ? teamAName : teamBName}`;
        liberoSubModal.style.display = "flex";
    }
}

function renderLineup(lineupData, container, servingPlayer, liberos) {
    container.innerHTML = '';
    const displayOrder = ['1', '6', '5', '2', '3', '4'];
    displayOrder.forEach(pos => {
        const playerNumber = lineupData[pos] || '-';
        const positionDiv = document.createElement('div');
        positionDiv.className = 'live-position';
        if (playerNumber === servingPlayer) {
            positionDiv.classList.add('serving-player');
            if (liberos.includes(playerNumber)) {
                positionDiv.classList.add('is-libero');
            }
        }
        container.appendChild(positionDiv).textContent = playerNumber;
    });
}

function populateRunningScore(container, teamPrefix) {
    container.innerHTML = '';
    for (let i = 1; i <= 36; i++) {
        const pointDiv = document.createElement('div');
        pointDiv.className = 'score-point';
        pointDiv.id = `point-${teamPrefix}-${i}`;
        container.appendChild(pointDiv).textContent = i;
    }
}

// --- NEW SAVE AND LOAD FUNCTIONS ---
function saveGameState() {
    const gameState = {
        teamAName, teamBName, teamALineup, teamBLineup, teamALiberos, teamBLiberos,
        teamAScore, teamBScore, teamATimeouts, teamBTimeouts, teamASubs, teamBSubs,
        setNumber, servingTeam, setStartTime, matchState,
        subLogAHTML: subLogA.innerHTML,
        subLogBHTML: subLogB.innerHTML,
        sanctionsLogHTML: sanctionsLog.innerHTML,
        setResultsLogHTML: setResultsLog.innerHTML,
        runningScoreAHTML: runningScoreA.innerHTML,
        runningScoreBHTML: runningScoreB.innerHTML
    };
    localStorage.setItem('volleyballGameState', JSON.stringify(gameState));
}

function loadGameState() {
    const savedState = localStorage.getItem('volleyballGameState');
    if (savedState) {
        const gameState = JSON.parse(savedState);
        
        // Restore all variables
        teamAName = gameState.teamAName; teamBName = gameState.teamBName;
        teamALineup = gameState.teamALineup; teamBLineup = gameState.teamBLineup;
        teamALiberos = gameState.teamALiberos; teamBLiberos = gameState.teamBLiberos;
        teamAScore = gameState.teamAScore; teamBScore = gameState.teamBScore;
        teamATimeouts = gameState.teamATimeouts; teamBTimeouts = gameState.teamBTimeouts;
        teamASubs = gameState.teamASubs; teamBSubs = gameState.teamBSubs;
        setNumber = gameState.setNumber; servingTeam = gameState.servingTeam;
        setStartTime = gameState.setStartTime; matchState = gameState.matchState;

        // Restore the screen
        setupForm.style.display = "none";
        scoringScreen.style.display = "block";
        scoreTeamAName.textContent = teamAName;
        scoreTeamBName.textContent = teamBName;
        teamAScoreDisplay.textContent = teamAScore;
        teamBScoreDisplay.textContent = teamBScore;
        setNumberDisplay.textContent = `Set ${setNumber}`;

        // Restore HTML content of logs and running score
        subLogA.innerHTML = gameState.subLogAHTML;
        subLogB.innerHTML = gameState.subLogBHTML;
        sanctionsLog.innerHTML = gameState.sanctionsLogHTML;
        setResultsLog.innerHTML = gameState.setResultsLogHTML;
        runningScoreA.innerHTML = gameState.runningScoreAHTML;
        runningScoreB.innerHTML = gameState.runningScoreBHTML;
        
        // Restore lineups
        renderLineup(teamALineup, liveLineupA, servingTeam === 'A' ? teamALineup['1'] : null, teamALiberos);
        renderLineup(teamBLineup, liveLineupB, servingTeam === 'B' ? teamBLineup['1'] : null, teamBLiberos);
    }
}

// --- Load the game state when the script runs ---
loadGameState();