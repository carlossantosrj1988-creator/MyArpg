import { buildPlanes, buildHero, buildScenery, buildStages, buildCamp, buildTraining, buildBackdrop, buildTwoWorlds, bake, setWho } from './planes.js';
import { buildPlace } from './places.js';
import { buildFallen, buildEnding } from './endings.js';

const MAX_COLORS = 48; // o boneco e as armas que ele segura
const HERO_CELL = { width: 48, height: 60 };
// Mesmo ângulo e mesma escala dos monstros (tools/monstros): 16 pixels do desenho por metro
const BATTLE = { cell: 64, tall: 4, height: 0.98, pitch: 0.62, poses: { stand: 1, walk: 8, strike: 6, back: 6, shoot: 4 } };

// Passo final do pixel: contorno pela profundidade, poucas cores por plano, trama e recorte inclinado.
const FRAGMENT = `
precision highp float;
uniform sampler2D image; uniform sampler2D depth;
uniform vec2 atlas; uniform vec2 origin; uniform vec2 cell; uniform float slant; uniform float open; uniform float flash; uniform float hero;
uniform vec3 colors[${MAX_COLORS}]; uniform int amount;
float far(vec2 p) {
  float z = texture2D(depth, (origin + clamp(p, vec2(0.5), cell - 0.5)) / atlas).x * 2.0 - 1.0;
  return 20.0 / (100.1 - z * 99.9);
}
float bayer(vec2 p) {
  vec2 a = mod(floor(p), 2.0); vec2 b = mod(floor(p / 2.0), 2.0);
  return ((a.x + a.y * 2.0 - 4.0 * a.x * a.y + 2.0 * a.y) * 4.0 + (b.x + b.y * 2.0 - 4.0 * b.x * b.y + 2.0 * b.y)) / 16.0 - 0.45;
}
void main() {
  vec2 p = gl_FragCoord.xy - origin;
  vec4 texel = texture2D(image, gl_FragCoord.xy / atlas);
  float here = far(p);
  float near = min(min(far(p + vec2(1, 0)), far(p - vec2(1, 0))), min(far(p + vec2(0, 1)), far(p - vec2(0, 1))));
  if (hero > 0.5) {
    if (texel.a < 0.5) { if (near < 50.0) gl_FragColor = vec4(colors[0], 1.0); else discard; return; }
  } else {
    float left = floor(slant * p.y / cell.y);
    float right = left + cell.x - slant;
    if (p.x < left || p.x > right || abs(p.y - cell.y * 0.5) > cell.y * 0.5 * open) discard;
    if (p.x < left + 1.0 || p.x > right - 1.0 || p.y < 1.0 || p.y > cell.y - 1.0) { gl_FragColor = vec4(0.91, 0.94, 1.0, 1.0); return; }
  }
  vec3 color = pow(texel.rgb, vec3(1.0 / 2.2));
  if (hero < 0.5 && here - near > 0.35 + near * 0.12 && near < 24.0) color *= 0.55;
  color += bayer(gl_FragCoord.xy) * 0.04;
  vec3 best = colors[0]; float gap = 9.0;
  for (int i = 0; i < ${MAX_COLORS}; i++) {
    if (i >= amount) break;
    vec3 d = (colors[i] - color) * vec3(0.9, 1.2, 0.75);
    float g = dot(d, d);
    if (g < gap) { gap = g; best = colors[i]; }
  }
  gl_FragColor = vec4(mix(best, vec3(1.0), flash), 1.0);
}`;

// Desenha os planos e o herói num só canvas escondido, um ao lado do outro.
export class PlaneRenderer {
  static who = 'errante'; // o personagem de agora: quem aparece na base, na luta e nas telas. A seleção e os registros dizem o deles

  static async hero(who) {
    const three = await import('../vendor/three.js');
    setWho(who);
    return { three, hero: buildHero(three) };
  }

  static async create() {
    const three = await import('../vendor/three.js');
    setWho('errante'); // a abertura é sempre com ele
    return new PlaneRenderer(three);
  }

