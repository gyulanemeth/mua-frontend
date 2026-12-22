<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const emit = defineEmits(['detailsEventHandler', 'sameIpEventHandler'])
const props = defineProps({
  item: Object
})

const account = computed(() => props.item.data)
const signup = computed(() => account.value.registrationInfo || {})

const initials = computed(() => (account.value.name || account.value.urlFriendlyName || '?').split(' ').slice(0, 2).map(word => word[0]).join('').toUpperCase())

const formatDate = (date) => date ? new Date(date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '–'

const browserName = (userAgent) => {
  if (!userAgent) {
    return '–'
  }
  const browsers = [['Edg/', 'Edge'], ['OPR/', 'Opera'], ['Firefox/', 'Firefox'], ['Chrome/', 'Chrome'], ['Safari/', 'Safari']]
  const systems = [['iPhone', 'iPhone'], ['iPad', 'iPad'], ['Android', 'Android'], ['Windows', 'Windows'], ['Mac OS', 'macOS'], ['Linux', 'Linux']]
  const browser = browsers.find(([key]) => userAgent.includes(key))
  const system = systems.find(([key]) => userAgent.includes(key))
  if (!browser || !system) {
    return userAgent
  }
  return t('mua.accountCard.browserOn', { browser: browser[1], system: system[1] })
}

const adminsText = computed(() => {
  const admins = account.value.admins || []
  if (!admins.length) {
    return t('mua.accountCard.noAdmin')
  }
  if (admins.length === 1) {
    return admins[0]
  }
  return t('mua.accountCard.adminsMore', { email: admins[0], count: admins.length - 1 })
})

const rows = computed(() => [
  { label: t('mua.accountCard.created'), value: formatDate(account.value.createdAt) },
  { label: t('mua.accountCard.updated'), value: formatDate(account.value.updatedAt) },
  { label: t('mua.accountCard.users'), value: account.value.usersCount ?? '–' },
  { label: t('mua.accountCard.admins'), value: adminsText.value, title: (account.value.admins || []).join(', ') },
  { label: t('mua.accountCard.signupIp'), value: signup.value.ip || '–', sameIp: account.value.sameIpCount > 1 },
  { label: t('mua.accountCard.signupBrowser'), value: browserName(signup.value.userAgent), title: signup.value.userAgent }
])
</script>

<template>
  <v-card class="border rounded-lg h-100 d-flex flex-column" elevation="2">
    <div class="pa-5 flex-grow-1">
      <div class="d-flex align-center">
        <v-avatar rounded="lg" size="56" color="primary" variant="tonal" class="flex-shrink-0 mr-4">
          <v-img v-if="account.logo" :src="account.logo" cover />
          <span v-else class="text-h6 font-weight-medium">{{ initials }}</span>
        </v-avatar>
        <div class="flex-grow-1" style="min-width: 0;">
          <p class="text-subtitle-1 font-weight-medium text-truncate">{{ account.name }}</p>
          <p class="text-body-2 text-medium-emphasis text-truncate">{{ account.urlFriendlyName }}</p>
        </div>
        <CustomAccountCardStatus class="ml-2 flex-shrink-0" :account="account" />
      </div>
      <div class="mt-4">
        <div v-for="row in rows" :key="row.label" class="d-flex align-center account-card-row" :title="row.title">
          <span class="account-card-label">{{ row.label }}</span>
          <span class="text-body-2 text-truncate">{{ row.value }}</span>
          <a v-if="row.sameIp" href="#" class="ml-2 text-caption text-error font-weight-medium text-no-wrap"
            @click.prevent="emit('sameIpEventHandler', signup.ip)">
            {{ $t('mua.accountCard.sameIp', { count: account.sameIpCount }) }}
          </a>
        </div>
      </div>
    </div>
    <CustomAccountCardFooter :account="account" />
    <v-divider />
    <v-card-actions>
      <v-spacer />
      <v-btn color="primary" variant="text" append-icon="mdi-arrow-right"
        @click="emit('detailsEventHandler', { id: props.item._id, urlFriendlyName: account.urlFriendlyName })">
        {{ $t('mua.accountCard.openBtn') }}
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<style scoped>
.account-card-row {
  min-height: 34px;
}

.account-card-label {
  width: 120px;
  flex-shrink: 0;
  font-size: 0.875rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
