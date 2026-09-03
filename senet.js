(function () {
    const specials = { 15: ['↺', 'Renascimento'], 26: ['⌂', 'Felicidade'], 27: ['≈', 'Água'], 28: ['III', 'Três Verdades'], 29: ['II', 'Re-Atoum'], 30: ['I', 'Hórus'] };
    let pieces = [];
    let turn = 1;
    let rolled = null;
    let lightCount = 0;
    let gameOver = false;

    const at = (position) => pieces.find((piece) => piece.position === position);
    const playerPieces = (player) => pieces.filter((piece) => piece.player === player);

    function protectedEnemy(piece) {
        if (!piece || piece.position === 30) return false;
        if ([28, 29].includes(piece.position)) return true;
        return [piece.position - 1, piece.position + 1].some((p) => at(p)?.player === piece.player);
    }

    function crossesBlockade(from, to, player) {
        let run = 0;
        for (let p = from + 1; p < to; p++) {
            if (at(p)?.player === 3 - player) {
                run++;
                if (run >= 3) return true;
            } else run = 0;
        }
        return false;
    }

    function moveInfo(piece) {
        if (rolled === null || piece.player !== turn || piece.position === 0) return null;
        const exitRoll = { 28: 3, 29: 2, 30: 1 };
        if (exitRoll[piece.position] === rolled) return { exit: true };
        const target = piece.position + rolled;
        if (target > 30 || (!piece.blessed && target > 26) || crossesBlockade(piece.position, target, turn)) return null;
        const occupant = at(target);
        if (occupant?.player === turn || protectedEnemy(occupant)) return null;
        return { target, occupant };
    }

    function legalPieces() { return playerPieces(turn).filter((piece) => moveInfo(piece)); }

    function displayRoll() {
        document.querySelectorAll('.stick').forEach((stick, i) => {
            stick.classList.toggle('light', i < lightCount);
            stick.style.setProperty('--tilt', `${[-7, 4, -3, 8][i]}deg`);
        });
        document.getElementById('roll-value').textContent = rolled === null ? '—' : rolled;
    }

    function visualNumber(row, col) {
        if (row === 0) return col + 1;
        if (row === 1) return 20 - col;
        return 21 + col;
    }

    function render() {
        const root = document.getElementById('board');
        root.innerHTML = '';
        const legalIds = new Set(legalPieces().map((piece) => piece.id));
        for (let row = 0; row < 3; row++) for (let col = 0; col < 10; col++) {
            const number = visualNumber(row, col), occupant = at(number);
            const cell = document.createElement('button');
            cell.className = 'cell';
            if (specials[number]) cell.classList.add('special');
            if (occupant && legalIds.has(occupant.id)) cell.classList.add('valid');
            cell.disabled = !occupant || !legalIds.has(occupant.id) || gameOver;
            cell.setAttribute('aria-label', `${specials[number]?.[1] || 'Casa'} ${number}${occupant ? `, peça do jogador ${occupant.player}` : ', vazia'}`);
            cell.innerHTML = `<span class="cell-number">${number}</span>${specials[number] ? `<span class="special-mark">${specials[number][0]}</span>` : ''}${occupant ? `<span class="piece p${occupant.player} ${occupant.player === 1 ? 'cone' : 'spool'}">${occupant.player}</span>` : ''}`;
            if (occupant) cell.addEventListener('click', () => movePiece(occupant.id));
            root.appendChild(cell);
        }
        document.getElementById('off-p1').textContent = `${playerPieces(1).filter((p) => p.position === 0).length}/5`;
        document.getElementById('off-p2').textContent = `${playerPieces(2).filter((p) => p.position === 0).length}/5`;
        document.getElementById('total-off').textContent = pieces.filter((p) => p.position === 0).length;
        const rollButton = document.getElementById('roll-button');
        const none = rolled !== null && legalPieces().length === 0;
        rollButton.textContent = none ? 'Passar turno' : rolled === null ? 'Lançar bastões' : `Resultado: ${rolled}`;
        rollButton.disabled = rolled !== null && !none;
        displayRoll(); GameUI.setTurn(turn);
    }

    function throwSticks() {
        if (gameOver) return;
        if (rolled !== null && legalPieces().length === 0) return endTurn(false);
        lightCount = Array.from({ length: 4 }, () => Math.random() < .5).filter(Boolean).length;
        rolled = lightCount === 0 ? 5 : lightCount;
        render();
        if (legalPieces().length) GameUI.setStatus(`Você tirou ${rolled}. Escolha uma peça destacada.`, 'roll');
        else GameUI.setStatus(`O resultado ${rolled} não permite movimento. Passe o turno.`, 'roll');
    }

    function movePiece(id) {
        const piece = pieces.find((item) => item.id === id), info = moveInfo(piece);
        if (!info) return;
        const from = piece.position;
        if (info.exit) piece.position = 0;
        else {
            if (info.occupant) info.occupant.position = from;
            piece.position = info.target;
            if (piece.position === 26) piece.blessed = true;
            if (piece.position === 27) {
                let rebirth = 15;
                while (rebirth > 0 && at(rebirth)) rebirth--;
                piece.position = rebirth;
            }
        }
        if (playerPieces(turn).every((item) => item.position === 0)) {
            gameOver = true; render(); GameUI.setStatus(`Jogador ${turn} completou a travessia!`, 'success');
            return GameUI.showWin(`Jogador ${turn} venceu!`, 'As cinco peças deixaram o tabuleiro primeiro.');
        }
        endTurn([1, 4, 5].includes(rolled));
    }

    function endTurn(bonus) {
        const previousRoll = rolled;
        rolled = null; lightCount = 0;
        if (!bonus) turn = 3 - turn;
        GameUI.setStatus(bonus ? `Resultado ${previousRoll}: Jogador ${turn} ganha outro lançamento.` : `Jogador ${turn}: lance os bastões.`, bonus ? 'roll' : '');
        render();
    }

    function init() {
        pieces = [];
        for (let position = 1; position <= 10; position++) pieces.push({ id: position, player: position % 2 ? 1 : 2, position, blessed: false });
        turn = 1; rolled = null; lightCount = 0; gameOver = false;
        GameUI.closeWin(); GameUI.setStatus('Jogador 1: lance os bastões.'); render();
    }

    document.getElementById('roll-button').addEventListener('click', throwSticks);
    GameUI.bindShell(init); init();
})();
