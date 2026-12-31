<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { isGeneratedId } from '../../services/store';
import TemplateIcon from './TemplateIcon.vue';

const props = defineProps<{ id: string; icon?: string; title: string; description?: string; badge?: string; meta?: string; action: string; deletable?: boolean }>();
const emit = defineEmits<{ (e: 'delete'): void }>();
const router = useRouter();
const open = (): void => { router.push('/build/' + props.id); };
</script>

<template>
  <article :class="['gallery-card', { 'gallery-card--generated': isGeneratedId(id) }]">
    <button v-if="deletable" type="button" class="card-delete e-btn e-flat e-small" :title="'Delete ' + title" :aria-label="'Delete ' + title" @click="emit('delete')"><span class="e-icons e-trash" aria-hidden="true" /></button>
    <div class="card-top">
      <span :class="'card-icon card-icon--' + (icon || id)" aria-hidden="true"><TemplateIcon :id="icon || id" /></span>
      <span v-if="badge" :class="['card-badge', { 'card-badge--ai': badge === 'AI-powered' }]">{{ badge }}</span>
    </div>
    <h3 class="card-title">{{ title }}</h3>
    <p v-if="description" class="card-text">{{ description }}</p>
    <p v-if="meta" class="card-meta">{{ meta }}</p>
    <div class="card-actions"><EjsButton :isPrimary="true" :content="action" :aria-label="action + ': ' + title" @click="open" /></div>
  </article>
</template>
