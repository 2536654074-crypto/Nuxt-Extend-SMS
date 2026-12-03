<script setup lang="ts">
import type { TableMetaWithOptions } from '~/types/dashboard'
import { profilePage, profilePageKeys, type ProfileLinks, type SmsProfileKind } from '../../../shared/profile'

interface ProfileDetail {
  label: string
  fields: TableMetaWithOptions['fields']
  values: Record<string, unknown>
  links: ProfileLinks[]
}

const props = defineProps<{ kind: SmsProfileKind, id: number }>()
const route = useRoute()
const { user } = useAuth()
const { s } = useSmsLocale()
const { back, editAction } = useSmsProfile()
const request = useRequestFetch()
const actor = computed(() => JSON.stringify([user.value?.id, user.value?.role]))
const pages = computed(() => Object.fromEntries(Object.values(profilePageKeys).map(key => [key, profilePage(route.query[key])])))
const location = computed(() => JSON.stringify([props.kind, props.id, pages.value]))
const { data, error, refresh, status } = useAsyncData(
  () => 'sms:profile:' + actor.value,
  async (_app, { signal }) => {
    const kind = props.kind
    const key = location.value
    const scope = actor.value
    const detail = await request<ProfileDetail>(`/api/sms/profiles/${kind}/${props.id}`, {
      query: { include: 'links', ...pages.value }, signal
    })
    return { kind, key, scope, detail }
  },
  { watch: [location], getCachedData: (key, app) => app.isHydrating ? app.payload.data[key] : undefined }
)
const shown = computed(() => data.value?.scope === actor.value ? data.value : undefined)
const busy = computed(() => shown.value?.key !== location.value || status.value === 'pending')
function editProfile() {
  const edit = editAction.value
  if (edit && !busy.value) {
    back()
    edit()
  }
}
</script>

<template>
  <UModal v-if="shown || error" open :portal="false" :unmount-on-hide="false"
          :title="s(profileTitles[shown?.kind ?? kind])" :ui="{ overlay: 'z-50', content: 'z-50 sm:max-w-3xl' }"
          @update:open="value => { if (!value) back() }">
    <template #body>
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <UButton type="button" icon="i-lucide-arrow-left" size="sm" variant="soft" @click="back">
            {{ s('返回') }}
          </UButton>
          <UIcon v-if="shown && busy" name="i-lucide-loader-circle" class="size-4 animate-spin" :aria-label="s('正在加载…')" />
          <UButton v-if="editAction && shown && !busy" size="sm" variant="ghost" @click="editProfile">
            {{ s('编辑') }}
          </UButton>
        </div>
        <div v-if="error" role="alert">
          {{ s('无法查看此记录') }} <UButton size="xs" variant="ghost" @click="refresh()">
            {{ s('重试') }}
          </UButton>
        </div>
        <div v-else-if="shown" class="space-y-3" :aria-busy="busy">
          <h2 class="text-lg font-semibold">
            {{ shown.detail.label }}
          </h2>
          <div v-for="group in shown.detail.links" :key="group.target" :inert="busy">
            <SmsProfileGroup :group="group" />
          </div>
          <dl class="divide-y divide-default">
            <template v-for="field in shown.detail.fields" :key="field.key">
              <div v-if="shown.detail.values[field.key] != null && shown.detail.values[field.key] !== ''" class="grid grid-cols-[minmax(6rem,1fr)_2fr] gap-3 py-2 text-sm">
                <dt class="text-muted">
                  {{ s(shown.kind === 'studentAwards' && field.key === 'className' ? '登记时班级' : field.label) }}
                </dt>
                <dd><DashboardCellRenderer :field="field" :value="shown.detail.values[field.key]" :options="field.options?.map(o => ({ ...o, label: s(o.label) }))" variant="detail" /></dd>
              </div>
            </template>
          </dl>
        </div>
      </div>
    </template>
  </UModal>
  <span v-else role="status" class="fixed bottom-4 right-4 rounded-md bg-default px-3 py-2 text-sm text-muted shadow">
    {{ s('正在加载…') }}
  </span>
</template>
