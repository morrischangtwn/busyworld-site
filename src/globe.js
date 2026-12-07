// Shared 3D globe used by the website and the episode animations.
import * as THREE from 'three';
import { feature } from 'topojson-client';
import { latLonToVec3 } from './geo.js';

export const BRAND = {
  blue: '#02A7E8', yellow: '#FFDF2B', yellowZh: '#FFFD47', purple: '#9A3AF7', red: '#E21226',
  ocean: '#0B2456', land: '#1C8FD6', border: '#7FD3FF', space: '#050B1E'
};
export const R = 1;
// Map colours for the dark (default) and light site themes.
export const PALETTES = {
  dark: { ocean: [BRAND.ocean, '#0A1E4A'], land: BRAND.land, border: BRAND.border, grid: 'rgba(127,211,255,0.10)', atmo: '#4FC3FF' },
  light: { ocean: ['#FFFFFF', '#E6F4FF'], land: '#3DB2EE', border: '#FFFFFF', grid: 'rgba(2,120,190,0.10)', atmo: '#7CC8F5' }
};

// Paint an equirectangular map texture from world-atlas topojson.
export function paintMapTexture(topo, { width = 4096, highlight = {}, palette = PALETTES.dark } = {}) {
  const h = width / 2, cv = document.createElement('canvas');
  cv.width = width; cv.height = h;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, palette.ocean[1]); g.addColorStop(0.5, palette.ocean[0]); g.addColorStop(1, palette.ocean[1]);
  x.fillStyle = g; x.fillRect(0, 0, width, h);
  // graticule
  x.strokeStyle = palette.grid; x.lineWidth = width / 2048;
  for (let lon = -180; lon <= 180; lon += 15) { const px = (lon + 180) / 360 * width; x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h); x.stroke(); }
  for (let lat = -75; lat <= 75; lat += 15) { const py = (90 - lat) / 180 * h; x.beginPath(); x.moveTo(0, py); x.lineTo(width, py); x.stroke(); }
  const P = ([lo, la]) => [(lo + 180) / 360 * width, (90 - la) / 180 * h];
  const feats = feature(topo, topo.objects.countries).features;
  for (const f of feats) {
    const geom = f.geometry; if (!geom) continue;
    const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
    x.beginPath();
    for (const poly of polys) for (const ring of poly) {
      let prev = null;
      ring.forEach((pt, i) => { const [px, py] = P(pt); (i && Math.abs(pt[0] - prev) < 180) ? x.lineTo(px, py) : x.moveTo(px, py); prev = pt[0]; });
    }
    const hi = highlight[f.id];
    x.fillStyle = hi || palette.land; x.fill('evenodd');
    x.strokeStyle = hi ? '#FFFFFF' : palette.border; x.globalAlpha = hi ? 1 : (palette === PALETTES.light ? 0.9 : 0.55); x.lineWidth = (hi ? 3 : 1.2) * width / 4096; x.stroke(); x.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

function atmosphere() {
  const mat = new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color('#4FC3FF') } },
    vertexShader: `varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vP=mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 c; varying vec3 vN; varying vec3 vP; void main(){ float i=pow(clamp(0.62-dot(vN,vec3(0.,0.,1.)),0.,1.),3.0)*2.4; gl_FragColor=vec4(c,i); }`,
    side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
  });
  return new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 64, 64), mat);
}

export function stars(n = 1800, seed = 7) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, t = rnd() * Math.PI * 2, r = 30 + rnd() * 20, q = Math.sqrt(1 - u * u); pos.set([r * q * Math.cos(t), r * u, r * q * Math.sin(t)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfd8ff, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false }));
}

export function createGlobe(topo, opts = {}) {
  const group = new THREE.Group();
  const tex = paintMapTexture(topo, opts);
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 128), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.05 }));
  const atmo = atmosphere();
  group.add(sphere, atmo);
  return {
    group, sphere, texture: tex,
    repaint(h) { sphere.material.map = paintMapTexture(topo, { ...opts, highlight: h }); sphere.material.needsUpdate = true; },
    setPalette(name) {
      const palette = PALETTES[name] || PALETTES.dark; opts = { ...opts, palette };
      sphere.material.map?.dispose(); sphere.material.map = paintMapTexture(topo, opts); sphere.material.needsUpdate = true;
      atmo.material.uniforms.c.value.set(palette.atmo);
    }
  };
}

export function lights(scene) {
  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(-3, 2, 5); scene.add(d);
  return d;
}

// A pin = glowing beam + head. Height grows with episode count.
export function makePin(lat, lon, count = 1, color = BRAND.yellow) {
  const grp = new THREE.Group();
  const h = 0.035 + Math.min(0.11, Math.sqrt(count) * 0.022);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, h, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }));
  beam.position.y = h / 2;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.014 + Math.min(0.014, count * 0.001), 20, 20), new THREE.MeshBasicMaterial({ color }));
  head.position.y = h;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.016, 0.022, 32), new THREE.MeshBasicMaterial({ color: BRAND.blue, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002;
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = h;
  grp.add(beam, head, ring, hit);
  const p = latLonToVec3(lat, lon, R, THREE);
  grp.position.copy(p);
  grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.clone().normalize());
  grp.userData = { head, ring, hit, beam, h };
  return grp;
}

// Camera position that looks at a lat/lon from a given distance.
export function cameraFor(lat, lon, dist) { return latLonToVec3(lat, lon, dist, THREE); }
