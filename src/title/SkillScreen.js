import { CHARACTERS } from '../config/characters.js';
import { CHARACTER_SKILLS, SKILL_MAX, getSkillWeaponDamage } from '../config/skills.js';
import { SUPPORT_RARITIES, SUPPORT_TAGS, getSupport } from '../config/supports.js';
import { PlaneRenderer } from './PlaneRenderer.js';
import { PixelScreen, OFF, ON, inside, wrap } from './PixelScreen.js';
import { SkillDemo } from './skillDemo.js';
import { SKILL_ICONS } from './skillIcons.js';
import { ArcadeSound } from './arcadeSound.js';
import { textWidth } from './pixelFont.js';

const LINE = 10;
const REST = 0.45; // pausa entre uma demonstração e outra
const INK = { text: '#e6dcc8', title: '#ffffff', tags: '#ffe14a', off: '#7c7468', number: '#8affb0', warn: '#ff7a5a' };
const TONES = { common: '#c9d2f2', uncommon: '#6fb0ff', rare: '#ffd23f', epic: '#d88aff', legendary: '#ff9a4c' };
const LOCK = ['.###.', '#...#', '#...#', '#####', '##.##', '#####'];
const upper = (text) => text.toUpperCase();
const number = (value) => String(value).replace('.', ',');

// Habilidades do personagem: a ficha completa e os encaixes em cima, e ele embaixo usando a habilidade no vento.
// Vale para qualquer personagem: o fundo é o tema dele (plane em config/characters.js). A escolhida é a que ele usa.
export class SkillScreen extends PixelScreen {
  // hero: { supports, currency, attacks, experience, weaponType(item), giveWeapon(tipo) }. onBack(): volta à base
  // twin: o mesmo, da duplicata, ou null
  constructor({ character, hero, twin = null, onBack }) {
    super('skill-screen');
    this.character = CHARACTERS.find(({ id }) => id === character) ?? CHARACTERS[0];
    Object.assign(this, { hero, main: hero, twin, onBack });
    this.sound = new ArcadeSound();
    this.demo = new SkillDemo(this.sound);
    this.scroll = 0;
    this.viewing = hero.supports.skill ?? this.character.skills[0];
    this.picking = null; // encaixe aberto para escolher
    this.expanded = null; // suporte com o texto à mostra
    this.root.addEventListener('pointerdown', (event) => { this.drag = { y: event.clientY, scroll: this.scroll, moved: false }; });
    this.root.addEventListener('pointermove', (event) => {
      if (!this.drag) return;
      const away = (event.clientY - this.drag.y) / this.pixel;
      if (Math.abs(away) > 5) this.drag.moved = true;
      if (this.drag.moved) this.scrollTo(this.drag.scroll - away);
    });
    this.root.addEventListener('wheel', (event) => this.scrollTo(this.scroll + event.deltaY / this.pixel), { passive: true });
    this.open();
    this.refresh();
    Promise.all([
      PlaneRenderer.heroSheet({ poses: { stand: 12, strike: 10, cast: 6 }, turn: Math.PI - 1.15, who: this.character.id }), PlaneRenderer.backdrop(this.character.plane)
    ]).then(([sheet, backdrop]) => {
      if (this.closed) return backdrop.dispose();
      Object.assign(this, { sheet, backdrop, readyAt: this.time });
      this.resize();
    }).catch((error) => { console.warn('Habilidades sem o 3D:', error); });
  }

  get supports() { return this.hero.supports; }
  get skill() { return CHARACTER_SKILLS[this.viewing]; }
  get level() { return this.supports.getLevel(this.viewing); }
  get points() { return this.supports.freePoints(this.hero.experience.level); }

