(function () {
    const games = {
        'fanorona.html': { place: 'Madagascar', players: '2 jogadores', kind: 'Captura' },
        'mancala.html': { place: 'África', players: '2 jogadores', kind: 'Semeadura' },
        'morabaraba.html': { place: 'África do Sul', players: '2 jogadores', kind: 'Alinhamento' },
        'shisima.html': { place: 'Quênia', players: '1–2 jogadores', kind: 'Alinhamento' },
        'tsoroyematatu.html': { place: 'Zimbábue', players: '1–2 jogadores', kind: 'Alinhamento' },
        'yote.html': { place: 'África Ocidental', players: '2 jogadores', kind: 'Captura' },
        'alquerque.html': { place: 'Norte da África', players: '2 jogadores', kind: 'Captura' },
        'senet.html': { place: 'Egito', players: '2 jogadores', kind: 'Percurso' },
        'seega.html': { place: 'Norte da África', players: '2 jogadores', kind: 'Cerco' },
        'bolotoudou.html': { place: 'África Ocidental', players: '2 jogadores', kind: 'Alinhamento' },
        'index.html': { place: '10 tradições', players: 'Para jogar em dupla', kind: 'Estratégia' },
        '': { place: '10 tradições', players: 'Para jogar em dupla', kind: 'Estratégia' }
    };

    function buildTopbar() {
        const page = decodeURIComponent(location.pathname.split('/').pop() || '');
        const info = games[page] || games[''];
        document.body.dataset.page = page || 'index.html';
        const topbar = document.createElement('nav');
        topbar.className = 'site-topbar';
        topbar.setAttribute('aria-label', 'Navegação principal');
        topbar.innerHTML = `
            <div class="topbar-inner">
                <a class="brand-link" href="index.html" aria-label="Ir para a página inicial">
                    <span class="brand-mark" aria-hidden="true"></span>
                    <span>Jogos de Matriz Africana</span>
                </a>
                <div class="topbar-info" aria-label="Informações desta página">
                    <span class="info-chip"><span aria-hidden="true">◆</span><strong>${info.place}</strong></span>
                    <span class="info-chip"><span aria-hidden="true">●</span>${info.players}</span>
                    <span class="info-chip"><span aria-hidden="true">✦</span>${info.kind}</span>
                    <a class="all-games-link" href="index.html#jogos">Ver todos os jogos</a>
                </div>
            </div>`;
        document.body.prepend(topbar);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildTopbar, { once: true });
    } else {
        buildTopbar();
    }
})();
