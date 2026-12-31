<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { NumericTextBoxComponent as EjsNumericTextBox } from '@syncfusion/ej2-vue-inputs';
import AppDialog from '../../components/Dialog/AppDialog.vue';
import TextField from '../../components/Dialog/TextField.vue';
import { backendJson } from '../../services/backend';
import { notify } from '../../services/feedback';
import { expectWebhook } from '../../composables/useTemplateWebhook';
import { EMAIL, Product, currency, loadInventory, validQuantity } from './inventory-data';

/**
 * Place Order: any positive whole quantity, including more than is in stock. The workflow decides whether the order
 * can be filled; nothing changes the inventory until its commit step runs.
 */
const emit = defineEmits<{ (e: 'close'): void }>();
const inventory = ref<Product[] | null>(null);
const name = ref('Jane Smith');
const email = ref('jane.smith@northwind.test');
const quantities = ref<{ [id: string]: number | null }>({});
const error = ref('');
const busy = ref(false);
let active = true;

onMounted(() => {
  loadInventory()
    .then((list: Product[]) => { if (active) { inventory.value = list; } })
    .catch((e: Error) => { notify('error', 'Inventory API unavailable', e.message); if (active) { emit('close'); } });
});
onBeforeUnmount(() => { active = false; });

const ids = computed(() => Object.keys(quantities.value).filter((id: string) => (quantities.value[id] || 0) > 0));
const total = computed(() => (inventory.value || []).reduce((sum: number, p: Product) => sum + (quantities.value[p.id] || 0) * p.price, 0));
const canPlace = computed(() => ids.value.length > 0 && Object.keys(quantities.value).every((id: string) => validQuantity(quantities.value[id])) && !busy.value);

const setQuantity = (id: string, value: number | null): void => {
  quantities.value = { ...quantities.value, [id]: value };
  error.value = validQuantity(value) ? '' : 'Enter a whole number of 0 or more.';
};

const place = (): void => {
  if (!name.value.trim() || !EMAIL.test(email.value.trim())) { error.value = 'Enter the customer name and a valid email address.'; return; }
  if (!ids.value.length) { error.value = 'Choose a quantity of at least 1 for one product.'; return; }
  busy.value = true;
  const order = { customerName: name.value.trim(), customerEmail: email.value.trim(), items: ids.value.map((id: string) => ({ productId: id, quantity: quantities.value[id] as number })) };
  backendJson<{ orderId: string }>('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) })
    .then((result: { orderId: string }) => {
      expectWebhook({ orderId: result.orderId, customerName: order.customerName, customerEmail: order.customerEmail, items: order.items });
      notify('info', 'Order submitted', result.orderId + ' was sent to the workflow for validation.');
      emit('close');
    })
    .catch((e: Error) => { error.value = e.message; notify('error', 'Order not placed', e.message); busy.value = false; });
};
</script>

<template>
  <AppDialog v-if="inventory" title="Place an order" width="860px" @close="emit('close')">
    <div class="sc-form">
      <div class="sc-row">
        <TextField label="Customer name" :value="name" @change="name = $event" />
        <TextField label="Email address" :value="email" type="email" @change="email = $event" />
      </div>
      <div class="inv-grid">
        <article v-for="p in inventory" :key="p.id" class="inv-product">
          <div class="inv-product-icon" aria-hidden="true">{{ p.icon }}</div>
          <div class="inv-product-category">{{ p.category }}</div>
          <h3>{{ p.name }}</h3>
          <div class="inv-product-price">{{ currency(p.price) }}</div>
          <!-- No maximum: an order larger than the stock is allowed, so the "insufficient stock" branch can be tested. -->
          <EjsNumericTextBox :min="0" :value="0" :step="1" :decimals="0" :validateDecimalOnType="true" format="n0" :showSpinButton="true" width="130px"
            :htmlAttributes="{ 'aria-label': 'Quantity of ' + p.name }" @change="setQuantity(p.id, $event.value)" />
        </article>
      </div>
      <p v-if="error" class="sc-error" role="alert">{{ error }}</p>
      <div class="inv-footer"><span>Order total</span><strong class="inv-total">{{ currency(total) }}</strong></div>
    </div>
    <template #footer>
      <EjsButton content="Cancel" @click="emit('close')" />
      <EjsButton content="Place order" :isPrimary="true" :disabled="!canPlace" @click="place" />
    </template>
  </AppDialog>
</template>
