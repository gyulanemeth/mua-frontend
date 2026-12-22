<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import DeleteMyAccount from './AdminDeleteAccount.vue'

const { t } = useI18n()

const emit = defineEmits(['deleteEventHandler', 'reSendInvitationEventHandler'])
const props = defineProps({
  item: Object,
  adminId: String
})

const admin = computed(() => props.item.data)
const isMe = computed(() => props.item._id === props.adminId)

const initials = computed(() => (admin.value.name || admin.value.email).split(' ').slice(0, 2).map(word => word[0]).join('').toUpperCase())

const formatDate = (date) => date ? new Date(date).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) : '–'

const signInMethods = computed(() => {
  const methods = [[admin.value.invitationAccepted, 'Password'], [admin.value.googleProfileId, 'Google']]
    .filter(([enabled]) => enabled)
    .map(([, name]) => name)
  return methods.length ? methods.join(', ') : t('mua.adminCard.notSetYet')
})

const rows = computed(() => [
  { label: t('mua.adminCard.signInLabel'), value: signInMethods.value },
  { label: t('mua.adminCard.twoFactorLabel'), value: admin.value.twoFactor?.enabled ? t('mua.adminCard.twoFactorOn') : t('mua.adminCard.twoFactorOff') },
  { label: t('mua.adminCard.addedLabel'), value: formatDate(admin.value.createdAt) },
  { label: t('mua.adminCard.updatedLabel'), value: formatDate(admin.value.updatedAt) }
])
</script>

<template>
  <v-card class="border rounded-lg h-100 d-flex flex-column" elevation="2">
    <div class="pa-5 flex-grow-1">
      <div class="d-flex align-center">
        <v-avatar size="56" color="primary" variant="tonal" class="flex-shrink-0 mr-4">
          <v-img v-if="admin.profilePicture" :src="admin.profilePicture" cover />
          <span v-else class="text-h6">{{ initials }}</span>
        </v-avatar>
        <div class="flex-grow-1" style="min-width: 0;">
          <p data-test-id="userList-card-0-name" class="text-subtitle-1 font-weight-medium text-truncate">{{ admin.name || $t('mua.adminCard.invited') }}</p>
          <p class="text-body-2 text-medium-emphasis text-truncate">{{ admin.email }}</p>
        </div>
        <v-chip v-if="isMe" size="small" class="ml-2" color="primary" variant="tonal">{{ $t('mua.adminCard.you') }}</v-chip>
      </div>
      <div class="mt-4">
        <div class="d-flex align-center admin-card-row">
          <span class="admin-card-label">{{ $t('mua.adminCard.statusLabel') }}</span>
          <span class="d-flex align-center text-body-2" :class="admin.invitationAccepted ? 'text-success' : 'text-warning'">
            <v-icon size="18" class="mr-1" :icon="admin.invitationAccepted ? 'mdi-check-circle-outline' : 'mdi-clock-outline'" />
            {{ admin.invitationAccepted ? $t('mua.adminCard.accepted') : $t('mua.adminCard.pending') }}
          </span>
        </div>
        <div v-for="row in rows" :key="row.label" class="d-flex align-center admin-card-row">
          <span class="admin-card-label">{{ row.label }}</span>
          <span class="text-body-2 text-truncate">{{ row.value }}</span>
        </div>
      </div>
    </div>
    <template v-if="!isMe">
      <v-divider />
      <v-card-actions>
        <v-btn v-if="!admin.name" color="primary" variant="text" prepend-icon="mdi-email-sync-outline"
          @click="emit('reSendInvitationEventHandler', { email: admin.email })">
          {{ $t('mua.listAdminsAndAccounts.resendMessage') }}
        </v-btn>
        <v-spacer />
        <DeleteMyAccount @deleteEventHandler="(data) => emit('deleteEventHandler', data)" :data="admin" />
      </v-card-actions>
    </template>
  </v-card>
</template>

<style scoped>
.admin-card-row {
  min-height: 34px;
}

.admin-card-label {
  width: 120px;
  flex-shrink: 0;
  font-size: 0.875rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
