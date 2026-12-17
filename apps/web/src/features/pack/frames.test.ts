import { describe, expect, it } from 'vitest';
import { buildDeck } from './deck';
import { buildFrames, cluesAt, clueTimes, FRAME_MS, frameDuration, WALKOUT_AT } from './frames';
import { player, result } from './fixtures';
import { ratingSteps } from './rating-steps';

const ronaldinho = player('a', 'Ronaldinho', 9.1, 1);
const zague = player('b', 'Zagueirão', 4.2, 9);
const eu = player('me', 'Dedé', 7.4, 3);

describe('quadros do pacote', () => {
  it('fechado, suspense, rasgo, uma carta por quadro e o final', () => {
    const deck = buildDeck(
      result({ mvps: [ronaldinho], flops: [zague], players: [ronaldinho, eu, zague] }),
    );
    expect(buildFrames(deck).map((f) => (f.kind === 'card' ? f.card.kind : f.kind))).toEqual([
      'closed',
      'shake',
      'tear',
      'craque',
      'flop',
      'mine',
      'final',
    ]);
  });

  it('C16: dois Craques fazem o walkout um depois do outro e depois ficam juntos', () => {
    const outro = player('c', 'Zé', 9.1, 1);
    const deck = buildDeck(
      result({
        mvps: [ronaldinho, outro],
        flops: [zague],
        players: [ronaldinho, outro, eu, zague],
      }),
    );
    expect(buildFrames(deck).map((f) => (f.kind === 'card' ? f.card.kind : f.kind))).toEqual([
      'closed',
      'shake',
      'tear',
      'craque',
      'craque',
      'duo',
      'flop',
      'mine',
      'final',
    ]);
  });

  it('C23: o fechado e o final esperam; o Craque e o Perna de Pau (+ pausa de leitura) seguem sozinhos e a sua carta em ~2 s', () => {
    const deck = buildDeck(
      result({ mvps: [ronaldinho], flops: [zague], players: [ronaldinho, eu, zague] }),
    );
    const durations = buildFrames(deck).map(frameDuration);
    expect(durations[0]).toBeNull();
    expect(durations.at(-1)).toBeNull();
    // fechado, suspense, rasgo, Craque, Perna de Pau, sua carta, final
    // quem abre não é o Craque nem o Perna de Pau: 4,75 s no total para ler gols, assistências e a frase
    expect(durations[3]).toBe(4750);
    // o Perna de Pau fica o mesmo tempo do Craque (o `hold`)
    expect(durations[4]).toBe(4750);
    expect(durations[5]).toBe(2000);
    // do toque até a última carta parar, o walkout do Craque termina dentro do quadro
    expect(WALKOUT_AT.face + 600).toBeLessThanOrEqual(durations[3]!);
  });

  it('V3: o Craque "VOCÊ" segura ~4 s e a festa tem tempo depois do rosto', () => {
    const craqueEu = player('me', 'Dedé', 8.4, 1);
    const deck = buildDeck(
      result({ mvps: [craqueEu], flops: [zague], players: [craqueEu, zague] }),
    );
    const durations = buildFrames(deck).map(frameDuration);
    expect(durations[3]).toBe(4000);
    // o Perna de Pau dos outros fica o mesmo tempo do Craque (4 s: a carta que é sua)
    expect(durations[4]).toBe(4000);
    expect(durations[3]! - WALKOUT_AT.face).toBeGreaterThanOrEqual(1800);
  });

  it('V3: o Perna de Pau sendo você segura ~4 s (não diminui); a sua carta fica em ~2 s', () => {
    const flopEu = player('me', 'Dedé', 4.0, 9);
    const deck = buildDeck(
      result({ mvps: [ronaldinho], flops: [flopEu], players: [ronaldinho, flopEu] }),
    );
    const durations = buildFrames(deck).map(frameDuration);
    expect(durations[3]).toBe(3000);
    expect(durations[4]).toBe(4000);
    // sem a sua carta repetida: Craque, Perna de Pau (você) e o final
    expect(durations).toHaveLength(6);
  });

  it('V3: sem carta sua entre os especiais, no empate só o quadro das duas juntas ganha a pausa de leitura', () => {
    const outro = player('c', 'Zé', 9.1, 1);
    const deck = buildDeck(
      result({
        mvps: [ronaldinho, outro],
        flops: [zague],
        players: [ronaldinho, outro, eu, zague],
      }),
    );
    const durations = buildFrames(deck).map(frameDuration);
    // fechado, suspense, rasgo, Craque 1, Craque 2, as duas juntas, Perna de Pau, sua carta, final
    expect(durations[3]).toBe(3000);
    expect(durations[4]).toBe(3000);
    expect(durations[5]).toBe(4750);
    expect(durations[6]).toBe(4750);
    expect(durations[7]).toBe(2000);
  });

  it('o Perna de Pau nunca fica menos tempo que o Craque do mesmo quadro, em todo caso de quem abre', () => {
    const outro = player('c', 'Zé', 9.1, 1);
    const craqueEu = player('me', 'Dedé', 8.4, 1);
    const flopEu = player('me', 'Dedé', 4.0, 9);
    const cases = [
      // quem abre: um jogador comum, o Craque, o Perna de Pau, e o empate de Craque
      result({ mvps: [ronaldinho], flops: [zague], players: [ronaldinho, eu, zague] }),
      result({ mvps: [craqueEu], flops: [zague], players: [craqueEu, zague] }),
      result({ mvps: [ronaldinho], flops: [flopEu], players: [ronaldinho, flopEu] }),
      result({
        mvps: [ronaldinho, outro],
        flops: [zague],
        players: [ronaldinho, outro, eu, zague],
      }),
    ];
    for (const r of cases) {
      const frames = buildFrames(buildDeck(r));
      const flop = frames.find((f) => f.kind === 'card' && f.card.kind === 'flop')!;
      const craqueTimes = frames
        .filter((f) => (f.kind === 'card' && f.card.kind === 'craque') || f.kind === 'duo')
        .map((f) => frameDuration(f)!);
      expect(frameDuration(flop)!).toBeGreaterThanOrEqual(Math.max(...craqueTimes));
    }
  });

  it('o Craque que sou eu e o Perna de Pau dos outros: 4 s (igual ao `craqueYou`); comum: 4,75 s (igual ao `craqueHeld`)', () => {
    expect(FRAME_MS.flop).toBe(FRAME_MS.craqueYou);
    expect(FRAME_MS.flopHeld).toBe(FRAME_MS.craqueHeld);
    expect(FRAME_MS.flopHeld).toBe(FRAME_MS.duoHeld);
    expect(FRAME_MS.flopYou).toBe(4000);
  });
});

