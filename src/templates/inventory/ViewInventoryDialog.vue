<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import AppDialog from '../../components/Dialog/AppDialog.vue';
import { notify } from '../../services/feedback';
import { Product, currency, loadInventory, stockLevel } from './inventory-data';

/** View Inventory: the whole collection, read-only, with low and empty stock flagged. */
const emit = defineEmits<{ (e: 'close'): void }>();
const inventory = ref<Product[] | null>(null);
let active = true;
const units = computed(() => (inventory.value || []).reduce((sum: number, p: Product) => sum + p.stock, 0));

onMounted(() => {
  loadInventory()
    .then((list: Product[]) => { if (active) { inventory.value = list; } })
    .catch((e: Error) => { notify('error', 'Inventory API unavailable', e.message); if (active) { emit('close'); } });
});
onBeforeUnmount(() => { active = false; });
</script>

<template>
  <AppDialog v-if="inventory" title="Inventory" width="760px" @close="emit('close')">
    <div class="sc-form">
      <p class="sc-note">{{ units }} units across {{ inventory.length }} products. Stock changes only when the workflow commits an order.</p>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th scope="col">Product</th><th scope="col">Category</th><th scope="col" class="num">Price</th><th scope="col" class="num">Available</th><th scope="col">Status</th></tr>
          </thead>
          <tbody>
            <tr v-for="p in inventory" :key="p.id" :class="{ 'is-empty': p.stock <= 0 }">
              <td><span class="inv-row-icon" aria-hidden="true">{{ p.icon }}</span>{{ p.name }}</td>
              <td>{{ p.category }}</td>
              <td class="num">{{ currency(p.price) }}</td>
              <td class="num">{{ p.stock }}</td>
              <td><span :class="['chip', stockLevel(p.stock)[1]]">{{ stockLevel(p.stock)[0] }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <template #footer><EjsButton content="Close" :isPrimary="true" @click="emit('close')" /></template>
  </AppDialog>
</template>