  arrange(width, height, wide) {
    const pad = 6;
    const back = { x: pad, y: pad, w: 26, h: 16 };
    let sheet, side, top;
    if (wide) {
      const w = Math.round(Math.min(width * 0.56, 236));
      sheet = { x: pad, y: 26, w, h: height - 26 - pad };
      side = { x: pad * 2 + w, w: width - w - pad * 3 };
      top = pad;
    } else {
      side = { x: pad, w: width - pad * 2 };
      top = 26;
    }
    const { length } = this.character.skills;
    const step = (side.w + 3) / length;
    const tall = wide ? 24 : 26;
    const skills = this.character.skills.map((_, i) => ({ x: Math.round(side.x + i * step), y: top, w: Math.round(step - 2), h: tall }));
    let y = top + tall + 4;
    if (!wide) {
      sheet = { ...side, y, h: Math.min(178, Math.round(height * 0.5)) };
      y += sheet.h + 4;
    }
    const switcher = wide ? { x: sheet.x + sheet.w - 58, y: pad, w: 58, h: 16 } : { x: width - pad - 58, y: pad, w: 58, h: 16 };
    const sockets = [0, 1].map((i) => ({ x: side.x, y: y + i * 20, w: side.w, h: 18 }));
    const sceneY = y + 42;
    const scene = { x: side.x, y: sceneY, w: side.w, h: height - sceneY - pad };
    this.layout = { width, height, back, switcher, title: { x: pad + 30, y: pad, w: (wide ? sheet.w : side.w) - 30, h: 16 }, sheet, skills, sockets, scene };
    this.demo.place(scene, scene.y + scene.h - 8);
    if (this.backdrop) { // o meio do cenário fica atrás dele, e não atrás da ficha
      this.backdrop.resize(width + 4, height + 4, 0); // sobra que esconde a moldura, mesmo tremendo
      const shift = Math.round(scene.x + scene.w / 2 - width / 2);
      const { camera } = this.backdrop.views[0];
      camera.setViewOffset(width + 4, height + 4, -shift, wide ? -14 : -Math.round(height * 0.24), width + 4, height + 4);
    }
    this.columns = Math.floor((sheet.w - 18) / 6);
    this.refresh();
  }

  // ---- Conteúdo da folha ----

  refresh() {
    if (!this.layout) return;
    this.rows = this.picking === null ? this.writeSkill() : this.writePicker();
    this.tall = this.rows.reduce((total, row) => total + row.h, 0);
    this.scrollTo(this.scroll);
    const { name, lines } = this.skill;
    this.root.setAttribute('aria-label', `Habilidades. ${name}. ${lines.filter(([, ready]) => ready).map(([text]) => text).join(' ')}`);
  }

  paragraph(text, color, gap = 0) { return wrap(text, this.columns).map((line, i, all) => ({ text: line, color, h: LINE + (i === all.length - 1 ? gap : 0) })); }

  getWeapons() { return this.hero.attacks.getAttacks().map(({ item, mode }) => (item ? this.hero.weaponType(item) : mode)); }

