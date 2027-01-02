import { CHARACTERS } from '../config/characters.js';
import { PlaneRenderer } from './PlaneRenderer.js';
import { PixelScreen, OFF, ON, inside, wrap } from './PixelScreen.js';
import { NameBox } from './NameBox.js';
import { SkillDemo } from './skillDemo.js';
import { SKILL_ICONS } from './skillIcons.js';
import { CHARACTER_SKILLS } from '../config/skills.js';
import { ArcadeSound } from './arcadeSound.js';
import { textWidth } from './pixelFont.js';

const INK = '#07041a';
const PORTRAIT = { width: 66, height: 82 };
const CHANGE = 0.42; // troca de personagem: fecha na primeira metade, abre na segunda
const LEAVE = 0.8;
const SLOTS = 3; // caixas de habilidade
const REST = 1.6; // parado esse tempo, mostra a próxima habilidade sozinho

// Seleção de personagem: em cima quem ele é e o que faz; embaixo, ele ao vivo no plano dele.
export class CharacterScreen extends PixelScreen {
  // onChoose(id, name): chamado com a tela já preta. onBack: volta à tela de save
  constructor({ onChoose, onBack }) {
    super('character-screen');
    this.onChoose = onChoose;
    this.onBack = onBack;
    this.sound = new ArcadeSound();
    this.demo = new SkillDemo(this.sound);
    this.index = 0;
    this.skill = 0;
    this.open();
    this.describe();
    this.looks = {}; // { id: { hero, portrait } }: o boneco e o retrato de cada um
    const load = async (who) => {
      const hero = await PlaneRenderer.heroSheet({ poses: { stand: 12, strike: 10, cast: 6 }, turn: Math.PI - 1.15, who });
      this.looks[who] = { hero, portrait: await PlaneRenderer.heroSheet({ poses: { stand: 12 }, turn: Math.PI - 0.4, cell: PORTRAIT, close: true, who }) };
    };
    const [first, ...others] = CHARACTERS.filter(({ id }) => id).map(({ id }) => id);
    load(first).then(async () => {
      const { hero, portrait } = this.looks[first];
      for (const who of others) await load(who);
      const planes = await PlaneRenderer.scenery();
      if (this.closed) return planes.dispose();
      Object.assign(this, { planes, shape: hero });
      this.shadows = [hero, portrait].map(({ sheet }) => {
        const shadow = document.createElement('canvas');
        shadow.width = sheet.width;
        shadow.height = sheet.height;
        const c = shadow.getContext('2d');
        c.drawImage(sheet, 0, 0);
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = '#0a0618';
        c.fillRect(0, 0, shadow.width, shadow.height);
        return shadow;
      });
      this.resize();
      this.openedAt = this.time;
      this.restedAt = this.time;
    }).catch((error) => { console.warn('Seleção sem o 3D:', error); this.failed = true; });
  }

  get character() { return CHARACTERS[this.index]; }
  get look() { return this.planes ? this.looks[this.character.id] ?? this.looks[CHARACTERS[0].id] : null; }
  get hero() { return this.look?.hero; }
  get portrait() { return this.look?.portrait; }
  get skills() { return (this.character.skills ?? []).map((id) => CHARACTER_SKILLS[id]); }

  arrange(width, height, wide) {
    const w = wide ? Math.min(206, Math.round(width * 0.5) - 8) : Math.min(width - 12, 230);
    const x = wide ? Math.max(6, Math.round(width / 2 - w - 4 - Math.max(0, width - 420) / 8)) : Math.round((width - w) / 2);
    const low = wide && height < 170; // barra do navegador aberta: sobra pouca altura
    const top = wide ? 6 : Math.max(6, Math.min(16, Math.round((height - 340) / 2)));
    const face = { x, y: top + 19, w: wide ? 62 : 70, h: low ? 41 : wide ? 62 : 84 };
    const skillY = face.y + face.h + 4;
    const skillH = low ? 17 : wide ? 23 : 28;
    const step = (w + 3) / SLOTS;
    const skills = Array.from({ length: SLOTS }, (_, i) => ({ x: Math.round(x + i * step), y: skillY, w: Math.round(step - 1), h: skillH }));
    const info = { x, y: skillY + skillH + 4, w, h: wide ? Math.min(58, height - skillY - skillH - 8) : 54 };
    const sceneX = wide ? x + w + 6 : x;
    const sceneW = wide ? Math.min(width - sceneX - 6, 230) : w;
    const buttonH = wide ? 24 : 28;
    const buttonY = height - buttonH - (wide ? 6 : Math.max(8, top));
    const sceneY = wide ? top : info.y + info.h + 5;
    const scene = { x: sceneX, y: sceneY, w: sceneW, h: Math.max(40, buttonY - sceneY - 5) };
    if (!wide) scene.h = Math.min(scene.h, 170);
    const row = Math.min(buttonY, scene.y + scene.h + 5);
    this.layout = {
      width, height, face, skills, info, scene,
      back: { x, y: top, w: 26, h: 15 },
      title: { x: x + 26, y: top, w: w - 52, h: 15 },
      previous: { x: sceneX, y: row, w: 36, h: buttonH },
      next: { x: sceneX + sceneW - 36, y: row, w: 36, h: buttonH },
      play: { x: sceneX + 36, y: row, w: sceneW - 72, h: buttonH }
    };
    this.demo.place(scene, scene.y + scene.h - Math.round(scene.h * 0.13));
    this.planes?.resize(scene.w, scene.h, 6);
  }

