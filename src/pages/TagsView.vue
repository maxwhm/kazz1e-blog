<script setup lang="ts">
// Python logo: two-tone blue/yellow Python brand mark (Python trademark belongs to the Python Software Foundation).
// PyTorch icon: from Simple Icons (https://simpleicons.org), licensed CC0 1.0 Universal; brand trademarks belong to their respective owners.
// Deep learning (neural network) and computer vision (eye) icons: original inline SVGs for this project.
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import Matter from 'matter-js';
import { useLanguage } from '../composables/useLanguage';
import { posts, site } from '../content/posts';

const PILL_HEIGHT = 44;
const MAX_FRAME_MS = 1000 / 30;
const SPAWN_X = [-72, 36, -18, 84, -48, 60, 12, -96];
const SPAWN_VX = [-1.1, 1.3, -0.8, 1.0];
const SPAWN_SPIN = [-0.04, 0.03, 0.05, -0.03];

const { t, lang } = useLanguage();

type TagIconName = 'python' | 'pytorch' | 'dl' | 'cv';

interface TagItem {
  label: string;
  icon?: TagIconName;
}

const ICON_BY_LABEL: Record<string, TagIconName> = {
  python: 'python',
  pytorch: 'pytorch',
  深度学习: 'dl',
  'deep learning': 'dl',
  计算机视觉: 'cv',
  'computer vision': 'cv',
};

const tags = computed<TagItem[]>(() => {
  const seen = new Set<string>();
  const result: TagItem[] = [];
  const add = (label: string): void => {
    if (seen.has(label)) {
      return;
    }
    seen.add(label);
    const icon = ICON_BY_LABEL[label.toLowerCase()];
    result.push(icon ? { label, icon } : { label });
  };
  for (const key of site.tags) {
    add(t(key));
  }
  for (const post of posts) {
    for (const tag of post.tags ?? []) {
      add(tag);
    }
  }
  return result;
});

interface PhysicsContext {
  eng: Matter.Engine;
  bodies: Matter.Body[];
  widths: number[];
  els: HTMLElement[];
  stageWidth: number;
  stageHeight: number;
}

interface DragState {
  pointerId: number;
  index: number;
  body: Matter.Body;
  el: HTMLElement;
  constraint: Matter.Constraint;
}

const DRAG_STIFFNESS = 0.35;
const DRAG_DAMPING = 0.08;
const DRAG_MAX_ANGULAR_SPEED = 1;
const MAX_RELEASE_SPEED = 25;

const stageEl = ref<HTMLElement | null>(null);
const pillEls = ref<HTMLElement[]>([]);