  writeSkill() {
    const { skill, points } = this;
    const own = this.level; // 0 = trancada
    const level = own || 1;
    const fits = !skill.weapons || this.getWeapons().some((type) => skill.weapons.includes(type));
    const stat = (label, value, note = '') => ({ text: label, color: INK.text, value, note, h: LINE });
    return [
      { text: skill.name, color: INK.title, h: LINE + 2 },
      ...(this.hero === this.twin ? this.paragraph(own ? 'O IRMÃO USA ESTA, NO SEU NÍVEL.' : 'VOCÊ AINDA NÃO LIBEROU ESTA.', own ? INK.number : INK.warn, 3) : []),
      ...(!points || own >= SKILL_MAX ? [] : [{ button: own ? `SUBIR PARA O NÍVEL ${own + 1}` : this.supports.skill ? 'LIBERAR' : 'ESCOLHER ESTA', act: 'learn', h: 20 }]),
      ...(own ? [{ text: own >= SKILL_MAX ? 'NÍVEL 10, O MÁXIMO' : `NÍVEL ${own} DE ${SKILL_MAX}`, color: INK.number, h: LINE + 1 }]
        : points || this.hero === this.twin ? [] : this.paragraph(`TRANCADA. O PRÓXIMO PONTO VEM NO NÍVEL ${(Math.floor(this.hero.experience.level / 5) + 1) * 5}.`, INK.warn, 3)),
      ...this.paragraph(skill.tags.join(', '), INK.tags, 3),
      ...skill.lines.flatMap(([text, ready]) => this.paragraph(text, ready ? INK.text : INK.off, 2)),
      { text: '', h: 2, line: true },
      ...(skill.damage ? [
        stat('DANO', `${number(getSkillWeaponDamage(skill, level))}%`, skill.unit),
        stat('POR NÍVEL', `+${number(skill.damage[1])}%`, `(${number(getSkillWeaponDamage(skill, 10))}% NO 10)`),
        stat('VELOCIDADE', `${skill.speed}%`, 'DA ARMA')
      ] : []),
      ...(skill.rows?.(level) ?? []).map((row) => stat(...row)),
      ...(skill.shots ? [stat('TIROS', `${skill.shots[level - 1]}`, `(${skill.shots.at(-1)} NO 10)`)] : []),
      ...(skill.mana ? [stat(skill.costUnit ?? 'MANA', String(skill.mana[level - 1]).replace('.', ','), `(${String(skill.mana.at(-1)).replace('.', ',')} NO 10)`)] : []),
      { text: '', h: 2, line: true },
      ...this.paragraph(`USA ${skill.needs}.`, fits ? INK.off : INK.warn),
      ...(fits ? [] : this.paragraph('SUA ARMA DE AGORA NÃO SERVE.', INK.warn)),
      ...(own && this.hero !== this.twin && this.hero.currency.get({ kind: 'currency', id: 'undo' }) ? [{ text: '', h: 4 }, { button: 'TIRAR 1 PONTO: 1 DESFAZER', act: 'forget', h: 19 }] : [])
    ];
  }

  // Os suportes que servem nesta habilidade. Tocar mostra o texto; tocar em ENCAIXAR põe
  writePicker() {
    const { skill, supports } = this;
    const slots = supports.of(skill.id);
    const now = slots[this.picking];
    const rows = [{ text: `ENCAIXE ${this.picking + 1}`, color: INK.title, h: LINE + 4 }];
    const describe = (gem) => [
      ...this.paragraph(upper(gem.text) + '.', INK.text, 2),
      ...this.paragraph(`${upper(SUPPORT_RARITIES[gem.rarity].name)}. ${gem.tags.length ? gem.tags.map((tag) => upper(SUPPORT_TAGS[tag])).join(', ') : 'QUALQUER HABILIDADE'}`, INK.off, 3)
    ];
    if (now) {
      const gem = getSupport(now);
      rows.push({ text: gem.name.toUpperCase(), color: TONES[gem.rarity], h: LINE + 1 }, ...describe(gem), { button: 'TIRAR', act: 'remove', h: 19 }, { text: 'TROCAR POR', color: INK.off, h: LINE + 3 });
    }
    const loose = this.hero.currency.listSupports().filter(({ id }) => !slots.includes(id) && (!skill.toggle || getSupport(id).tags.length) && getSupport(id).tags.every((tag) => skill.fits.includes(tag)));
    for (const { id, amount } of loose) {
      const gem = getSupport(id);
      const open = this.expanded === id;
      rows.push({ entry: upper(gem.name), amount, color: TONES[gem.rarity], act: 'expand', id, open, h: 17 });
      if (open) rows.push(...describe(gem), { button: 'ENCAIXAR', act: 'put', id, h: 20 });
    }
    if (!loose.length) rows.push(...this.paragraph(now ? 'NENHUM OUTRO SERVE AQUI.' : 'VOCÊ AINDA NÃO TEM SUPORTE QUE SIRVA AQUI. ELES CAEM A PARTIR DA FASE 5.', INK.text, 4));
    rows.push({ button: 'VOLTAR', act: 'back', h: 20 });
    return rows;
  }

