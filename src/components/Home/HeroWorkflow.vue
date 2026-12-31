<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import workflowSvg from '../../assets/workflow-hero.svg';

const FADE_DISTANCE = 160;

/** Sticky hero: heading plus the animated workflow, blended into the page. Fades as the page scrolls over it. */
const hero = ref<HTMLElement | null>(null);
let frame = 0;

const update = (): void => {
  frame = 0;
  const p = Math.min(1, Math.max(0, window.scrollY / FADE_DISTANCE));
  if (hero.value) { hero.value.style.setProperty('--hero-fade', String(1 - p)); }
};
const onScroll = (): void => { if (!frame) { frame = requestAnimationFrame(update); } };

onMounted(() => {
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  if (frame) { cancelAnimationFrame(frame); }
});
</script>

<template>
  <section ref="hero" class="hero" aria-labelledby="hero-title">
    <div class="hero-ambient" aria-hidden="true" />
    <div class="hero-inner">
      <h1 id="hero-title" class="hero-title">From ideas to intelligent workflows</h1>
      <p class="hero-sub">Connect steps, add intelligence, and let your workflow do the rest.</p>
      <div class="hero-scroll">
        <img class="hero-art" :src="workflowSvg" :width="1490" :height="344" alt="Animated workflow: Trigger, AI Analyze and Decision lead to Auto action or Manual review, then Complete.">
      </div>
    </div>
  </section>
</template>