let engine: Matter.Engine | null = null;
let physics: PhysicsContext | null = null;
let drag: DragState | null = null;
let boundStage: HTMLElement | null = null;
let rafId: number | null = null;
let resizeTimer: number | null = null;
let disposed = false;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function setTransform(el: HTMLElement, x: number, y: number, angle: number): void {
  el.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad)`;
}

function layoutStatic(els: HTMLElement[], stageWidth: number, stageHeight: number): void {
  const gap = 10;
  const pad = 12;
  const maxRowWidth = Math.max(stageWidth - pad * 2, 0);
  const rows: { el: HTMLElement; w: number }[][] = [];
  let current: { el: HTMLElement; w: number }[] = [];
  let currentWidth = 0;

  for (const el of els) {
    const w = el.offsetWidth || PILL_HEIGHT;
    const nextWidth = current.length === 0 ? w : currentWidth + gap + w;
    if (current.length > 0 && nextWidth > maxRowWidth) {
      rows.push(current);
      current = [];
      currentWidth = 0;
    }
    current.push({ el, w });
    currentWidth = current.length === 1 ? w : currentWidth + gap + w;
  }
  if (current.length > 0) {
    rows.push(current);
  }

  rows.forEach((row, rowIndex) => {
    const rowWidth = row.reduce((sum, item) => sum + item.w, 0) + gap * (row.length - 1);
    let x = (stageWidth - rowWidth) / 2;
    const y = stageHeight - PILL_HEIGHT - rowIndex * (PILL_HEIGHT + 8);
    for (const item of row) {
      setTransform(item.el, x, y, 0);
      x += item.w + gap;
    }
  });
}

function discardDrag(): void {
  if (!drag) {
    return;
  }
  const { el, pointerId, constraint } = drag;
  drag = null;
  el.classList.remove('is-dragging');
  try {
    el.releasePointerCapture?.(pointerId);
  } catch {
    // Synthetic pointer events may not have an active capture.
  }
  const ctx = physics;
  if (ctx) {
    try {
      Matter.Composite.remove(ctx.eng.world, constraint);
    } catch {
      // World may already be cleared during rebuild/unmount.
    }
  }
}

function dragAnchor(event: PointerEvent, stage: HTMLElement, ctx: PhysicsContext): Matter.Vector {
  const rect = stage.getBoundingClientRect();
  const margin = PILL_HEIGHT / 2;
  return {
    x: clamp(event.clientX - rect.left, margin, Math.max(margin, ctx.stageWidth - margin)),
    y: clamp(event.clientY - rect.top, margin, Math.max(margin, ctx.stageHeight - margin)),
  };
}

function confineDraggedBody(
  body: Matter.Body,
  width: number,
  stageWidth: number,
  stageHeight: number,
): void {
  const cos = Math.abs(Math.cos(body.angle));
  const sin = Math.abs(Math.sin(body.angle));
  const halfW = width / 2;
  const halfH = PILL_HEIGHT / 2;
  const extentX = halfW * cos + halfH * sin;
  const extentY = halfW * sin + halfH * cos;
  let dx = 0;
  let dy = 0;
  if (body.position.x < extentX) {
    dx = extentX - body.position.x;
  } else if (body.position.x > stageWidth - extentX) {
    dx = stageWidth - extentX - body.position.x;
  }
  if (body.position.y < extentY) {
    dy = extentY - body.position.y;
  } else if (body.position.y > stageHeight - extentY) {
    dy = stageHeight - extentY - body.position.y;
  }
  if (dx === 0 && dy === 0) {
    return;
  }
  Matter.Body.translate(body, { x: dx, y: dy });
  Matter.Body.setVelocity(body, {
    x: dx === 0 ? body.velocity.x : 0,
    y: dy === 0 ? body.velocity.y : 0,
  });
}

function clearEngine(): void {
  discardDrag();
  physics = null;
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (engine) {
    Matter.Composite.clear(engine.world, false);
    Matter.Engine.clear(engine);
    engine = null;
  }
}

function startPhysics(els: HTMLElement[], stageWidth: number, stageHeight: number): void {
  const h = PILL_HEIGHT;
  const eng = Matter.Engine.create();
  eng.gravity.y = 1.2;
  engine = eng;

  const floor = Matter.Bodies.rectangle(stageWidth / 2, stageHeight + 4, stageWidth, 8, {
    isStatic: true,
    friction: 0.7,
    restitution: 0.2,
  });
  const leftWall = Matter.Bodies.rectangle(-25, stageHeight / 2, 50, stageHeight * 2, {
    isStatic: true,
  });
  const rightWall = Matter.Bodies.rectangle(stageWidth + 25, stageHeight / 2, 50, stageHeight * 2, {
    isStatic: true,
  });

  const bodies: Matter.Body[] = [];
  const widths: number[] = [];

  els.forEach((el, index) => {
    const w = parseFloat(window.getComputedStyle(el).width) || el.offsetWidth || h;
    const r = h / 2;
    const straight = Math.max(0, w - h);
    const parts = [
      Matter.Bodies.circle(-straight / 2, 0, r),
      Matter.Bodies.circle(straight / 2, 0, r),
      Matter.Bodies.rectangle(0, 0, Math.max(straight, 1), h),
    ];
    const body = Matter.Body.create({
      parts,
      restitution: 0.45,
      friction: 0.45,
      frictionStatic: 0.6,
      frictionAir: 0.001,
      density: 0.0012,
    });

    const minX = Math.min(w / 2 + 10, stageWidth / 2);
    const maxX = Math.max(stageWidth - w / 2 - 10, stageWidth / 2);
    const rawX = stageWidth / 2 + SPAWN_X[index % SPAWN_X.length];
    const spawnX = Math.min(Math.max(rawX, minX), maxX);
    const spawnY = -h - index * 28;

    Matter.Body.setPosition(body, { x: spawnX, y: spawnY });
    Matter.Body.setVelocity(body, { x: SPAWN_VX[index % SPAWN_VX.length], y: 0 });
    Matter.Body.setAngularVelocity(body, SPAWN_SPIN[index % SPAWN_SPIN.length]);

    bodies.push(body);
    widths.push(w);
  });

  Matter.Composite.add(eng.world, [floor, leftWall, rightWall, ...bodies]);
  physics = { eng, bodies, widths, els, stageWidth, stageHeight };

  const sync = (): void => {
    for (let i = 0; i < els.length; i += 1) {
      const body = bodies[i];
      const el = els[i];
      el.style.transform = `translate(${body.position.x - widths[i] / 2}px, ${
        body.position.y - h / 2
      }px) rotate(${body.angle}rad)`;
    }
  };

  sync();
  let last = performance.now();
  const tick = (now: number): void => {
    if (disposed || engine !== eng) {
      return;
    }
    const delta = Math.min(Math.max(now - last, 0), MAX_FRAME_MS);
    last = now;
    Matter.Engine.update(eng, delta);
    if (drag) {
      const draggedWidth = widths[drag.index];
      if (draggedWidth !== undefined) {
        confineDraggedBody(drag.body, draggedWidth, stageWidth, stageHeight);
      }
    }
    sync();
    rafId = window.requestAnimationFrame(tick);
  };
  rafId = window.requestAnimationFrame(tick);
}

function onPointerDown(event: PointerEvent): void {
  const ctx = physics;
  const stage = stageEl.value;
  if (!ctx || !stage || drag || prefersReducedMotion()) {
    return;
  }
  const target = event.target as Element | null;
  const el = target?.closest<HTMLElement>('.tag-pill');
  if (!el) {
    return;
  }
  const index = ctx.els.indexOf(el);
  if (index < 0) {
    return;
  }
  const body = ctx.bodies[index];
  if (!body) {
    return;
  }
  const anchor = dragAnchor(event, stage, ctx);
  // Constraint.create initializes angleB from bodyB.angle, keeping the grab point fixed on the pill.
  const constraint = Matter.Constraint.create({
    pointA: { x: anchor.x, y: anchor.y },
    bodyB: body,
    pointB: { x: anchor.x - body.position.x, y: anchor.y - body.position.y },
    length: 0,
    stiffness: DRAG_STIFFNESS,
    damping: DRAG_DAMPING,
  });
  Matter.Composite.add(ctx.eng.world, constraint);
  drag = {
    pointerId: event.pointerId,
    index,
    body,
    el,
    constraint,
  };
  event.preventDefault();
  Matter.Body.setVelocity(body, { x: 0, y: 0 });
  Matter.Body.setAngularVelocity(body, 0);
  try {
    el.setPointerCapture?.(event.pointerId);
  } catch {
    // Synthetic pointer events may not support pointer capture.
  }
  el.classList.add('is-dragging');
}

function onPointerMove(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) {
    return;
  }
  const ctx = physics;
  const stage = stageEl.value;
  if (!ctx || !stage) {
    return;
  }
  const anchor = dragAnchor(event, stage, ctx);
  drag.constraint.pointA = { x: anchor.x, y: anchor.y };
}

function onPointerUp(event: PointerEvent): void {
  if (!drag || event.pointerId !== drag.pointerId) {
    return;
  }
  const { body, el, pointerId, constraint } = drag;
  drag = null;
  el.classList.remove('is-dragging');
  try {
    el.releasePointerCapture?.(pointerId);
  } catch {
    // Synthetic pointer events may not support pointer capture.
  }
  const ctx = physics;
  if (ctx) {
    try {
      Matter.Composite.remove(ctx.eng.world, constraint);
    } catch {
      // World may already be cleared during rebuild/unmount.
    }
  }
  const speed = Math.hypot(body.velocity.x, body.velocity.y);
  if (speed > MAX_RELEASE_SPEED) {
    const scale = MAX_RELEASE_SPEED / speed;
    Matter.Body.setVelocity(body, {
      x: body.velocity.x * scale,
      y: body.velocity.y * scale,
    });
  }
  if (Math.abs(body.angularVelocity) > DRAG_MAX_ANGULAR_SPEED) {
    Matter.Body.setAngularVelocity(
      body,
      Math.sign(body.angularVelocity) * DRAG_MAX_ANGULAR_SPEED,
    );
  }
}

function rebuild(): void {
  clearEngine();
  if (disposed) {
    return;
  }
  const stage = stageEl.value;
  if (!stage) {
    return;
  }
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (width <= 0 || height <= 0) {
    return;
  }
  const els = Array.from(stage.querySelectorAll<HTMLElement>('.tag-pill'));
  pillEls.value = els;
  if (els.length === 0) {
    return;
  }

  if (prefersReducedMotion()) {
    layoutStatic(els, width, height);
    return;
  }
  startPhysics(els, width, height);
}

function handleResize(): void {
  if (resizeTimer !== null) {
    window.clearTimeout(resizeTimer);
  }
  resizeTimer = window.setTimeout(() => {
    resizeTimer = null;
    rebuild();
  }, 150);
}

watch(lang, async () => {
  await nextTick();
  rebuild();
});

onMounted(() => {
  rebuild();
  boundStage = stageEl.value;
  boundStage?.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  disposed = true;
  boundStage?.removeEventListener('pointerdown', onPointerDown);
  boundStage = null;
  window.removeEventListener('pointermove', onPointerMove);
  window.removeEventListener('pointerup', onPointerUp);
  window.removeEventListener('pointercancel', onPointerUp);
  window.removeEventListener('resize', handleResize);
  if (resizeTimer !== null) {
    window.clearTimeout(resizeTimer);
    resizeTimer = null;
  }
  clearEngine();
});
</script>

<template>
  <div class="tags-page">
    <h1 class="page-title">{{ t('tags.title') }}</h1>
    <section ref="stageEl" class="tags-stage" role="region" :aria-label="t('tags.title')">
      <span v-for="tag in tags" :key="tag.label" class="tag-pill" ref="pillEls">
        <svg
          v-if="tag.icon === 'python'"
          class="tag-icon tag-icon--python"
          viewBox="0 0 110 110"
          aria-hidden="true"
        >
          <path
            fill="#4b8bbe"
            d="M54.7 4.9c-25.2 0-23.6 10.9-23.6 10.9l.1 11.4h24v3.5H21.9S4.4 28.6 4.4 54.1c0 25.5 15.2 24.6 15.2 24.6h9.1V65.4s-.5-15.2 15-15.2h25.8s14.5.2 14.5-14V19.8S86.2 4.9 54.7 4.9zM41.5 11.1c2.6 0 4.7 2.1 4.7 4.7s-2.1 4.7-4.7 4.7-4.7-2.1-4.7-4.7 2.1-4.7 4.7-4.7z"
          />
          <path
            fill="#ffd43b"
            d="M55.3 105.1c25.2 0 23.6-10.9 23.6-10.9l-.1-11.4h-24V79.3h33.3s17.5 1.9 17.5-23.6c0-25.5-15.2-24.6-15.2-24.6h-9.1v13.3s.5 15.2-15 15.2H40.4s-14.5-.2-14.5 14v21.7s-2.2 14.7 29.4 14.7zm13.2-6.2c-2.6 0-4.7-2.1-4.7-4.7s2.1-4.7 4.7-4.7 4.7 2.1 4.7 4.7-2.1 4.7-4.7 4.7z"
          />
        </svg>
        <svg
          v-else-if="tag.icon === 'pytorch'"
          class="tag-icon tag-icon--pytorch"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M12.005 0L4.952 7.053a9.865 9.865 0 000 14.022 9.866 9.866 0 0014.022 0c3.984-3.9 3.986-10.205.085-14.023l-1.744 1.743c2.904 2.905 2.904 7.634 0 10.538s-7.634 2.904-10.538 0-2.904-7.634 0-10.538l4.647-4.646.582-.665zm3.568 3.899a1.327 1.327 0 00-1.327 1.327 1.327 1.327 0 001.327 1.328A1.327 1.327 0 0016.9 5.226 1.327 1.327 0 0015.573 3.9z"
          />
        </svg>
        <svg
          v-else-if="tag.icon === 'dl'"
          class="tag-icon tag-icon--dl"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path
              d="M5 7l7-2M5 7l7 5M5 17l7-5M5 17l7 2M12 5l7 4M12 12l7-3M12 12l7 3M12 19l7-4"
            />
          </g>
          <g fill="currentColor">
            <circle cx="5" cy="7" r="1.8" />
            <circle cx="5" cy="17" r="1.8" />
            <circle cx="12" cy="5" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="12" cy="19" r="1.8" />
            <circle cx="19" cy="9" r="1.8" />
            <circle cx="19" cy="15" r="1.8" />
          </g>
        </svg>
        <svg
          v-else-if="tag.icon === 'cv'"
          class="tag-icon tag-icon--cv"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linejoin="round"
          />
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </svg>
        <span>{{ tag.label }}</span>
      </span>
    </section>
  </div>
</template>

<style scoped>
.tags-page {
  display: flex;
  flex-direction: column;
}

.page-title {
  margin-bottom: 0;
}

.tags-stage {
  position: relative;
  width: 100%;
  height: calc(100vh - 218px);
  min-height: 300px;
  margin: 0;
  overflow: hidden;
}

:global(main.container:has(.tags-stage)) {
  min-height: 0;
  padding-bottom: 0;
}

.tag-pill {
  position: absolute;
  top: 0;
  left: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  background: var(--bg-elev);
  border: 1px solid var(--border);
  color: var(--text-strong);
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  box-sizing: border-box;
  transform-origin: center;
  will-change: transform;
  user-select: none;
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
}

.tag-pill.is-dragging {
  cursor: grabbing;
  z-index: 5;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.3);
}

.tag-icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  display: block;
}

.tag-icon--pytorch {
  color: #ee4c2c;
}

.tag-icon--dl {
  color: #a882ff;
}

.tag-icon--cv {
  color: #4dd0e1;
}

html[data-theme='light'] .tag-pill {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

@media (max-width: 640px) {
  .tags-stage {
    height: calc(100vh - 189px);
    min-height: 280px;
  }

  .tag-pill {
    padding: 0 14px;
    gap: 6px;
    font-size: 13px;
  }

  .tag-icon {
    width: 16px;
    height: 16px;
  }
}
</style>
