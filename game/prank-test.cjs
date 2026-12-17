'use strict';

// Play the five rounds through the same buttons and visible clues as a player.
// No private state, time controls or random-number overrides are required.
module.exports = async function (p, shot) {
  const ready = '.prank-panel[data-step="ready"] .prank-go';
  const results = [];
  for (let round = 1; round <= 5; round++) {
    await p.waitForFunction(sel => !!document.querySelector(sel), ready, {polling: 60, timeout: 8000});
    await p.evaluate(round => {
      const panel = document.querySelector('.prank-panel');
      const $ = sel => panel.querySelector(sel);
      const cards = () => Array.from(panel.querySelectorAll('.prank-card'));
      const sym = node => node?.querySelector('use')?.getAttribute('href');
      const sequence = [];
      let letter, lastGoal, pending = 0;
      // Observe the display inside the page so a slow software renderer or
      // a screenshot cannot cost a turn or miss a short-lived highlight.
      const observer = new MutationObserver(react);
      function react() {
        if (panel.dataset.step !== 'play') {
          observer.disconnect();
          clearTimeout(pending);
          return;
        }
        if (round === 1) {
          if (sym($('.prank-board')) === '#prank-icon-moon') $('.prank-ring')?.click();
        } else if (round === 2) {
          const hand = cards();
          const heart = hand.find(card => sym(card) === '#prank-icon-heart');
          if (heart) letter = heart.textContent.trim();
          const found = hand.find(card => !card.disabled && card.textContent.trim() === letter);
          if (found) found.click();
        } else if (round === 3) {
          const goal = sym($('.prank-rule'));
          if (!goal || goal === lastGoal) return;
          const correct = cards().find(card => sym(card) === goal);
          if (!correct) return;
          lastGoal = goal;
          pending = setTimeout(() => {
            if (correct.isConnected && panel.dataset.step === 'play') correct.click();
          }, $('.prank-rule').textContent.includes('1 / 2') ? 1800 : 650);
        } else if (round === 4) {
          const hand = cards();
          const lit = hand.findIndex(card => card.classList.contains('prank-lit'));
          const step = $('.prank-note')?.textContent.match(/第\s*(\d+)\s*个/);
          if (lit >= 0 && step) sequence[Number(step[1]) - 1] = lit;
          if (hand.length && hand.every(card => !card.disabled)) {
            observer.disconnect();
            for (let n = 0; n < 3 && panel.dataset.step === 'play'; n++) {
              hand[sequence[n] ?? 0].click();
            }
          }
        } else if (round === 5) {
          cards().find(card => sym(card) === '#prank-icon-both')?.click();
        }
      }
      observer.observe(panel, {subtree: true, childList: true, attributes: true, attributeFilter: ['data-step', 'disabled', 'class']});
      $('.prank-go').click();
      react();
    }, round);
    if (round === 3) await shot('prank');
    await p.waitForFunction(() => !!document.querySelector('.prank-next'), null, {polling: 70, timeout: 24000});
    const result = await p.evaluate(() => {
      const panel = document.querySelector('.prank-panel');
      const entry = [panel.querySelector('.prank-title').textContent, panel.dataset.step, panel.querySelector('.prank-rule').textContent];
      panel.querySelector('.prank-next').click();
      return entry;
    });
    results.push(result);
  }
  const wins = results.filter(([, state]) => state === 'win').length;
  console.log('Prank challenge', wins + '/5', results);
  if (wins < 3) throw new Error('Prank challenge failed: ' + JSON.stringify(results));
  return wins;
};
