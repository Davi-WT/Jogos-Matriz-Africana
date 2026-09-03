(function () {
    const SIZE = 5, CENTER = 12;
    let board = [], hand = [0, 12, 12], turn = 1, phase = 'placement', placedThisTurn = 0, selected = null, gameOver = false;
    const index = (r, c) => r * SIZE + c;
    const pos = (i) => [Math.floor(i / SIZE), i % SIZE];
    const inside = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

    function neighbors(i) {
        const [r, c] = pos(i);
        return [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dr, dc]) => [r + dr, c + dc]).filter(([nr, nc]) => inside(nr, nc)).map(([nr, nc]) => index(nr, nc));
    }

    function movesFrom(i) { return neighbors(i).filter((to) => board[to] === 0); }
    function canMove(player) { return board.some((piece, i) => piece === player && movesFrom(i).length); }

    function capturesAfter(to, player) {
        const [r, c] = pos(to), captured = [];
        [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
            const ar = r + dr, ac = c + dc, br = r + dr * 2, bc = c + dc * 2;
            if (!inside(ar, ac) || !inside(br, bc)) return;
            const adjacent = index(ar, ac), beyond = index(br, bc);
            if (adjacent !== CENTER && board[adjacent] === 3 - player && board[beyond] === player) captured.push(adjacent);
        });
        return captured;
    }

    function render() {
        const root = document.getElementById('board');
        const valid = selected === null ? [] : movesFrom(selected);
        root.innerHTML = '';
        board.forEach((piece, i) => {
            const [r, c] = pos(i), cell = document.createElement('button');
            cell.className = 'cell';
            if (i === CENTER) cell.classList.add('center');
            if (selected === i) cell.classList.add('selected');
            if (valid.includes(i)) cell.classList.add('valid');
            cell.setAttribute('aria-label', `${i === CENTER ? 'Casa central, ' : ''}${piece ? `peça do jogador ${piece}` : 'casa vazia'}, linha ${r + 1}, coluna ${c + 1}`);
            cell.innerHTML = `${i === CENTER ? '<span class="special-mark">✕</span>' : ''}${piece ? `<span class="piece p${piece}">${piece}</span>` : ''}`;
            cell.addEventListener('click', () => clickCell(i)); root.appendChild(cell);
        });
        [1, 2].forEach((player) => {
            document.getElementById(`hand-p${player}`).textContent = hand[player];
            document.getElementById(`count-p${player}`).textContent = board.filter((p) => p === player).length;
        });
        document.getElementById('phase-label').textContent = phase === 'placement' ? 'Colocar' : 'Mover';
        document.getElementById('placed-label').textContent = phase === 'placement' ? `${placedThisTurn}/2` : '—';
        document.getElementById('board-hint').textContent = phase === 'placement' ? 'Coloque 2 pedras por vez' : 'Mova somente na horizontal ou vertical';
        GameUI.setTurn(turn);
    }

    function clickCell(i) {
        if (gameOver) return;
        if (phase === 'placement') return place(i);
        if (board[i] === turn) {
            selected = selected === i ? null : i;
            GameUI.setStatus(selected === null ? `Jogador ${turn}: escolha uma peça.` : 'Escolha uma casa vizinha destacada.');
            return render();
        }
        if (selected !== null && board[i] === 0 && movesFrom(selected).includes(i)) move(i);
    }

    function place(i) {
        if (i === CENTER) return GameUI.setStatus('A casa central fica vazia durante a colocação.', 'capture');
        if (board[i] !== 0) return;
        board[i] = turn; hand[turn]--; placedThisTurn++;
        if (hand[1] + hand[2] === 0) {
            phase = 'movement'; turn = 1; placedThisTurn = 0;
            GameUI.setStatus('Movimento iniciado. Jogador 1, leve uma peça ao centro.', 'roll');
        } else if (placedThisTurn === 2 || hand[turn] === 0) {
            placedThisTurn = 0; turn = 3 - turn;
            GameUI.setStatus(`Jogador ${turn}: coloque duas peças.`);
        } else GameUI.setStatus(`Coloque mais uma peça, Jogador ${turn}.`);
        render();
    }

    function move(to) {
        board[to] = turn; board[selected] = 0; selected = null;
        const captured = capturesAfter(to, turn);
        captured.forEach((i) => board[i] = 0);
        const opponent = 3 - turn;
        if (board.filter((p) => p === opponent).length <= 1) {
            gameOver = true; render(); GameUI.setStatus(`Jogador ${turn} venceu pelo cerco!`, 'success');
            return GameUI.showWin(`Jogador ${turn} venceu!`, 'O adversário ficou com menos de duas peças.');
        }
        if (captured.length) {
            GameUI.setStatus(`${captured.length} peça${captured.length > 1 ? 's' : ''} capturada${captured.length > 1 ? 's' : ''}! Jogador ${turn} joga novamente.`, 'capture');
        } else turn = opponent;
        if (!canMove(turn)) {
            const blocked = turn; turn = 3 - turn;
            if (!canMove(turn)) {
                gameOver = true; render(); GameUI.setStatus('Nenhum jogador pode se mover.', 'success');
                return GameUI.showWin('Empate', 'O tabuleiro ficou completamente bloqueado.');
            }
            GameUI.setStatus(`Jogador ${blocked} está bloqueado. Jogador ${turn} joga novamente.`, 'roll');
        } else if (!captured.length) GameUI.setStatus(`Vez do Jogador ${turn}. Escolha uma peça.`);
        render();
    }

    function init() {
        board = Array(25).fill(0); hand = [0, 12, 12]; turn = 1; phase = 'placement'; placedThisTurn = 0; selected = null; gameOver = false;
        GameUI.closeWin(); GameUI.setStatus('Jogador 1: coloque duas peças.'); render();
    }
    GameUI.bindShell(init); init();
})();
