<!-- The title line: name, merge chip, spinner and the page's actions. -->
<template>
  <div class="ds-attendee-hub-header card p-3 mb-3">
    <div class="nav-buttons d-flex flex-wrap align-items-center justify-content-between gap-2 mb-0">
      <div class="d-flex align-items-center flex-wrap gap-2">
        <h3 class="h4 mb-0 page-title">{{ title }}</h3>
        <button
          v-if="mergedCount"
          type="button"
          class="btn btn-sm btn-light border rounded-pill align-self-center text-nowrap attendee-merge-chip"
          title="Records merged into this one"
          @click="$emit('showMerged')"
        >merged ×{{ mergedCount }}</button>
      </div>
      <div v-show="loading" class="spinner-border spinner-border-sm" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <div class="d-flex flex-wrap align-items-center gap-2 form-actions">
        <div v-if="showCreateAttendee" class="dropdown">
          <button
            id="dropdownMenuButton"
            class="btn btn-outline-success btn-sm dropdown-toggle"
            type="button"
            data-bs-toggle="dropdown"
            aria-haspopup="true"
            aria-expanded="false"
          > + Add Person </button>
          <div class="dropdown-menu dropdown-menu-end" aria-labelledby="dropdownMenuButton">
            <a
              v-for="link in familyLinks"
              :key="link.key"
              class="dropdown-item add-new-attendee"
              role="button"
              :href="link.href"
              :title="link.title"
              target="_blank"
            >{{ link.text }}</a>
            <a
              class="dropdown-item add-new-attendee"
              title="add a new person WITHOUT families"
              role="button"
              href="new?familyName=without"
            >Add an unrelated person without families</a>
          </div>
        </div>
        <button
          v-if="canMerge && !isNew"
          type="button"
          class="btn btn-outline-secondary btn-sm attendee-merge-button"
          title="Merge this record with another record of the same person"
          @click="$emit('merge')"
        ><span class="fas fa-user-friends" aria-hidden="true"></span> Merge with another record…</button>
        <div
          v-if="!isNew"
          class="custom-switch button btn btn-sm btn-outline-primary"
          title="Click toggle to switch editing modes of the entire page"
        >
          <input
            id="custom-control-edit-checkbox"
            type="checkbox"
            class="custom-control-input"
            :checked="editing"
            @click="$emit('toggle', $event)"
          />{{ ' ' }}
          <label class="custom-control-label" for="custom-control-edit-checkbox">Editing</label>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
export interface FamilyLink {
  key: number;
  familyId: string;
  href: string;
  title: string;
  text: string;
}

defineProps<{
  title: string;
  loading: boolean;
  mergedCount: number;
  showCreateAttendee: boolean;
  canMerge: boolean;
  isNew: boolean;
  editing: boolean;
  familyLinks: FamilyLink[];
}>();

defineEmits<{ merge: []; showMerged: []; toggle: [event: MouseEvent] }>();
</script>
