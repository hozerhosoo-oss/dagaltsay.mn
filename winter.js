/* Decorative snowfall: no external assets, no interaction or layout changes. */
(() => {
  const layer = document.getElementById('winter-snow');
  if (!layer || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const flakes = document.createDocumentFragment();
  const count = 52;
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span');
    const crystal = i % 7 === 0;
    flake.className = 'winter-flake' + (crystal ? ' winter-crystal' : '');
    if (crystal) flake.textContent = '❄';
    const x = ((i * 61.8034) % 100);
    const duration = 9 + (i * 3.71 % 12);
    const size = crystal ? 12 + (i % 4) * 2 : 3 + (i * 7 % 6);
    flake.style.setProperty('--x', x + '%');
    flake.style.setProperty('--flake-size', size + 'px');
    flake.style.setProperty('--fall-duration', duration + 's');
    flake.style.setProperty('--fall-delay', -(duration * (0.08 + (i * .38197 % .92))) + 's');
    flake.style.setProperty('--drift', (i % 2 ? 1 : -1) * (16 + (i * 11 % 49)) + 'px');
    flake.style.setProperty('--flake-alpha', (0.42 + (i * .137 % .4)).toFixed(2));
    flakes.appendChild(flake);
  }
  layer.replaceChildren(flakes);
})();
