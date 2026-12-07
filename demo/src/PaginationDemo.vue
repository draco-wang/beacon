<template>
  <DemoCard v-slot="{ params }" name="分页" path="Pagination.vue">
    <div class="rounded-lg border border-slate-200 p-4">
      <Pagination
        v-model:page="params.page"
        :total="params.total"
        :total-pages="params.totalPages"
        :unit="params.unit"
      />
    </div>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Pagination from '@beacon/Pagination.vue'
</script>