  getPadSpots() {
    if (this.leaving !== undefined) return [];
    if (this.naming) { // sem teclado, sai com um nome pronto
      const { naming } = this;
      return [{ ...naming.done, key: 'done', home: true, run: () => { if (!naming.name) naming.input.value = this.character.id.toUpperCase(); naming.confirm(); } }, { ...naming.back, key: 'undo' }];
    }
    const { back, previous, next, play, skills } = this.layout;
    return [{ ...play, key: 'play', home: true }, { ...previous, key: 'previous' }, { ...next, key: 'next' }, ...skills.map((box, i) => ({ ...box, key: `skill${i}` })), { ...back, key: 'back' }];
  }
  padSide(step) { if (!this.naming && this.leaving === undefined) this.change(step); }

  touch(x, y) {
    if (this.leaving !== undefined) return;
    this.sound.start();
    if (this.naming) return this.naming.touch(x, y);
    const { back, previous, next, play, skills, scene } = this.layout;
    if (inside(x, y, back, 6)) return this.leave(null);
    if (inside(x, y, previous, 1)) return this.change(-1);
    if (inside(x, y, next, 1)) return this.change(1);
    if (inside(x, y, play)) return this.choose();
    const skill = skills.findIndex((box) => inside(x, y, box, 1));
    if (skill >= 0) this.show(skill);
    else if (inside(x, y, scene)) this.show(this.skill);
  }

  key(key) {
    if (this.leaving !== undefined) return;
    if (this.naming) return this.naming.key(key);
    if (key === 'ArrowLeft') this.change(-1);
    else if (key === 'ArrowRight') this.change(1);
    else if (key === 'Enter') this.choose();
    else if (key === 'Escape') this.leave(null);
    else if (key >= '1' && key <= String(SLOTS)) this.show(Number(key) - 1);
  }

  show(skill) {
    if (!this.skills[skill] || !this.hero || this.changing !== undefined) return;
    this.skill = skill;
    this.demo.use(this.skills[skill].id, this.time);
    this.restedAt = this.time;
    this.describe();
  }

  change(step) {
    if (this.changing !== undefined || !this.planes) return;
    this.changing = this.time;
    this.step = step;
    this.demo.stop();
    this.sound.swap();
  }

  choose() {
    if (!this.character.id) { this.refusedAt = this.time; this.sound.refuse(); return; }
    this.sound.swap();
    this.naming = new NameBox(this, {
      onDone: (name) => { this.naming = null; this.name = name; this.sound.heart(); this.leave(this.character.id); },
      onCancel: () => { this.naming = null; this.resize(); }
    });
  }

  // O teclado aberto encolhe a tela em alguns celulares: enquanto ele escreve, o desenho fica como estava
  resize() {
    if (this.naming && this.root.clientWidth === this.wideAs) return;
    super.resize();
    this.wideAs = this.root.clientWidth;
    this.naming?.place();
  }

  leave(target) {
    this.target = target;
    this.leaving = this.time;
  }

  // Para leitor de tela: o canvas não tem texto de verdade
  describe() {
    const { character: { id, name }, skills } = this;
    this.root.setAttribute('aria-label', id
      ? `Seleção de personagem. ${name}. Habilidade ${skills[this.skill].name}: ${skills[this.skill].short}`
      : 'Seleção de personagem. Ainda não disponível.');
  }

