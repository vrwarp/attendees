<template>
  <div class="ds-readable-page">
    <h1 class="h3 mb-3">
      Directory Print Configuration
    </h1>

    <details class="card p-3 mb-3" style="background: var(--ds-surface-subtle);">
      <summary class="fw-semibold" style="cursor: pointer;">
        How to control who appears in the printed directory (3 steps)
      </summary>
      <div class="mt-2 small text-muted">
        <p class="mb-2">
          Once people join the directory meet, visibility can be configured at both family and individual levels (order matters):
        </p>
        <ol class="mb-2">
          <li>
            Visit the family and ensure the "Print in directory?" checkbox status. Please always set family level first.
          </li>
          <li>
            If a family member wants to opt-out completely, expire their directory participation in "Usually joins" (set "finish" to today, do not delete).
          </li>
          <li>
            If an individual belongs to multiple families and should only appear in some, set their family role to "masked" temporarily.
          </li>
        </ol>
        <p class="mb-0">
          Note: Up to 6 members are displayed per family. Only parents' phones/emails are shown (for kids-only families, assign the 'self' role to the first child).
        </p>
      </div>
    </details>
    <div class="card p-4">
    <form
      v-if="dataset.canPrint === 'true'"
      id="directory-print-configuration"
      :action="dataset.pdfUrl"
      name="directoryPrintConfiguration"
      @change="keep"
      @submit.prevent="generate"
    >
      <div class="row mb-3">
        <label for="directory-header" class="col-sm-2 col-form-label">
          Directory Header
        </label>
        <div class="col-sm-10">
          <input
            id="directory-header"
            v-model="values.directoryHeader"
            required
            name="directoryHeader"
            type="text"
            title="Directory header on the upper right corner of every directory page."
            class="form-control"
            :placeholder="`For example: ${dataset.currentMonth} Directory`"
          />
        </div>
      </div>
      <div class="row mb-3">
        <label for="page-breaks-before-index" class="col-sm-2 col-form-label">
          Additional page breaks before index
        </label>
        <div class="col-sm-10">
          <input
            id="page-breaks-before-index"
            :value="values.pageBreaksBeforeIndex"
            required
            name="pageBreaksBeforeIndex"
            @input="values.pageBreaksBeforeIndex = ($event.target as HTMLInputElement).value"
            type="number"
            placeholder="number of page breaks to be inserted for page number matching"
            class="form-control"
            min="0"
            max="50"
            title="Number of additional page breaks inserted after Directory before Index for page number matching"
          />
        </div>
      </div>
      <div class="row mb-3">
        <label for="index-header" class="col-sm-2 col-form-label">
          Index Header
        </label>
        <div class="col-sm-10">
          <input
            id="index-header"
            v-model="values.indexHeader"
            required
            name="indexHeader"
            type="text"
            class="form-control"
            title="Index header on the upper right corner of every index page."
            :placeholder="`For example: ${dataset.currentMonth} Area Directory`"
          />
        </div>
      </div>
      <div class="row mb-3">
        <label for="index-row-per-page" class="col-sm-2 col-form-label">
          Index Rows Per Page
        </label>
        <div class="col-sm-10">
          <input
            id="index-row-per-page"
            :value="values.indexRowPerPage"
            required
            name="indexRowPerPage"
            @input="values.indexRowPerPage = ($event.target as HTMLInputElement).value"
            type="number"
            placeholder="26"
            class="form-control"
            min="1"
            max="50"
            title="number of lines per page in the index page, including empty lines and city names"
          />
        </div>
      </div>
      <div class="row mb-3">
        <label for="division-selector" class="col-sm-2 col-form-label">
          Division Selector
        </label>
        <div class="col-sm-10">
          <select
            id="division-selector"
            v-model="values.divisionSelector"
            required
            multiple
            name="divisionSelector"
            title="Limit divisions of families. (can select multiple by holding the control key)"
            class="form-select form-select-lg"
          >
            <option v-for="division in divisions" :key="division.id" :value="String(division.id)">
              {{ division.display_name }}
            </option>
          </select>
        </div>
      </div>
      <button
        class="btn btn-primary"
        title="Get the directory for print (it will take some time)."
        type="submit"
        :disabled="submitting"
      >
        Generate Directory for Print
      </button>
      <div class="spinner-border" :class="{ 'd-none': !submitting }" role="status">
        <span class="sr-only">
          Loading...
        </span>
      </div>
    </form>
    <h2 v-else>
      Your organization infos settings didn't configure organization_direct_meet, can't print directory!
    </h2>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { isBackNavigation, useBackNavigation } from '../shared/useBackNavigation';
import { defaultValues, keepValues, keptValues, type Division } from './directoryForm';

const props = defineProps<{ dataset: Record<string, string> }>();

const divisions: Division[] = JSON.parse(document.getElementById('directory-divisions')?.textContent || '[]');
const values = reactive({
  ...defaultValues(props.dataset.currentMonth, divisions),
  // The browser refilled the old server-rendered form on the way back; do the same.
  ...(isBackNavigation() ? keptValues() : {}),
});
const submitting = ref(false);

// Saved when an answer is committed rather than on every keystroke: Safari throws after
// 100 history.replaceState calls in a few seconds, which holding one key down exceeds.
const keep = () => keepValues(values);
onMounted(() => window.addEventListener('pagehide', keep));
onBeforeUnmount(() => window.removeEventListener('pagehide', keep));

const generate = (event: Event) => {
  keep();
  if (window.confirm('Do you want to see the directory for print? (This will take 2 minutes.)')) {
    const form = event.target as HTMLFormElement;
    const query = new URLSearchParams(new FormData(form) as any);
    submitting.value = true;
    window.location.href = `${form.action}?${query}`;
  }
};

useBackNavigation(() => {
  submitting.value = false;
});
</script>
