import { Component, effect, ElementRef, inject, input, NgZone, OnDestroy, signal, untracked, viewChild } from '@angular/core';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Layout, RoomKind } from '../core/models';
import { TPipe } from '../core/pipes';
import { fileUrl, rooms } from '../core/util';

type Mode = 'orbit' | 'walk';
interface Scene3D { setMode(m: Mode): void; hold(k: string, on: boolean): void; dispose(): void }

const FLOOR_COLOR: Record<RoomKind, number> = {
  liv: 0xb38b5d, bed: 0xa47c55, kit: 0xd8d2c4, bath: 0xc9d3d6, wc: 0xc9d3d6, hall: 0xbfa27a, shop: 0xd6d0c4, store: 0x8f897d,
};
const H = 2.8; // ceiling height, m
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * 3D tour of one layout. Uses the uploaded GLB model when there is one,
 * otherwise builds walls, windows, doors and furniture from the room list.
 * Dollhouse = orbit from above; Walk = first person at eye height.
 */
@Component({
  selector: 'app-viewer3d',
  standalone: true,
  imports: [TPipe],
  template: `
    <div class="row">
      <h3 style="margin: 0">{{ 't3d' | t }}</h3>
      <div class="seg" role="group">
        <button type="button" [attr.aria-pressed]="mode() === 'orbit'" (click)="mode.set('orbit')">{{ 'doll' | t }}</button>
        <button type="button" [attr.aria-pressed]="mode() === 'walk'" (click)="mode.set('walk')">{{ 'walk' | t }}</button>
      </div>
    </div>
    <div class="v3" #host>
      @if (mode() === 'walk') {
        <div class="wk">
          <span></span><button type="button" aria-label="Forward" (pointerdown)="hold('f', true, $event)" (pointerup)="hold('f', false)" (pointerleave)="hold('f', false)"><svg viewBox="0 0 24 24"><path d="M4 15 L12 7 L20 15" /></svg></button><span></span>
          <button type="button" aria-label="Turn left" (pointerdown)="hold('l', true, $event)" (pointerup)="hold('l', false)" (pointerleave)="hold('l', false)"><svg viewBox="0 0 24 24"><path d="M15 4 L7 12 L15 20" /></svg></button>
          <button type="button" aria-label="Back" (pointerdown)="hold('b', true, $event)" (pointerup)="hold('b', false)" (pointerleave)="hold('b', false)"><svg viewBox="0 0 24 24"><path d="M4 9 L12 17 L20 9" /></svg></button>
          <button type="button" aria-label="Turn right" (pointerdown)="hold('r', true, $event)" (pointerup)="hold('r', false)" (pointerleave)="hold('r', false)"><svg viewBox="0 0 24 24"><path d="M9 4 L17 12 L9 20" /></svg></button>
        </div>
      }
      @if (failed()) { <p class="msg mu sm">{{ 'no3d' | t }}</p> }
    </div>
    <p class="sm mu">{{ (mode() === 'walk' ? 'walkHint' : 'orbHint') | t }}</p>
    @if (modelErr()) { <p class="sm err">{{ 'modelErr' | t }}</p> }
  `,
  styles: `
    .v3 { position: relative; height: clamp(300px, 55vh, 480px); overflow: hidden; background: var(--sky); margin-top: 12px; }
    .v3 ::ng-deep canvas { position: absolute; inset: 0; width: 100% !important; height: 100% !important; touch-action: none; display: block; cursor: grab; }
    .wk { position: absolute; right: 12px; bottom: 12px; z-index: 2; display: grid; grid-template-columns: repeat(3, 48px); gap: 3px; }
    .wk button { height: 48px; padding: 13px; border-radius: 3px; border: 0; background: #fff; touch-action: none; cursor: pointer; }
    .wk svg { display: block; width: 100%; height: 100%; } .wk path { fill: none; stroke: var(--ink); stroke-width: 2.5; }
    .msg { position: absolute; inset: auto 0 0 0; padding: 16px; margin: 0; }
    .seg { display: flex; gap: 20px; }
    .seg button { border: 0; border-bottom: 3px solid transparent; background: none; min-height: 44px; padding: 0; cursor: pointer; color: var(--mu); }
    .seg button[aria-pressed=true] { border-color: var(--wine); color: var(--ink); font-weight: 500; }
  `,
})
export class Viewer3dComponent implements OnDestroy {
  readonly layout = input.required<Layout>();
  readonly mode = signal<Mode>('orbit');
  readonly failed = signal(false);
  readonly modelErr = signal(false);