  scrollTo(value) {
    const room = this.layout.sheet.h - 12;
    this.scroll = Math.round(Math.max(0, Math.min(this.tall - room, value)));
  }

  // ---- Toque ----

  getPadSpots() {
    const { back, switcher, skills, sockets, sheet } = this.layout;
    const keyed = (boxes, name) => boxes.map((box, i) => ({ ...box, key: `${name}${i}` }));
    let top = sheet.y + 6 - this.scroll;
    const rows = this.rows.flatMap((row, i) => {
      const y = top;
      top += row.h;
      const show = () => { // rola a ficha até a linha aparecer
        const from = y - sheet.y - 6, room = sheet.h - 12;
        if (from < 0) this.scrollTo(this.scroll + from); else if (from + row.h > room) this.scrollTo(this.scroll + from + row.h - room);
      };
      return row.act ? [{ x: sheet.x + 3, y, w: sheet.w - 6, h: row.h, key: `row${i}`, focus: show, run: () => this.act(row) }] : [];
    });
    return [...keyed(skills, 'skill'), ...keyed(sockets.slice(0, this.supports.size), 'socket'), ...rows, ...(this.twin ? [{ ...switcher, key: 'twin' }] : []), { ...back, key: 'back' }];
  }
  padScroll(y, delta) { this.scrollTo(this.scroll + y * delta * 0.25); }

  touch(x, y) {
    const moved = this.drag?.moved;
    this.drag = null;
    if (moved) return;
    this.sound.start();
    const { back, switcher, skills, sockets, sheet, scene } = this.layout;
    if (this.twin && inside(x, y, switcher, 3)) return this.swap();
    if (inside(x, y, back, 6)) { if (this.picking === null) this.leave(); else this.pick(null); return; }
    const skill = skills.findIndex((box) => inside(x, y, box, 1));
    if (skill >= 0) return this.choose(skill);
    const socket = sockets.slice(0, this.supports.size).findIndex((box) => inside(x, y, box, 1));
    if (socket >= 0) return this.pick(this.picking === socket ? null : socket);
    if (inside(x, y, scene)) return this.cast();
    if (!inside(x, y, sheet)) return;
    let top = sheet.y + 6 - this.scroll;
    const row = this.rows.find(({ h }) => (top += h) > y);
    if (row?.act) this.act(row);
  }

  key(key) {
    if (key === 'Escape') { if (this.picking === null) this.leave(); else this.pick(null); }
    else if (key >= '1' && key <= String(this.character.skills.length)) this.choose(Number(key) - 1);
    else if (key === 'ArrowDown' || key === 'ArrowUp') this.scrollTo(this.scroll + (key === 'ArrowDown' ? LINE : -LINE));
  }

  // Você ou o irmão
  swap() {
    this.hero = this.hero === this.twin ? this.main : this.twin;
    this.viewing = this.supports.skill ?? this.character.skills[0];
    this.sound.swap();
    this.pick(null);
  }

  choose(index) {
    this.viewing = this.character.skills[index];
    if (this.level) this.supports.skill = this.viewing; // a liberada que ele abre é a que ele usa
    this.sound.tap();
    this.pick(null);
    this.cast();
  }

  pick(slot) {
    if (slot !== null && !this.level) { this.sound.refuse(); return; } // trancada
    this.picking = slot;
    this.expanded = null;
    this.scroll = 0;
    if (slot !== null) this.sound.tap();
    this.refresh();
  }

  act({ act, id }) {
    const { supports, skill } = this;
    this.sound.tap();
    if (act === 'back') return this.pick(null);
    if (act === 'expand') this.expanded = this.expanded === id ? null : id;
    if (act === 'put' && supports.equip(id, this.picking, skill.id).ok) { this.sound.coin(); return this.pick(null); }
    if (act === 'learn') this.learn();
    if (act === 'forget' && supports.forget(skill.id)) this.scroll = 0;
    if (act === 'remove') supports.unequip(this.picking, skill.id);
    this.refresh();
  }

