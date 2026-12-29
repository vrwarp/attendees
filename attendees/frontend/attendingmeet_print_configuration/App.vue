<template>
  <div class="ds-readable-page">
    <h1 class="h3 mb-3">
      Activity participation grouped by family — Printing Configuration
    </h1>

    <details class="card p-3 mb-3" style="background: var(--ds-surface-subtle);">
      <summary class="fw-semibold" style="cursor: pointer; font-size: 0.9rem;">
        How printing works (reports &amp; envelopes)
      </summary>
      <div class="mt-2 small text-muted">
        <p class="mb-2">
          After clicking "Generate report for print", you can click members to pause participations before printing.
        </p>
        <p class="mb-0">
          After clicking "Generate envelopes for print", you can click member links or print directly.
        </p>
      </div>
    </details>

    <div class="card p-3 p-md-4 mb-3">
      <form
        id="attendingmeet-print-configuration"
        name="attendingmeetPrintConfigurationForm"
        :action="dataset.pdfUrl"
      >
        <DxForm ref="formRef" label-location="top" :items="items" @content-ready="loadOptions" />
      </form>
      <div class="spinner-border mt-3" :class="{ 'd-none': !submitting }" role="status">
        <span class="visually-hidden">
          Loading...
        </span>
      </div>
    </div>

    <div class="card p-3">
      <div class="small fw-semibold text-muted mb-2">Envelope layout reference</div>
      <!-- Bound, so that Vite leaves Django's static file alone. -->
      <img :src="envelopePicture" class="img-fluid rounded" alt="Envelope layout diagram" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { DxForm } from 'devextreme-vue/form';
import { useBackNavigation } from '../shared/useBackNavigation';
import { useFormItems } from './composables/useFormItems';
import { allTagSlugs, buildPrintQuery } from './printConfiguration';

const props = defineProps<{ dataset: Record<string, string> }>();

const envelopePicture = '/static/images/envelope.png';
const formRef = ref<InstanceType<typeof DxForm>>();
const submitting = ref(false);
const form = (): any => formRef.value?.instance;

const selectAllDivisions = () => {
  const tagBox = form()?.getEditor('divisions');
  tagBox?.option('value', allTagSlugs(tagBox.option('items')));
};

const loadOptions = (e: any) => {
  e.component.getEditor('divisions')?.getDataSource().reload();
  e.component.getEditor('meet')?.getDataSource().reload();
};

const submitForm = (confirmMessage: string, url: string) => {
  if (form().validate().isValid) {
    if (window.confirm(confirmMessage)) {
      const query = buildPrintQuery(form().option('formData'));
      submitting.value = true;
      window.location.href = `${url}?${query}`;
    }
  } else {
    window.alert('Please check the form again. Something missing!');
  }
};

const items = useFormItems({
  meetsEndpointBySlug: props.dataset.meetsEndpointBySlug,
  divisionsEndpoint: props.dataset.divisionsEndpoint,
  userOrganizationFullName: props.dataset.userOrganizationFullName,
  selectAllDivisions,
  onReport: () =>
    submitForm(
      'Do you want to see the participations for print? (This will take 20 secs. After pages show up, please press Ctrl-P or Cmd-P to print)',
      props.dataset.pdfUrl,
    ),
  onEnvelopes: () =>
    submitForm(
      'Do you want to see the envelopes for print? (This will take 10 secs. After pages show up, please press Ctrl-P or Cmd-P to print) ',
      props.dataset.envelopesUrl,
    ),
});

watch(submitting, (disabled) => {
  form()?.getButton('report')?.option('disabled', disabled);
  form()?.getButton('envelopes')?.option('disabled', disabled);
});

useBackNavigation(() => {
  submitting.value = false;
});
</script>