  // O herói num canvas, um quadro ao lado do outro. Desenha uma vez e desliga o 3D.
  // poses: { nome: quadros }. turn: para onde o corpo olha. close: só da cintura para cima.
  static async heroSheet({ poses = { walk: 8 }, turn = Math.PI - 0.55, cell = HERO_CELL, close = false, who = PlaneRenderer.who } = {}) {
    const { three, hero } = await PlaneRenderer.hero(who);
    hero.body.rotation.y = turn;
    if (close) {
      hero.camera.position.set(0, 1.62, 3.5);
      hero.camera.lookAt(0, 1.5, 0);
    }
    const painter = new PlaneRenderer(three, { planes: [], hero, heroCell: cell });
    painter.resize(1, 1, 0);
    const sheet = document.createElement('canvas');
    sheet.width = cell.width * Object.values(poses).reduce((total, frames) => total + frames, 0);
    sheet.height = cell.height;
    const context = sheet.getContext('2d');
    const start = {};
    let column = 0;
    for (const [pose, frames] of Object.entries(poses)) {
      start[pose] = column;
      for (let i = 0; i < frames; i++, column++) {
        painter.render(i / frames, pose);
        painter.copy(context, 0, column * cell.width, 0);
      }
    }
    painter.dispose();
    return { sheet, poses, start, ...cell };
  }

  // O personagem sozinho e vivo, para a tela de equipar. hold() troca o que ele tem na mão
  static async figure({ cell = { width: 116, height: 92 }, who = PlaneRenderer.who } = {}) {
    const { three, hero } = await PlaneRenderer.hero(who);
    hero.camera.position.set(0, 1.25, 6);
    hero.camera.lookAt(0, 1.12, 0);
    const painter = new PlaneRenderer(three, { planes: [], hero, heroCell: cell });
    painter.resize(1, 1, 0);
    painter.hold(null, null, false);
    return painter;
  }

  // A folha do personagem na luta, visto de cima e com as armas dele: uma linha por direção (e, se, s, sw, w, nw, n, ne).
  // Devolve { sheet, cell, columns: { pose: [primeira coluna, quantas] } }
  static async battleSheet(main, off, two, twin, who = PlaneRenderer.who) {
    const { three, hero } = await PlaneRenderer.hero(who);
    const { cell, tall, height, pitch, poses } = BATTLE;
    hero.camera.fov = 2 * Math.atan(tall / 40) * 180 / Math.PI;
    hero.camera.position.set(0, height + 20 * Math.sin(pitch), 20 * Math.cos(pitch));
    hero.camera.lookAt(0, height, 0);
    const painter = new PlaneRenderer(three, { planes: [], hero, heroCell: { width: cell, height: cell } });
    painter.resize(1, 1, 0);
    painter.hold(main, off, two, twin);
    const count = Object.values(poses).reduce((total, frames) => total + frames, 0);
    const sheet = document.createElement('canvas');
    Object.assign(sheet, { width: cell * count, height: cell * 8 });
    const context = sheet.getContext('2d');
    const columns = {};
    for (let way = 0; way < 8; way++) {
      hero.body.rotation.y = Math.PI * 1.5 - way * Math.PI / 4;
      let column = 0;
      for (const [pose, frames] of Object.entries(poses)) {
        columns[pose] = [column, frames];
        for (let i = 0; i < frames; i++, column++) {
          painter.render(pose === 'walk' ? i / frames : frames > 1 ? i / (frames - 1) : 0, `fight-${pose}`);
          painter.copy(context, 0, column * cell, way * cell);
        }
      }
      await new Promise((done) => setTimeout(done)); // não trava a partida enquanto desenha
    }
    painter.dispose();
    return { sheet, cell, columns };
  }

  // Quanto o personagem virou, a partir de estar de frente
  face(angle) {
    const { body, camera } = this.views.at(-1);
    body.rotation.y = Math.PI - angle;
    camera.position.x = Math.abs(this.pose) > 0.5 ? -Math.sin(angle) * 0.28 : 0; // com a arma apontada, o meio do quadro fica entre ele e o cano
  }

  // twin: as cores do irmão
  hold(main, off, two, twin = false) {
    const view = this.views.at(-1);
    this.pose = view.hold(main, off, two);
    view.tint(twin);
    const colors = new Map();
    for (const { pixels } of [main, off].filter(Boolean)) for (const rgb of pixels.values()) colors.set(rgb.join(), rgb);
    this.palettes[this.views.length - 1] = [...view.palette.map((color) => view.tintHex(color, twin)).map((hex) => [hex >> 16 & 255, hex >> 8 & 255, hex & 255]), ...colors.values()]
      .slice(0, MAX_COLORS).map((rgb) => new this.three.Vector3(...rgb.map((value) => value / 255)));
  }

  static async scenery() {
    const three = await import('../vendor/three.js');
    return new PlaneRenderer(three, { planes: buildScenery(three), hero: null });
  }

