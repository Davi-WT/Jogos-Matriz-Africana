(function () {
    const SIZE = 5;
    let board = [];
    let turn = 1;
    let selected = null;
    let chainCapture = false;
    let gameOver = false;

    const index = (r, c) => r * SIZE + c;
    const pos = (i) => [Math.floor(i / SIZE), i % SIZE];
    const inside = (r, c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

    function directions(i) {
        const [r, c] = pos(i);
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        if ((r + c) % 2 === 0) dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        return dirs;
    }

    function stepsFrom(i) {
        const [r, c] = pos(i);
        return directions(i).map(([dr, dc]) => index(r + dr, c + dc)).filter((to) => {
            const [tr, tc] = pos(to);
            return inside(tr, tc) && board[to] === 0;
        });
    }

    function capturesFrom(i, player = board[i]) {
        if (!player) return [];
        const [r, c] = pos(i);
        return directions(i).map(([dr, dc]) => {
            const mr = r + dr, mc = c + dc, lr = r + dr * 2, lc = c + dc * 2;
            if (!inside(mr, mc) || !inside(lr, lc)) return null;
            const middle = index(mr, mc), landing = index(lr, lc);
            return board[middle] === 3 - player && board[landing] === 0 ? { to: landing, over: middle } : null;
        }).filter(Boolean);
    }

    function allCaptures(player) {
        return board.flatMap((piece, i) => piece === player ? capturesFrom(i, player).map((move) => ({ from: i, ...move })) : []);
    }

    function hasMove(player) {
        return board.some((piece, i) => piece === player && (stepsFrom(i).length || capturesFrom(i, player).length));
    }

    function drawLines() {
        const svg = document.getElementById('board-lines');
        const pairs = new Set();
        for (let i = 0; i < 25; i++) {
            const [r, c] = pos(i);
            directions(i).forEach(([dr, dc]) => {
                const nr = r + dr, nc = c + dc;
                if (!inside(nr, nc)) return;
                const j = index(nr, nc), key = [Math.min(i, j), Math.max(i, j)].join('-');
                if (pairs.has(key)) return;
                pairs.add(key);
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', c * 25); line.setAttribute('y1', r * 25);
                line.setAttribute('x2', nc * 25); line.setAttribute('y2', nr * 25);
                svg.appendChild(line);
            });
        }
    }

    function render() {
        const root = document.getElementById('board');
        const captures = selected === null ? [] : capturesFrom(selected).map((m) => m.to);
        const globalCapture = allCaptures(turn).length > 0;
        const steps = selected === null || globalCapture || chainCapture ? [] : stepsFrom(selected);
        root.innerHTML = '';
        board.forEach((piece, i) => {
            const [r, c] = pos(i);
            const button = document.createElement('button');
            button.className = 'cell node-cell';
            button.style.left = `${c * 25}%`; button.style.top = `${r * 25}%`;
            if (selected === i) button.classList.add('selected');
            if (captures.includes(i)) button.classList.add('capture');
            if (steps.includes(i)) button.classList.add('valid');
            button.setAttribute('aria-label', piece ? `Peça do jogador ${piece}, linha ${r + 1}, coluna ${c + 1}` : `Ponto vazio, linha ${r + 1}, coluna ${c + 1}`);
            if (piece) button.innerHTML = `<span class="piece p${piece}">${piece}</span>`;
            button.addEventListener('click', () => clickNode(i));
            root.appendChild(button);
        });
        document.getElementById('count-p1').textContent = board.filter((p) => p === 1).length;
        document.getElementById('count-p2').textContent = board.filter((p) => p === 2).length;
        GameUI.setTurn(turn);
    }

    function clickNode(i) {
        if (gameOver) return;
        const mandatory = allCaptures(turn).length > 0;
        if (board[i] === turn && !chainCapture) {
            if (mandatory && !capturesFrom(i).length) {
                GameUI.setStatus('Há uma captura disponível. Escolha uma peça que possa saltar.', 'capture');
                return;
            }
            selected = selected === i ? null : i;
            GameUI.setStatus(selected === null ? `Jogador ${turn}: escolha uma peça.` : 'Agora escolha um destino destacado.', mandatory ? 'capture' : '');
            render();
            return;
        }
        if (selected === null || board[i] !== 0) return;
        const capture = capturesFrom(selected).find((move) => move.to === i);
        if (capture) {
            board[i] = turn; board[selected] = 0; board[capture.over] = 0; selected = i;
            if (board.filter((p) => p === 3 - turn).length === 0) return win();
            if (capturesFrom(i).length) {
                chainCapture = true;
                GameUI.setStatus('Salto realizado! Continue capturando com a mesma peça.', 'capture');
                render();
                return;
            }
            finishTurn();
        } else if (!mandatory && !chainCapture && stepsFrom(selected).includes(i)) {
            board[i] = turn; board[selected] = 0; finishTurn();
        }
    }

    function finishTurn() {
        selected = null; chainCapture = false; turn = 3 - turn;
        if (!hasMove(turn)) { turn = 3 - turn; return win('O adversário ficou sem movimentos.'); }
        const capture = allCaptures(turn).length > 0;
        GameUI.setStatus(capture ? `Jogador ${turn}: uma captura é obrigatória.` : `Vez do Jogador ${turn}. Escolha uma peça.`, capture ? 'capture' : '');
        render();
    }

    function win(reason = 'Todas as peças adversárias foram capturadas.') {
        gameOver = true; render();
        GameUI.setStatus(`Jogador ${turn} venceu a partida!`, 'success');
        GameUI.showWin(`Jogador ${turn} venceu!`, reason);
    }

    function init() {
        board = Array(25).fill(0);
        for (let i = 0; i < 10; i++) board[i] = 2;
        board[index(2, 0)] = 1; board[index(2, 1)] = 1;
        board[index(2, 3)] = 2; board[index(2, 4)] = 2;
        for (let i = 15; i < 25; i++) board[i] = 1;
        turn = 1; selected = null; chainCapture = false; gameOver = false;
        GameUI.closeWin(); GameUI.setStatus('Jogador 1 começa. Escolha uma peça.'); render();
    }

    drawLines(); GameUI.bindShell(init); init();
})();