  draw(t) {
    const { context: c, layout } = this;
    const { width, height } = layout;
    const delta = Math.min(0.1, t - (this.drawnAt ?? t));
    this.drawnAt = t;
    let open = this.openedAt === undefined ? 0 : Math.min(1, Math.max(0, t - this.openedAt) / 0.25);
    let slide = 0;
    if (this.changing !== undefined) {
      const p = (t - this.changing) / CHANGE;
      if (p >= 0.5 && this.step) {
        this.index = (this.index + this.step + CHARACTERS.length) % CHARACTERS.length;
        this.step = 0;
        this.skill = 0;
        this.describe();
      }
      open = Math.min(1, Math.abs(p - 0.5) * 2);
      slide = 1 - open;
      if (p >= 1) { this.changing = undefined; this.restedAt = t; open = 1; slide = 0; }
    }
    const { character } = this;
    if (character.id && this.hero && this.changing === undefined && !this.demo.busy && t - this.restedAt > REST) this.show((this.skill + 1) % this.skills.length);
    if (this.demo.busy) this.restedAt = t;
    this.demo.update(t, delta);

    c.globalAlpha = 1;
    c.fillStyle = INK;
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < 46; i++) { // riscos de velocidade ao fundo, na cor de quem está na tela
      const x = ((i * 71.3 - t * (6 + i % 5 * 5)) % width + width) % width;
      c.fillStyle = i % 4 ? '#2a2458' : character.color;
      c.fillRect(Math.floor(x), (i * 53) % height, 1 + Math.round(slide * 26), 1);
    }
    const look = { line: character.color, side: '#3a3470', a: '#171038', b: '#120c2e', text: '#c9c4f0' };
    this.panel(layout.back, look, 3);
    this.center('<', layout.back, '#ffffff');
    this.center('QUEM VAI?', layout.title, '#ffffff');
    this.drawFace(t, look, slide);
    this.drawSkills(look);
    this.drawInfo(look);
    this.drawScene(t, open);
    this.drawButtons(t, look);
    this.naming?.draw(t, character.color);

