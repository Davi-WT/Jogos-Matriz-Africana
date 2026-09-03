(function () {
    const ROWS = 5, COLS = 6;
    let board = [], hand = [0, 12, 12], turn = 1, phase = 'placement', placedThisTurn = 0, selected = null, captureTargets = [], gameOver = false;
    const index = (r, c) => r * COLS + c;
    const pos = (i) => [Math.floor(i / COLS), i % COLS];
    const inside = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS;

    function neighbors(i) {
        const [r, c] = pos(i);
        return [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dr, dc]) => [r + dr, c + dc]).filter(([nr, nc]) => inside(nr, nc)).map(([nr, nc]) => index(nr, nc));
    }
    function movesFrom(i) { return neighbors(i).filter((to) => board[to] === 0); }
    function canMove(player) { return board.some((piece, i) => piece === player && movesFrom(i).length); }

    function triplesIncluding(i, player) {
        const [r, c] = pos(i), triples = [];
        [[0, 1], [1, 0]].forEach(([dr, dc]) => {
            for (let offset = -2; offset <= 0; offset++) {
                const cells = [0, 1, 2].map((step) => [r + (offset + step) * dr, c + (offset + step) * dc]);
                if (cells.every(([rr, cc]) => inside(rr, cc))) {
                    const ids = cells.map(([rr, cc]) => index(rr, cc));
                    if (ids.every((id) => board[id] === player)) triples.push({ ids, dr, dc });
                }
            }
        });
        return triples;
    }

    function targetsForTriples(triples, player) {
        const targets = new Set();
        triples.forEach(({ ids, dr, dc }) => {
            const [sr, sc] = pos(ids[0]), [er, ec] = pos(ids[2]);
            [[sr - dr, sc - dc], [er + dr, ec + dc]].forEach(([r, c]) => {
                if (inside(r, c) && board[index(r, c)] === 3 - player) targets.add(index(r, c));
            });
        });
        return [...targets];
    }

    function render() {
        const root = document.getElementById('board');
        const valid = selected === null ? [] : movesFrom(selected);
        root.innerHTML = '';
        board.forEach((piece, i) => {
            const [r, c] = pos(i), cell = document.createElement('button');
            cell.className = 'cell';
            if (selected === i) cell.classList.add('selected');
            if (valid.includes(i) && !captureTargets.length) cell.classList.add('valid');
            if (captureTargets.includes(i)) cell.classList.add('capture');
            cell.setAttribute('aria-label', `${piece ? `Peça do jogador ${piece}` : 'Casa vazia'}, linha ${r + 1}, coluna ${c + 1}`);
            if (piece) cell.innerHTML = `<span class="piece p${piece}">${piece}</span>`;
            cell.addEventListener('click', () => clickCell(i)); root.appendChild(cell);
        });
        [1, 2].forEach((player) => {
            document.getElementById(`hand-p${player}`).textContent = hand[player];
            document.getElementById(`count-p${player}`).textContent = board.filter((p) => p === player).length;
        });
        document.getElementById('phase-label').textContent = phase === 'placement' ? 'Colocar' : phase === 'capture' ? 'Capturar' : 'Mover';
        document.getElementById('placed-label').textContent = phase === 'placement' ? `${placedThisTurn}/2` : '—';
        document.getElementById('board-hint').textContent = phase === 'placement' ? 'Trios são proibidos nesta etapa' : phase === 'capture' ? 'Escolha uma ponta destacada' : 'Forme um trio com a peça movida';
        GameUI.setTurn(turn);
    }

    function clickCell(i) {
        if (gameOver) return;
        if (phase === 'capture') {
            if (captureTargets.includes(i)) capture(i);
            return;
        }
        if (phase === 'placement') return place(i);
        if (board[i] === turn) {
            selected = selected === i ? null : i;
            GameUI.setStatus(selected === null ? `Jogador ${turn}: escolha uma peça.` : 'Escolha uma casa vizinha destacada.');
            return render();
        }
        if (selected !== null && board[i] === 0 && movesFrom(selected).includes(i)) move(i);
    }

    function place(i) {
        if (board[i] !== 0) return;
        board[i] = turn;
        if (triplesIncluding(i, turn).length) {
            board[i] = 0;
            return GameUI.setStatus('Na colocação, não é permitido formar três peças em linha.', 'capture');
        }
        hand[turn]--; placedThisTurn++;
        if (hand[1] + hand[2] === 0) {
            phase = 'movement'; turn = 1; placedThisTurn = 0;
            GameUI.setStatus('Todas as peças foram colocadas. Jogador 1 começa a mover.', 'roll');
        } else if (placedThisTurn === 2 || hand[turn] === 0) {
            placedThisTurn = 0; turn = 3 - turn;
            GameUI.setStatus(`Jogador ${turn}: coloque duas peças sem formar trio.`);
        } else GameUI.setStatus(`Coloque mais uma peça, Jogador ${turn}.`);
        render();
    }

    function move(to) {
        board[to] = turn; board[selected] = 0; selected = null;
        captureTargets = targetsForTriples(triplesIncluding(to, turn), turn);
        if (captureTargets.length) {
            phase = 'capture';
            GameUI.setStatus('Trio formado! Retire uma peça rival destacada.', 'capture');
            return render();
        }
        finishTurn();
    }

    function capture(i) {
        board[i] = 0; captureTargets = []; phase = 'movement';
        if (board.filter((piece) => piece === 3 - turn).length <= 2) {
            gameOver = true; render(); GameUI.setStatus(`Jogador ${turn} venceu!`, 'success');
            return GameUI.showWin(`Jogador ${turn} venceu!`, 'O adversário ficou com apenas duas peças.');
        }
        finishTurn();
    }

    function finishTurn() {
        turn = 3 - turn;
        if (!canMove(turn)) {
            const blocked = turn; turn = 3 - turn;
            if (!canMove(turn)) {
                gameOver = true; render(); GameUI.setStatus('O tabuleiro ficou bloqueado.', 'success');
                return GameUI.showWin('Empate', 'Nenhum dos jogadores possui um movimento legal.');
            }
            GameUI.setStatus(`Jogador ${blocked} está bloqueado. Jogador ${turn} joga novamente.`, 'roll');
        } else GameUI.setStatus(`Vez do Jogador ${turn}. Escolha uma peça.`);
        render();
    }

    function init() {
        board = Array(ROWS * COLS).fill(0); hand = [0, 12, 12]; turn = 1; phase = 'placement'; placedThisTurn = 0; selected = null; captureTargets = []; gameOver = false;
        GameUI.closeWin(); GameUI.setStatus('Jogador 1: coloque duas peças sem formar trio.'); render();
    }
    GameUI.bindShell(init); init();
})();
