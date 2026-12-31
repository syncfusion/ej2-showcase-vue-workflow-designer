<script setup lang="ts">
import { ref } from 'vue';
import { ButtonComponent as EjsButton } from '@syncfusion/ej2-vue-buttons';
import { DropDownListComponent as EjsDropDownList } from '@syncfusion/ej2-vue-dropdowns';
import AppDialog from '../../components/Dialog/AppDialog.vue';
import TextField from '../../components/Dialog/TextField.vue';
import { backendJson } from '../../services/backend';
import { notify } from '../../services/feedback';
import { expectWebhook, camelCaseKeys } from '../../composables/useTemplateWebhook';
import { TEAMS, EMAIL } from './dialog-data';

/** Create Ticket: name, email, product team and query only. The workflow picks the engineer. */
const emit = defineEmits<{ (e: 'close'): void }>();

const name = ref('John Doe');
const email = ref('john.doe@northwind.test');
const team = ref('Diagram');
const query = ref('Diagram nodes are not updated correctly after changing the data source dynamically.');
const error = ref('');
const busy = ref(false);

const submit = (): void => {
  const request = { customerName: name.value.trim(), email: email.value.trim(), query: query.value.trim(), productTeam: team.value };
  if (!request.customerName || !EMAIL.test(request.email) || !request.query) { error.value = 'Enter a name, a valid email address and the query.'; return; }
  busy.value = true;
  backendJson<{ ticket: { [key: string]: unknown } }>('/api/tickets', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(request) })
    .then((result) => {
      const ticket = camelCaseKeys(result.ticket);
      expectWebhook(ticket);
      notify('info', 'Ticket submitted', String(ticket.ticketId) + ' was sent to the workflow for assignment.');
      emit('close');
    })
    .catch((e: Error) => { error.value = e.message; notify('error', 'Ticket not submitted', e.message); busy.value = false; });
};
</script>

<template>
  <AppDialog title="Create a support ticket" @close="emit('close')">
    <div class="sc-form">
      <TextField label="Name" :value="name" @change="name = $event" />
      <TextField label="Email" :value="email" type="email" @change="email = $event" />
      <div class="sc-field">
        <EjsDropDownList :dataSource="TEAMS" :value="team" placeholder="Product team" floatLabelType="Always" popupHeight="220px" @change="team = String($event.value)" />
      </div>
      <TextField label="Query" :value="query" :multiline="true" @change="query = $event" />
      <p v-if="error" class="sc-error" role="alert">{{ error }}</p>
    </div>
    <template #footer>
      <EjsButton content="Cancel" @click="emit('close')" />
      <EjsButton content="Create ticket" :isPrimary="true" :disabled="busy" @click="submit" />
    </template>
  </AppDialog>
</template>