  learn() {
    const { supports, skill, hero } = this;
    const first = !supports.started;
    if (!supports.learn(skill.id, hero.experience.level)) return this.sound.refuse();
    supports.skill = skill.id;
    if (first && skill.weapons && !this.getWeapons().some((type) => skill.weapons.includes(type))) hero.giveWeapon(skill.starter);
    this.sound.heart();
    this.cast();
  }

  cast() {
    if (!this.sheet) return;
    this.demo.use(this.skill.id, this.time);
  }

  leave() {
    if (this.closed) return;
    this.sound.tap();
    this.close();
    this.backdrop?.dispose();
    this.onBack();
  }

  // ---- Desenho ----

  draw(t) {
    const { context: c, layout, demo } = this;
    const { width, height, back, title, scene } = layout;
    const delta = Math.min(0.1, t - (this.drawnAt ?? t));
    this.drawnAt = t;
    if (this.sheet) {
      if (demo.busy) this.restedAt = t;
      else if (t - (this.restedAt ?? 0) > REST) this.cast();
    }
    demo.update(t, delta);

    c.globalAlpha = 1;
    c.fillStyle = '#0c0907';
    c.fillRect(0, 0, width, height);
    const shake = demo.shaking(t) ? Math.round(Math.random() * 2 - 1) : 0;
    if (this.backdrop) {
      this.backdrop.render(t);
      this.backdrop.copy(c, 0, -2, -2 + shake);
    }
    if (this.sheet) {
      this.drawHero(demo.pose(t), demo.ground + shake);
      c.save();
      c.beginPath();
      c.rect(scene.x, scene.y, width - scene.x, height - scene.y);
      c.clip();
      demo.drawEffects(c, t);
      c.restore();
    }
    const dark = this.readyAt === undefined ? 1 : 1 - (t - this.readyAt) / 0.5;
    if (dark > 0) {
      c.globalAlpha = Math.min(1, dark);
      c.fillStyle = '#0c0907';
      c.fillRect(0, 0, width, height);
      c.globalAlpha = 1;
    }
    const look = { line: this.character.color, side: '#4a3a30', a: '#1a1310', b: '#15100d', text: INK.text };
    this.panel(back, look, 3);
    this.center('<', back, '#ffffff');
    const { points } = this;
    const call = this.supports.skill ? `${points} PONTO${points > 1 ? 'S' : ''} PARA USAR` : 'ESCOLHA A SUA PRIMEIRA';
    if (this.twin) {
      this.panel(layout.switcher, { ...look, line: '#6fa8e8' }, 3);
      this.center(this.hero === this.twin ? 'VOCÊ' : 'IRMÃO', layout.switcher, '#ffffff');
    }
    this.text(this.hero === this.twin ? 'HABILIDADE DO IRMÃO' : points ? call : this.character.name, title.x, title.y + 5, points && Math.floor(t * 2) % 3 ? '#ffe14a' : '#ffffff');
    this.drawSkills(look);
    this.drawSockets(look);
    this.drawSheet(look);
  }

  drawHero({ x, right, name, frame }, ground) {
    const { context: c, sheet: { sheet, width, height, poses, start } } = this;
    const column = start[name] + Math.floor(frame * poses[name]);
    c.fillStyle = 'rgba(12, 6, 2, .45)';
    c.fillRect(x - 12, ground, 24, 2);
    c.save();
    c.imageSmoothingEnabled = false;
    c.translate(x, ground - height + 5);
    if (right) c.scale(-1, 1);
    c.drawImage(sheet, column * width, 0, width, height, -Math.round(width / 2), 0, width, height);
    c.restore();
  }

