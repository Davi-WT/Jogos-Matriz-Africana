(function () {
    function setStatus(message, tone = '') {
        const box = document.getElementById('status-card');
        const text = document.getElementById('status-text');
        if (!box || !text) return;
        text.textContent = message;
        box.dataset.tone = tone;
    }

    function setTurn(player) {
        document.querySelectorAll('.player-card').forEach((card) => {
            card.classList.toggle('active', card.dataset.player === String(player));
        });
    }

    function showWin(title, message) {
        const overlay = document.getElementById('win-overlay');
        document.getElementById('win-title').textContent = title;
        document.getElementById('win-message').textContent = message;
        overlay.hidden = false;
    }

    function closeWin() {
        const overlay = document.getElementById('win-overlay');
        if (overlay) overlay.hidden = true;
    }

    function bindShell(restart) {
        const rules = document.getElementById('rules-dialog');
        document.getElementById('rules-button')?.addEventListener('click', () => rules.showModal());
        document.getElementById('close-rules')?.addEventListener('click', () => rules.close());
        document.getElementById('restart-button')?.addEventListener('click', restart);
        document.getElementById('play-again')?.addEventListener('click', () => {
            closeWin();
            restart();
        });
        rules?.addEventListener('click', (event) => {
            if (event.target === rules) rules.close();
        });
    }

    window.GameUI = { setStatus, setTurn, showWin, closeWin, bindShell };
})();
