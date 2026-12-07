<template>
  <DemoCard v-slot="{ params }" name="表格" path="Table.vue">
    <Table
      class="h-96 rounded-xl bg-white shadow-sm"
      :min-width="params.minWidth"
      table-class="table-fixed border-collapse text-sm"
      resizable
    >
      <template #columns>
        <col v-for="column in columns" :key="column" :style="{ width: '180px' }" />
      </template>
      <template #header>
        <tr class="bg-slate-50 text-slate-500">
          <th
            v-for="column in columns"
            :key="column"
            class="whitespace-nowrap px-3 py-2 text-left font-semibold"
          >
            {{ column }}
          </th>
        </tr>
      </template>
      <template #body>
        <tr
          v-for="row in rows"
          :key="row.id"
          class="border-t border-slate-100 text-slate-600"
        >
          <td v-for="column in columns" :key="column" class="px-3 py-3">
            第 {{ row.id }} 行 · {{ column }}
          </td>
        </tr>
      </template>
    </Table>
  </DemoCard>
</template>

<script setup lang="ts">
import DemoCard from './DemoCard.vue'
import Table from '@beacon/Table.vue'

const columns = Array.from({ length: 12 }, (_, index) => `列 ${index + 1}`)
const rows = Array.from({ length: 30 }, (_, index) => ({ id: index + 1 }))
</script>