describe('degraus da nota', () => {
  it('C5: sobe em degraus crescentes até o valor, na casa de uma decimal', () => {
    const steps = ratingSteps(9.1);
    expect(steps.at(-1)).toBe(9.1);
    expect(steps).toEqual([...steps].sort((a, b) => a - b));
    expect(new Set(steps).size).toBe(steps.length);
    for (const s of steps) expect(Math.round(s * 10) / 10).toBe(s);
  });

  it('nota baixa não repete degrau', () => {
    const steps = ratingSteps(1);
    expect(new Set(steps).size).toBe(steps.length);
    expect(steps.at(-1)).toBe(1);
  });

  it('C5: as pistas acendem na ordem time, posição, nota e só depois o rosto', () => {
    expect(cluesAt(0, 9.1)).toEqual({ team: false, position: false, rating: null, face: false });
    expect(cluesAt(WALKOUT_AT.team, 9.1).team).toBe(true);
    const pos = cluesAt(WALKOUT_AT.position, 9.1);
    expect(pos).toMatchObject({ team: true, position: true, rating: null, face: false });
    const mid = cluesAt(WALKOUT_AT.rating + WALKOUT_AT.ratingStep, 9.1);
    expect(mid.rating).toBe(ratingSteps(9.1)[1]);
    expect(mid.face).toBe(false);
    const end = cluesAt(WALKOUT_AT.face, 9.1);
    expect(end).toMatchObject({ face: true, rating: 9.1 });
  });

  it('o rosto só vem depois do último degrau da nota', () => {
    const times = clueTimes(9.1);
    expect(times.at(-1)).toBe(WALKOUT_AT.face);
    expect(Math.max(...times.slice(0, -1))).toBeLessThan(WALKOUT_AT.face);
  });
});
