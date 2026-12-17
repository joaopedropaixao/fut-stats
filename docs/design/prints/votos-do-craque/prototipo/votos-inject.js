// Protótipo da fatia votos-do-craque (Portão 1). Não é código do app: roda no navegador (Playwright `evaluate`)
// por cima das telas reais para tirar os prints. Uso: window.__votos({ votes: { Felipinho: 7 }, voted: 12 }).
// Idempotente.
window.__votos = function votos({ votes, voted }) {
  if (!document.getElementById('votos-css')) {
    const st = document.createElement('style');
    st.id = 'votos-css';
    st.textContent = `
      .votos-tile { grid-column: span 2; display: flex; flex-direction: column; gap: 8px;
        border: 3px solid var(--color-gold); background: var(--color-surface); padding: 8px 12px 10px;
        box-shadow: 3px 3px 0 0 #000; }
      .votos-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
      .votos-num { display: flex; align-items: baseline; gap: 8px; color: var(--color-gold); }
      .votos-num b { font-family: var(--font-pixel, inherit); font-size: 32px; line-height: 32px; }
      .votos-meter { display: grid; gap: 3px; }
      .votos-meter i { height: 12px; background: #000; border: 2px solid var(--color-border-strong); }
      .votos-meter i.on { background: var(--color-gold-light); border-color: var(--color-gold-shadow);
        animation: votos-pop 360ms steps(3, end) both; }
      @keyframes votos-pop { from { transform: scaleY(0); } to { transform: scaleY(1); } }
      @media (prefers-reduced-motion: reduce) { .votos-meter i.on { animation: none; } }
      .votos-row { color: var(--color-gold); }
    `;
    document.head.appendChild(st);
  }

  // 1. Página do resultado: placa larga "Votos de Craque" embaixo de Nota/Posição/Gols/Assist.
  for (const [nick, n] of Object.entries(votes)) {
    const sec = document.querySelector(`section[aria-label="Números de ${nick}"]`);
    if (sec && !sec.querySelector('.votos-tile')) {
      const tile = document.createElement('div');
      tile.className = 'votos-tile animate-moment-in';
      tile.style.setProperty('--moment-delay', '400ms');
      tile.setAttribute('role', 'img');
      tile.setAttribute('aria-label', `${n} de ${voted} votos de Craque`);
      const cells = Array.from(
        { length: voted },
        (_, i) => `<i class="${i < n ? 'on' : ''}" style="animation-delay:${500 + i * 60}ms"></i>`,
      ).join('');
      tile.innerHTML = `
        <div class="votos-head">
          <span class="pixel text-pixel-sm text-text-muted">Votos de Craque</span>
        </div>
        <div class="votos-num"><b class="pixel">${n}</b><span class="pixel text-pixel-sm text-text-muted">de ${voted} votos</span></div>
        <div class="votos-meter" style="grid-template-columns: repeat(${voted}, 1fr)">${cells}</div>`;
      sec.appendChild(tile);
    }
  }

  // 2. Histórico (bloco Resultado do detalhe da partida): "7 de 12 votos" na linha do Craque.
  const block = document.querySelector('section[aria-label="Resultado da votação"]');
  if (block) {
    for (const [nick, n] of Object.entries(votes)) {
      const name = [...block.querySelectorAll('span, p, div')].find(
        (el) =>
          el.children.length === 0 && el.textContent.trim().toLowerCase() === nick.toLowerCase(),
      );
      const col = name?.closest('div.flex-col');
      if (col && !col.querySelector('.votos-row')) {
        const line = document.createElement('span');
        line.className = 'pixel text-pixel-sm votos-row';
        line.textContent = `${n} de ${voted} votos`;
        col.appendChild(line);
      }
    }
  }
};