  static async stages() {
    const three = await import('../vendor/three.js');
    return new PlaneRenderer(three, { planes: buildStages(three), hero: null });
  }

  static camp(wide) { return PlaneRenderer.single(buildCamp, wide); }
  static training(wide) { return PlaneRenderer.single(buildTraining, wide); }

  static backdrop(index) { return PlaneRenderer.single(buildBackdrop, index); }

  // O lugar que fica atrás de uma tela: camp, beach, forge, vault ou gears
  static place(name) { return PlaneRenderer.single(buildPlace, name); }

  static fallen() { return PlaneRenderer.single(buildFallen); }
  static ending(name) { return PlaneRenderer.single(buildEnding, name); }

  // Uma foto de um lugar
  static async still(name, width, height) {
    const painter = await PlaneRenderer.place(name);
    painter.resize(width + 2, height + 2, 0);
    painter.render(1);
    const image = document.createElement('canvas');
    Object.assign(image, { width, height });
    painter.copy(image.getContext('2d'), 0, -1, -1);
    painter.dispose();
    return image;
  }

  // O fundo da tela de Status, desenhado uma vez só: { image, cables: [[x, y], ...] em pixels da imagem }
  static async twoWorlds(width, height) {
    const painter = await PlaneRenderer.single(buildTwoWorlds);
    painter.resize(width + 2, height + 2, 0); // a sobra esconde a moldura do plano
    painter.render(0);
    const image = document.createElement('canvas');
    Object.assign(image, { width, height });
    painter.copy(image.getContext('2d'), 0, -1, -1);
    const cables = painter.views[0].cables.map((points) => points.map((point) => { const { x, y } = painter.project(0, ...point); return [x - 1, y - 1]; }));
    painter.dispose();
    return { image, cables };
  }

  static async single(build, wide) {
    const { who } = PlaneRenderer;
    const three = await import('../vendor/three.js');
    setWho(who);
    const painter = new PlaneRenderer(three, { planes: [build(three, wide)], hero: null });
    painter.open = [1];
    return painter;
  }

  // Onde um ponto do mundo cai dentro da célula, em pixels e de cima para baixo
  project(index, x, y, z) {
    const { camera } = this.views[index];
    const { width, height } = this.cells[index];
    camera.updateMatrixWorld();
    const point = new this.three.Vector3(x, y, z).project(camera);
    return { x: (point.x + 1) / 2 * width, y: (1 - point.y) / 2 * height };
  }

