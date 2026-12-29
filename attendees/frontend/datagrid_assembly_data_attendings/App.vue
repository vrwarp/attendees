<script setup lang="ts">
import AttendingsPage from '../shared/assembly/AttendingsPage.vue';
import { dataAttendingsColumns } from '../shared/assembly/columns';
import { readOptions } from '../shared/assembly/filters';

const props = defineProps<{ dataset: DOMStringMap }>();

const meets = readOptions('organization-available-meets');
const characters = readOptions('organization-available-characters');
const columns = dataAttendingsColumns(meets, props.dataset.divisionsEndpoint!);
</script>

<template>
  <h3>
    Attendings by Group (Read-Only View)
  </h3>
  <AttendingsPage
    :endpoint="props.dataset.attendingsEndpoint!"
    :meets="meets"
    :characters="characters"
    :columns="columns"
    loading-text="Fetching..."
  />
</template>
