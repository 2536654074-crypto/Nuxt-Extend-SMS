<script setup lang="ts">
import { profilePageKeys, type ProfileLinks } from '../../../shared/profile'

const { group } = defineProps<{ group: ProfileLinks }>()
const { s } = useSmsLocale()
const profile = useSmsProfile()
const route = useRoute()
const router = useRouter()
function changePage(n: number) {
  void router.replace({ path: route.path, query: { ...route.query, [profilePageKeys[group.target]]: n === 1 ? undefined : String(n) }, hash: route.hash })
}
</script>

<template>
  <section class="space-y-2 rounded-lg border border-default p-3">
    <h3 class="font-semibold">
      {{ s(profileTitles[group.target]) }}
    </h3>
    <div v-if="group.rows.length" class="flex flex-wrap gap-2">
      <button v-for="r in group.rows" :key="[r.id, r.role, r.subject, r.year].join(':')" type="button"
              class="rounded-md border border-default px-2.5 py-1.5 text-left text-sm hover:bg-elevated" @click="profile.open(group.target, r.id)">
        <span class="font-medium text-primary">{{ r.label }}</span>
        <span v-if="r.role || r.subject || r.year" class="block text-xs text-muted">
          {{ [r.role && s(r.role === 'homeroom' ? '班主任' : '任课教师'), r.subject, r.year].filter(Boolean).join(' · ') }}
        </span>
      </button>
    </div>
    <p v-else class="text-sm text-muted">
      {{ s('暂无可查看的关联记录') }}
    </p>
    <div v-if="group.page > 1 || group.more" class="flex gap-2">
      <UButton v-if="group.page > 1" size="xs" variant="ghost" @click="changePage(group.page - 1)">
        {{ s('上一页') }}
      </UButton>
      <UButton v-if="group.more" size="xs" variant="ghost" @click="changePage(group.page + 1)">
        {{ s('下一页') }}
      </UButton>
    </div>
  </section>
</template>