    if (this.leaving === undefined) return;
    const gone = t - this.leaving;
    c.globalAlpha = Math.min(1, gone / (LEAVE - 0.2));
    c.fillStyle = '#000000';
    c.fillRect(0, 0, width, height);
    c.globalAlpha = 1;
    if (gone >= LEAVE) this.finish();
  }

  drawFace(t, look, slide) {
    const { context: c, character, layout: { face, info } } = this;
    this.panel(face, look, 4);
    if (this.portrait) {
      const { sheet, width, height } = this.portrait;
      const h = Math.min(height, face.h - 3);
      const w = Math.min(width, face.w - 5);
      c.save();
      c.beginPath();
      c.rect(face.x + 2, face.y + 1, face.w - 4, face.h - 2);
      c.clip();
      const source = character.id ? sheet : this.shadows[1];
      const frame = character.id ? Math.floor(t * 6) % 12 : 0;
      c.drawImage(source, frame * width + Math.floor((width - w) / 2), 0, w, h, face.x + Math.round((face.w - w) / 2 - slide * 70), face.y + face.h - 1 - h, w, h);
      c.restore();
      if (!character.id) this.big('?', face.x + face.w / 2, face.y + face.h / 2 - 8, character.color, 3);
    }
    const x = face.x + face.w + 5;
    const room = info.x + info.w - x;
    const name = character.name ?? '???';
    const size = textWidth(name) * 2 <= room ? 2 : 1;
    this.text(name, x, face.y + 4, character.color, size);
    if (character.style) this.text(character.style, x, face.y + 22, '#ffe14a');
    const phrase = wrap(character.phrase ?? 'AINDA ESTÁ EM OUTRO PLANO.', Math.floor((room + 1) / 6));
    // Ou cabe inteira, ou não aparece
    if (phrase.length <= Math.floor((face.h - 32) / 9)) phrase.forEach((line, i) => this.text(line, x, face.y + 34 + i * 9, look.text));
  }

  big(value, middle, y, color, size) { this.text(value, Math.round(middle - textWidth(value) * size / 2), Math.round(y), color, size); }

  drawSkills(look) {
    const { character } = this;
    this.layout.skills.forEach((box, i) => {
      const on = character.id && i === this.skill;
      this.panel(box, on ? { ...ON, a: '#3a2c74', b: '#322566' } : look, 4);
      if (!character.id) return this.center('?', box, '#5a5290');
      if (this.skills[i]) this.bitmap(SKILL_ICONS[this.skills[i].id], box, on ? '#ffffff' : character.color);
    });
  }

  drawInfo(look) {
    const { character, layout: { info } } = this;
    this.panel(info, look, 4);
    if (!character.id) return this.center('???', info, '#5a5290');
    const { name, tags: types, short: text } = this.skills[this.skill];
    const columns = Math.floor((info.w - 15) / 6);
    const x = info.x + 7;
    let amount = types.length; // só os tipos que cabem numa linha
    while (types.slice(0, amount).join(', ').length > columns - 1) amount--;
    const tags = types.slice(0, amount).join(', ') + (amount < types.length ? '+' : '');
    const kinds = tags.length > columns ? tags.replaceAll(', ', ',') : tags;
    const lines = [[name, '#ffffff'], [kinds, '#ffe14a'], ...wrap(text, columns).map((line) => [line, look.text])];
    const step = info.h < 52 ? 10 : 11;
    lines.slice(0, Math.floor((info.h - 3) / step)).forEach(([line, color], i) => this.text(line, x, info.y + (step - 5) + i * step + (i > 1 ? step - 9 : 0), color));
  }

  drawScene(t, open) {
    const { context: c, character, planes, demo, layout: { scene } } = this;
    if (!planes) {
      const size = Math.round(scene.w * (0.2 + 0.12 * Math.sin(t * 6)));
      c.fillStyle = this.failed ? '#3a3470' : '#e8f0ff';
      c.fillRect(Math.round(scene.x + (scene.w - size) / 2), scene.y + (scene.h >> 1), size, 1);
      return;
    }
    planes.open = planes.open.map((_, i) => (i === character.plane ? open : 0));
    planes.flash = planes.flash.map((_, i) => (i === character.plane ? (1 - open) * 0.8 : 0));
    planes.render(t, 'stand');
    const shake = demo.shaking(t) ? Math.round(Math.random() * 4 - 2) : 0;
    if (open > 0) planes.copy(c, character.plane, scene.x, scene.y + shake);
    if (open < 1) return;
    c.save();
    c.beginPath(); // o mesmo recorte inclinado do plano
    c.moveTo(scene.x + 7, scene.y + 1);
    c.lineTo(scene.x + scene.w - 1, scene.y + 1);
    c.lineTo(scene.x + scene.w - 7, scene.y + scene.h - 1);
    c.lineTo(scene.x + 1, scene.y + scene.h - 1);
    c.clip();
    if (character.id) {
      const pose = demo.pose(t);
      this.drawHero(this.hero.sheet, pose, demo.ground);
      demo.drawEffects(c, t);
    } else {
      const frame = (t * 0.2) % 1;
      this.drawHero(this.shadows[0], { x: scene.x + scene.w / 2, right: Math.floor(t * 0.3) % 2 > 0, name: 'cast', frame: frame * 0.1 }, demo.ground, character.size);
      this.big('?', scene.x + scene.w / 2, demo.ground - 36, character.color, 3);
    }
    c.restore();
  }

  // As folhas olham para a esquerda; para a direita, espelha
  drawHero(sheet, { x, right, name, frame, lift = 0 }, ground, [wide, tall] = [1, 1]) {
    const { context: c, hero: { width, height, poses, start } } = this;
    const column = start[name] + Math.floor(frame * poses[name]);
    const w = Math.round(width * wide);
    const h = Math.round(height * tall);
    c.fillStyle = 'rgba(4, 2, 16, .4)';
    c.fillRect(Math.round(x) - 11, ground, 22, 2);
    c.save();
    c.imageSmoothingEnabled = false;
    c.translate(Math.round(x), Math.round(ground - h + 5 - lift));
    if (right) c.scale(-1, 1);
    c.drawImage(sheet, column * width, 0, width, height, -Math.round(w / 2), 0, w, h);
    c.restore();
  }

  drawButtons(t, look) {
    const { previous, next, play } = this.layout;
    const nudge = Math.floor(t * 2.5) % 2;
    this.panel(previous, look);
    this.panel(next, look);
    this.center('<', { ...previous, x: previous.x - nudge }, '#ffffff');
    this.center('>', { ...next, x: next.x + nudge }, '#ffffff');
    const free = Boolean(this.character.id);
    const refused = t - (this.refusedAt ?? -9) < 0.6 && Math.floor(t * 12) % 2;
    this.panel(play, free ? { ...ON, line: '#ffe14a', a: '#5a3a08', b: '#4c3006' } : OFF);
    this.center(free ? 'JOGAR' : 'EM BREVE', play, free || refused ? '#ffffff' : OFF.text);
  }

  finish() {
    if (this.closed) return;
    this.close();
    this.planes?.dispose();
    if (this.target) this.onChoose(this.target, this.name); else this.onBack();
  }
}