  constructor(three, { planes, hero, heroCell = HERO_CELL } = buildPlanes(three)) {
    this.three = three;
    this.heroCell = heroCell;
    planes.forEach(bake);
    this.views = hero ? [...planes, hero] : planes;
    this.renderer = new three.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(1);
    this.renderer.autoClear = false;
    this.renderer.outputColorSpace = three.LinearSRGBColorSpace; // quem converte é o passo final
    this.renderer.setClearColor(0, 0);
    this.canvas = this.renderer.domElement;
    this.open = planes.map(() => 0);
    this.flash = planes.map(() => 0);

    this.uniforms = {
      image: { value: null }, depth: { value: null }, atlas: { value: new three.Vector2() }, origin: { value: new three.Vector2() },
      cell: { value: new three.Vector2() }, slant: { value: 0 }, open: { value: 0 }, flash: { value: 0 }, hero: { value: 0 },
      colors: { value: Array.from({ length: MAX_COLORS }, () => new three.Vector3()) }, amount: { value: 0 }
    };
    this.finalScene = new three.Scene();
    this.finalCamera = new three.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.finalScene.add(new three.Mesh(new three.PlaneGeometry(2, 2), new three.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: FRAGMENT, depthTest: false, depthWrite: false
    })));
    this.palettes = this.views.map(({ palette }) => palette.map((hex) => new three.Vector3((hex >> 16 & 255) / 255, (hex >> 8 & 255) / 255, (hex & 255) / 255)));
  }

  resize(width, height, slant) {
    const { three } = this;
    this.outlines?.clear();
    this.cell = { width, height, slant };
    this.cells = this.views.map((view, i) => view.hero
      ? { x: i * width, y: 0, ...this.heroCell } : { x: i * width, y: 0, width, height });
    const last = this.cells.at(-1);
    const total = { width: last.x + last.width, height: Math.max(height, last.height) };
    this.renderer.setSize(total.width, total.height, false);
    this.target?.dispose();
    this.target = new three.WebGLRenderTarget(total.width, total.height, {
      minFilter: three.NearestFilter, magFilter: three.NearestFilter, depthTexture: new three.DepthTexture(total.width, total.height)
    });
    this.uniforms.image.value = this.target.texture;
    this.uniforms.depth.value = this.target.depthTexture;
    this.uniforms.atlas.value.set(total.width, total.height);
    this.views.forEach(({ camera }, i) => {
      camera.aspect = this.cells[i].width / this.cells[i].height;
      camera.updateProjectionMatrix();
    });
    this.total = total;
  }

  render(time, pose) {
    const { renderer, target, uniforms } = this;
    renderer.setRenderTarget(target);
    renderer.setScissorTest(true);
    this.views.forEach((view, i) => {
      if (!view.hero && !this.open[i]) return;
      const { x, y, width, height } = this.cells[i];
      view.update(time, pose);
      target.viewport.set(x, y, width, height);
      target.scissor.set(x, y, width, height);
      target.scissorTest = true;
      renderer.setRenderTarget(target);
      renderer.setClearColor(0, 0); // o fundo do plano anterior fica guardado como cor de limpeza
      renderer.clear();
      renderer.render(view.scene, view.camera);
    });
    renderer.setRenderTarget(null);
    renderer.setScissor(0, 0, this.total.width, this.total.height);
    renderer.setClearColor(0, 0);
    renderer.clear();
    this.views.forEach((view, i) => {
      if (!view.hero && !this.open[i]) return;
      const { x, y, width, height } = this.cells[i];
      renderer.setViewport(x, y, width, height);
      renderer.setScissor(x, y, width, height);
      uniforms.origin.value.set(x, y);
      uniforms.cell.value.set(width, height);
      uniforms.slant.value = this.cell.slant;
      uniforms.open.value = this.open[i] ?? 1;
      uniforms.flash.value = this.flash[i] ?? 0;
      uniforms.hero.value = view.hero ? 1 : 0;
      uniforms.amount.value = this.palettes[i].length;
      this.palettes[i].forEach((color, n) => uniforms.colors.value[n].copy(color));
      renderer.render(this.finalScene, this.finalCamera);
    });
  }

  // Um canvas do tamanho da célula com a silhueta de um objeto do plano (view.shapes): beirada clara por dentro e escura por fora.
  // Desenha uma vez e guarda, até a tela mudar de tamanho.
  outline(index, name, color) {
    const { three, renderer } = this;
    const { width, height } = this.cells[index];
    const key = [index, name, color, width, height].join();
    this.outlines ??= new Map();
    if (this.outlines.has(key)) return this.outlines.get(key);
    const view = this.views[index];
    const scene = new three.Scene();
    scene.add(view.shapes[name]);
    scene.overrideMaterial = new three.MeshBasicMaterial({ color: 0xffffff });
    const target = new three.WebGLRenderTarget(width, height, { minFilter: three.NearestFilter, magFilter: three.NearestFilter });
    renderer.setRenderTarget(target);
    renderer.setScissorTest(false);
    renderer.setClearColor(0, 0);
    renderer.clear();
    renderer.render(scene, view.camera);
    const seen = new Uint8Array(width * height * 4);
    renderer.readRenderTargetPixels(target, 0, 0, width, height, seen);
    renderer.setRenderTarget(null);
    target.dispose();
    const solid = (x, y) => x >= 0 && y >= 0 && x < width && y < height && seen[((height - 1 - y) * width + x) * 4 + 3] > 127;
    const near = (x, y, reach) => { for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) if (Math.abs(dx) + Math.abs(dy) <= reach && solid(x + dx, y + dy)) return true; return false; };
    const sheet = document.createElement('canvas');
    Object.assign(sheet, { width, height });
    const context = sheet.getContext('2d');
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      if (solid(x, y) || !near(x, y, 2)) continue;
      context.fillStyle = near(x, y, 1) ? color : '#050507';
      context.fillRect(x, y, 1, 1);
    }
    this.outlines.set(key, sheet);
    return sheet;
  }

  // Copia uma célula para outro canvas. O WebGL conta de baixo para cima.
  copy(context, index, x, y, width, height) {
    const cell = this.cells[index];
    context.drawImage(this.canvas, cell.x, this.total.height - cell.height, cell.width, cell.height, x, y, width ?? cell.width, height ?? cell.height);
  }

  dispose() {
    this.target?.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