  drawSkills(look) {
    this.layout.skills.forEach((box, i) => {
      const id = this.character.skills[i];
      const on = id === this.viewing;
      const level = this.supports.getLevel(id);
      this.panel(box, on ? { ...ON, line: '#ffe14a', a: '#5a3a14', b: '#4c300f' } : look, 4);
      this.bitmap(SKILL_ICONS[id], { ...box, w: box.w - 12 }, level ? (on ? '#ffffff' : this.character.color) : '#7c7468');
      if (level) this.text(String(level), box.x + box.w - 10 - (level > 9 ? 6 : 0), box.y + Math.round(box.h / 2) - 3, id === this.supports.skill ? INK.number : '#a89a88');
      else this.bitmap(LOCK, { x: box.x + box.w - 15, y: box.y, w: 10, h: box.h }, '#7c7468');
    });
  }

  drawSockets(look) {
    const slots = this.supports.of(this.skill.id);
    this.layout.sockets.slice(0, this.supports.size).forEach((box, i) => {
      const gem = slots[i] && getSupport(slots[i]);
      const tone = gem ? TONES[gem.rarity] : '#a89a88';
      const open = this.picking === i;
      this.panel(box, open ? { ...ON, line: '#ffe14a' } : gem ? { ...look, line: tone } : { ...OFF, line: '#6a5c50', a: '#15110e', b: '#110d0b' }, 3);
      const x = box.x + 9, y = box.y + 9; // losango do encaixe
      for (let row = -4; row <= 4; row++) {
        const half = 4 - Math.abs(row);
        if (gem) this.rect(x - half, y + row, half * 2 + 1, 1, row < 0 ? '#ffffff' : tone);
        else { this.rect(x - half, y + row, 1, 1, tone); this.rect(x + half, y + row, 1, 1, tone); }
      }
      const room = Math.floor((box.w - 24) / 6);
      this.text((gem ? upper(gem.name) : this.level ? 'ENCAIXE VAZIO' : 'TRANCADO').slice(0, room), box.x + 18, box.y + 6, tone);
    });
  }

  drawSheet(look) {
    const { context: c, layout: { sheet } } = this;
    this.panel(sheet, look, 5);
    c.save();
    c.beginPath();
    c.rect(sheet.x, sheet.y + 2, sheet.w, sheet.h - 4);
    c.clip();
    const x = sheet.x + 9;
    const right = sheet.x + sheet.w - 9;
    let y = sheet.y + 6 - this.scroll;
    for (const row of this.rows) {
      if (y > sheet.y + sheet.h) break;
      if (y + row.h > sheet.y) this.drawRow(row, x, y + 2, right);
      y += row.h;
    }
    c.restore();
    const room = sheet.h - 12;
    if (this.tall <= room) return;
    const size = Math.max(10, Math.round(room * room / this.tall));
    this.rect(sheet.x + sheet.w - 6, sheet.y + 6, 2, room, '#3a2e26');
    this.rect(sheet.x + sheet.w - 6, sheet.y + 6 + Math.round((room - size) * this.scroll / (this.tall - room)), 2, size, this.character.color);
  }

  drawRow(row, x, y, right) {
    if (row.line) return this.rect(x, y - 2, right - x, 1, '#4a3a30');
    if (row.button) {
      const box = { x, y: y - 1, w: right - x, h: 16 };
      this.panel(box, ['put', 'learn'].includes(row.act) ? { ...ON, line: '#ffe14a', a: '#5a3a14', b: '#4c300f' } : OFF, 3);
      return this.center(row.button, box, '#ffffff');
    }
    if (row.entry) {
      const box = { x, y: y - 1, w: right - x, h: 15 };
      this.panel(box, { line: row.color, side: '#3a2e26', a: row.open ? '#33281f' : '#211812', b: row.open ? '#2c2219' : '#1b140f' }, 3);
      this.text(row.entry, box.x + 7, box.y + 5, row.color);
      const amount = String(row.amount);
      return this.text(amount, right - 7 - textWidth(amount), box.y + 5, '#ffffff');
    }
    this.text(row.text, x, y, row.color);
    if (!row.value) return;
    const at = x + 11 * 6;
    this.text(row.value, at, y, INK.number);
    const note = at + textWidth(row.value) + 7;
    if (row.note && note + textWidth(row.note) <= right) this.text(row.note, note, y, INK.off);
  }
}