  private readonly host = viewChild<ElementRef<HTMLDivElement>>('host');
  private readonly zone = inject(NgZone);
  private scene?: Scene3D;

  constructor() {
    effect(() => {
      const el = this.host()?.nativeElement;
      const layout = this.layout();
      if (!el) return;
      untracked(() => {
        this.scene?.dispose();
        this.modelErr.set(false);
        this.scene = this.zone.runOutsideAngular(() => this.build(el, layout));
        this.scene?.setMode(this.mode());
      });
    });
    effect(() => {
      const m = this.mode();
      untracked(() => this.scene?.setMode(m));
    });
  }

  hold(k: string, on: boolean, e?: Event) {
    e?.preventDefault();
    this.scene?.hold(k, on);
  }

  ngOnDestroy() {
    this.scene?.dispose();
  }

  private build(el: HTMLDivElement, L: Layout): Scene3D | undefined {
    let rd: THREE.WebGLRenderer;
    try {
      rd = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      this.zone.run(() => this.failed.set(true));
      return undefined;
    }
    rd.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    el.prepend(rd.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcfe3ea);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9b2a6, 2.2));
    const sun = new THREE.DirectionalLight(0xfff0dd, 1.6);
    sun.position.set(6, 12, -9);
    scene.add(sun);
    const cam = new THREE.PerspectiveCamera(45, 1, 0.05, 200);
    cam.rotation.order = 'YXZ';

    // ---- procedural model ---------------------------------------------------
    const W = L.width, D = L.depthTop + L.depthBottom, ox = -W / 2, oz = -D / 2;
    const proc = new THREE.Group();
    scene.add(proc);
    const mats = new Map<number, THREE.MeshStandardMaterial>();
    const M = (c: number) => mats.get(c) ?? mats.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })).get(c)!;
    const glass = new THREE.MeshStandardMaterial({ color: 0xa9cfe0, transparent: true, opacity: 0.3, roughness: 0.1 });
    const wallM = M(0xf1ede4), extM = M(0xe9cf94);
    const box = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z);
      proc.add(b);
    };
    const R = rooms(L);
    box(W + 0.6, 0.3, D + 0.6, 0, -0.18, 0, M(0xc8cccb));
    for (const r of R) {
      const x0 = ox + r.x, z0 = oz + r.y, cx = x0 + r.w / 2, cz = z0 + r.d / 2, zb = z0 + r.d;
      const white = M(0xece7dd), dark = M(0x3b3630), wood = M(0xb9834a);
      box(r.w, 0.04, r.d, cx, 0, cz, M(FLOOR_COLOR[r.k]));
      if (r.k === 'bed') {
        box(1.6, 0.45, 2, cx, 0.25, zb - 1.15, white); box(1.7, 1, 0.08, cx, 0.5, zb - 0.12, dark); box(1.4, 0.12, 0.4, cx, 0.52, zb - 0.45, M(0xffffff));
      } else if (r.k === 'liv') {
        const w = Math.min(2.4, r.w - 1);
        box(w, 0.42, 0.9, cx, 0.25, zb - 0.65, dark); box(w, 0.5, 0.2, cx, 0.55, zb - 0.22, dark);
        box(1, 0.35, 0.6, cx, 0.2, cz, wood); box(Math.min(2.6, r.w - 0.8), 0.01, 1.8, cx, 0.03, cz - 0.2, M(0x7a1f35));
      } else if (r.k === 'kit') {
        const w = Math.min(r.w - 0.3, 3.2);
        box(w, 0.9, 0.6, cx, 0.45, zb - 0.38, white); box(w, 0.04, 0.62, cx, 0.92, zb - 0.38, dark);
      } else if (r.k === 'bath') {
        box(0.75, 0.55, 1.6, x0 + 0.5, 0.28, cz, white); box(0.55, 0.85, 0.42, x0 + r.w - 0.45, 0.43, zb - 0.3, white);
      } else if (r.k === 'wc') {
        box(0.4, 0.42, 0.6, cx, 0.21, zb - 0.4, white);
      } else if (r.k === 'shop') {
        for (let i = 1; i <= 3; i++) box(1.6, 0.9, 0.8, x0 + (r.w * i) / 4, 0.45, cz, wood);
      } else if (r.k === 'store') {
        box(r.w - 0.4, 1.8, 0.5, cx, 0.9, zb - 0.38, dark);
      }
    }
    // Walls from a 0.5 m grid: a wall wherever two neighbouring cells belong to different rooms.
    const seg = (horiz: boolean, line: number, a0: number, a1: number, ext: boolean, front: boolean) => {
      const len = a1 - a0;
      if (len <= 0.01) return;
      const th = ext ? 0.2 : 0.1, mid = (a0 + a1) / 2, l2 = len + (ext ? th : 0);
      const put = (y0: number, y1: number, m: THREE.Material) => {
        const h = y1 - y0;
        if (horiz) box(l2, h, th, ox + mid, y0 + h / 2, oz + line, m);
        else box(th, h, l2, ox + line, y0 + h / 2, oz + mid, m);
      };
      if (front) { put(0, 0.9, extM); put(2.4, H, extM); put(0.9, 2.4, glass); } else put(0, H, ext ? extM : wallM);
    };
    const emit = (horiz: boolean, line: number, a0: number, a1: number, a: number, b: number) => {
      const ext = a < 0 || b < 0;
      const door = (!ext && a1 - a0 >= 1.5) || (ext && horiz && line === D && a >= 0 && R[a].k === 'hall');
      if (door) {
        const dm = (a0 + a1) / 2, th = ext ? 0.2 : 0.1, m = ext ? extM : wallM;
        seg(horiz, line, a0, dm - 0.45, ext, false);
        seg(horiz, line, dm + 0.45, a1, ext, false);
        if (horiz) box(0.9, 0.4, th, ox + dm, 2.6, oz + line, m); else box(th, 0.4, 0.9, ox + line, 2.6, oz + dm, m);
      } else seg(horiz, line, a0, a1, ext, horiz && line === 0);
    };
    const c = 0.5, nx = Math.round(W / c), nz = Math.round(D / c);
    const grid: number[][] = [];
    for (let j = 0; j < nz; j++) {
      grid[j] = [];
      for (let i = 0; i < nx; i++) {
        const x = i * c + c / 2, z = j * c + c / 2;
        grid[j][i] = R.findIndex((r) => x > r.x && x < r.x + r.w && z > r.y && z < r.y + r.d);
      }
    }
    const at = (i: number, j: number) => (i < 0 || j < 0 || i >= nx || j >= nz ? -1 : grid[j][i]);
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i < nx;) {
        const a = at(i, j - 1), b = at(i, j);
        if (a === b) { i++; continue; }
        let k = i;
        while (k < nx && at(k, j - 1) === a && at(k, j) === b) k++;
        emit(true, j * c, i * c, k * c, a, b);
        i = k;
      }
    }
    for (let i = 0; i <= nx; i++) {
      for (let j = 0; j < nz;) {
        const a = at(i - 1, j), b = at(i, j);
        if (a === b) { j++; continue; }
        let k = j;
        while (k < nz && at(i - 1, k) === a && at(i, k) === b) k++;
        emit(false, i * c, j * c, k * c, a, b);
        j = k;
      }
    }
    if (L.balcony) {
      const lv = R.find((r) => r.k === 'liv') ?? R[0];
      const bw = Math.min(W * 0.7, L.balcony / 1.6), cx = clamp(ox + lv.x + lv.w / 2, ox + bw / 2, ox + W - bw / 2), bz = oz - 0.8;
      box(bw, 0.12, 1.6, cx, -0.06, bz, M(0x8a8378));
      box(bw, 1, 0.04, cx, 0.5, oz - 1.6, glass); box(0.04, 1, 1.6, cx - bw / 2, 0.5, bz, glass); box(0.04, 1, 1.6, cx + bw / 2, 0.5, bz, glass);
    }

    // ---- camera state -------------------------------------------------------
    let mode: Mode = 'orbit';
    let bw = W, bd = D;
    let th = Math.PI * 0.82, ph = 0.9, rad = Math.max(W, D) * 1.25, yaw = 0, pit = -0.05;
    const start = R.find((r) => r.k === 'liv' || r.k === 'shop') ?? R[0];
    let px = ox + start.x + start.w / 2, pz = oz + start.y + start.d / 2;

    // ---- uploaded GLB replaces the generated model -----------------------------
    const url = fileUrl(L.modelUrl);
    if (url) {
      new GLTFLoader().load(
        url,
        (gltf) => {
          if (disposed) return;
          const model = gltf.scene;
          const bb = new THREE.Box3().setFromObject(model), size = bb.getSize(new THREE.Vector3()), center = bb.getCenter(new THREE.Vector3());
          model.position.set(-center.x, -bb.min.y, -center.z);
          scene.remove(proc);
          scene.add(model);
          bw = size.x; bd = size.z; rad = Math.max(bw, bd) * 1.25; px = 0; pz = 0;
        },
        undefined,
        () => this.zone.run(() => this.modelErr.set(true)),
      );
    }

    // ---- input ------------------------------------------------------------
    const cv = rd.domElement, pts = new Map<number, [number, number]>(), keys: Record<string, boolean> = {}, held: Record<string, boolean> = {};
    let pinch = 0;
    const zoom = (k: number) => { if (mode === 'orbit') rad = clamp(rad * k, 3, 45); };
    const down = (e: PointerEvent) => { try { cv.setPointerCapture(e.pointerId); } catch { /* ignore */ } pts.set(e.pointerId, [e.clientX, e.clientY]); };
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1];
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size > 1) {
        const [A, B] = [...pts.values()], d = Math.hypot(A[0] - B[0], A[1] - B[1]);
        if (pinch) zoom(pinch / d);
        pinch = d;
        return;
      }
      if (mode === 'orbit') { th -= dx * 0.008; ph = clamp(ph - dy * 0.008, 0.15, 1.45); }
      else { yaw -= dx * 0.005; pit = clamp(pit - dy * 0.005, -1, 1); }
    };
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); pinch = 0; };
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); };
    const typing = (e: KeyboardEvent) => /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName ?? '');
    const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];
    const kd = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (mode !== 'walk' || typing(e) || !MOVE_KEYS.includes(k)) return;
      keys[k] = true;
      e.preventDefault();
    };
    const ku = (e: KeyboardEvent) => { keys[e.key.toLowerCase()] = false; };
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);

    // ---- loop -------------------------------------------------------------
    let raf = 0, disposed = false;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (mode === 'walk') {
        const f = (keys['w'] || keys['arrowup'] || held['f'] ? 1 : 0) - (keys['s'] || keys['arrowdown'] || held['b'] ? 1 : 0);
        const s = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0);
        const turn = (keys['arrowleft'] || held['l'] ? 1 : 0) - (keys['arrowright'] || held['r'] ? 1 : 0);
        yaw += turn * 0.03;
        px = clamp(px + (-Math.sin(yaw) * f + Math.cos(yaw) * s) * 0.045, -bw / 2 + 0.3, bw / 2 - 0.3);
        pz = clamp(pz + (-Math.cos(yaw) * f - Math.sin(yaw) * s) * 0.045, -bd / 2 + 0.3, bd / 2 - 0.3);
        cam.position.set(px, 1.6, pz);
        cam.rotation.set(pit, yaw, 0);
      } else {
        cam.position.set(rad * Math.sin(ph) * Math.sin(th), rad * Math.cos(ph) + 0.6, rad * Math.sin(ph) * Math.cos(th));
        cam.lookAt(0, 0.6, 0);
      }
      rd.render(scene, cam);
    };
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      rd.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    fit();
    tick();

    return {
      setMode: (m) => { mode = m; cam.fov = m === 'walk' ? 70 : 45; cam.updateProjectionMatrix(); },
      hold: (k, on) => { held[k] = on; },
      dispose: () => {
        disposed = true;
        cancelAnimationFrame(raf);
        ro.disconnect();
        window.removeEventListener('keydown', kd);
        window.removeEventListener('keyup', ku);
        scene.traverse((o) => {
          const mesh = o as THREE.Mesh;
          mesh.geometry?.dispose();
          const m = mesh.material as THREE.Material | THREE.Material[] | undefined;
          (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose());
        });
        proc.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
        mats.forEach((m) => m.dispose());
        glass.dispose();
        rd.dispose();
        cv.remove();
      },
    };
  }
}
