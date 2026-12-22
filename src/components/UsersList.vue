<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import Invite from './AccountInviteMembers.vue'
import DeleteUser from '../components/UserDeleteAccount.vue'
import UserCard from '../components/UserCard.vue'
import { useDebounceFn } from '@vueuse/core'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const route = useRoute()

const emit = defineEmits(['deleteEventHandler', 'inviteEventHandler', 'createEventHandler', 'loadMore', 'searchEvent', 'sortEventHandler'])
const props = defineProps({
  items: Array,
  roles: Array,
  projects: Array,
  permissions: Array,
  currentAccName: String,
  currentUser: Object,
  sort: Object
})

const filter = ref('')
const projectFilter = ref(null)
const loading = ref()
const inviteMembersDialog = ref()
const sortBy = ref(props.sort || { updatedAt: -1 })

const debouncedFn = useDebounceFn(() => {
  projectFilter.value = null
  emit('searchEvent', filter.value, () => { loading.value = false })
}, 500)

const debouncedProjectFn = useDebounceFn(() => {
  filter.value = ''
  if (projectFilter.value) {
    emit('searchEvent', { projectId: projectFilter.value }, () => { loading.value = false })
  } else {
    emit('searchEvent', '', () => { loading.value = false })
  }
}, 500)

function redirectSortEventHandler (params) {
  loading.value = true
  emit('sortEventHandler', params, () => { loading.value = false })
}

function redirectDeleteEventHandler (data) {
  emit('deleteEventHandler', data)
}

function redirectInviteEventHandler (data, cb) {
  emit('inviteEventHandler', data, cb)
}

function redirectUpdateRoleEventHandler (data) {
  emit('updateRoleEventHandler', data)
}

const profilePicture = (item) => {
  return item.data.profilePicture || import.meta.env.BASE_URL + 'placeholder.jpg'
}

async function visibilityChanged (isVisible) {
  if (isVisible) {
    emit('loadMore')
  }
}

const getProjectsAccessSummary = (projectsAccess) => {
  return projectsAccess.map(item => {
    const project = props.projects.find(p => p._id === item.projectId)
    return {
      name: project?.name || '(Unknown Project)',
      permission: item.permission,
      _id: item.projectId
    }
  })
}

const appIcon = import.meta.env.VITE_APP_LOGO_URL

const roleColor = (role) => ({ admin: 'warning', client: 'primary' })[role] || 'grey'

const roleRing = (role) => ({ border: `3px solid ${role === 'admin' || role === 'client' ? `rgb(var(--v-theme-${roleColor(role)}))` : '#bdbdbd'}` })

const initials = (user) => (user.name || user.email).split(' ').slice(0, 2).map(word => word[0]).join('').toUpperCase()

const userStatus = (user) => {
  if (user.verified) {
    return t('mua.userList.verified')
  }
  return user.name ? t('mua.userList.emailNotConfirmed') : t('mua.userList.invitationPending')
}

const signInMethods = (user) => {
  const methods = [['password', 'Password'], ['googleProfileId', 'Google'], ['microsoftProfileId', 'Microsoft'], ['githubProfileId', 'GitHub']]
    .filter(([key]) => user[key])
    .map(([, name]) => name)
  return methods.length ? methods.join(', ') : t('mua.userList.notSetYet')
}
</script>

<template>
  <div class="mx-0 h-100 pr-4">

    <v-layout style="z-index: 10;" class="d-flex flex-wrap mx-0 ">

      <v-col cols="12" md="auto" class="pt-3 d-flex align-end">
        <v-btn append-icon="mdi-account-plus" style="height: 40px;" block data-test-id="open-inviteDialog" size="small"
          variant="outlined" color="primary" @click="inviteMembersDialog.show()">
          {{ $t('mua.accountInviteMembers.openBtn') }}
        </v-btn>
        <Invite ref="inviteMembersDialog" :permissions="props.permissions" :projects="props.projects"
          :roles="props.roles" :name="props.currentAccName" @inviteEventHandler='redirectInviteEventHandler' />
      </v-col>
      <v-spacer />
      <v-col cols="12" md="4" class="pt-5">
        <v-text-field hide-details density="compact" data-test-id="userList-searchBar" label="Search"
          variant="underlined" append-inner-icon="mdi-magnify" v-model.lazy="filter" color="primary"
          @input="loading = true; debouncedFn()"></v-text-field>
      </v-col>
      <v-col v-if="props.projects && props.projects.length" cols="12" md="auto" class="d-flex align-end">
        <v-select hide-details v-model="projectFilter" @update:modelValue="loading = true; debouncedProjectFn()" label="Select project" :disabled="!props.projects" style="min-width: 200px"
          density="compact" base-color="primary" color="primary" class="rounded" item-title="name" item-value="_id" variant="outlined"
          :items="[{name: 'All Projects', _id: null},...props.projects]" name="projectId" />
      </v-col>
      <v-col cols="12" md="auto" class="d-flex align-end">
        <v-select @update:modelValue="(params) => redirectSortEventHandler(params)" v-model="sortBy" hide-details
          density="compact" item-name="name" item-value="value" :label="$t('mua.listAdminsAndAccounts.sortLabel')"
          base-color="primary" color="primary"
          :items="[{ name: $t('mua.listAdminsAndAccounts.sort.name'), value: { name: 1 } }, { name: $t('mua.listAdminsAndAccounts.sort.name'), value: { name: -1 } }, { name: $t('mua.listAdminsAndAccounts.sort.updated'), value: { updatedAt: 1 } }, { name: $t('mua.listAdminsAndAccounts.sort.updated'), value: { updatedAt: -1 } }, { name: $t('mua.listAdminsAndAccounts.sort.created'), value: { createdAt: 1 } }, { name: $t('mua.listAdminsAndAccounts.sort.created'), value: { createdAt: -1 } }]"
          variant="outlined">
          <template v-slot:selection="{ item }">
            <div>
              <span>{{ item.raw.name }}</span>
              <v-icon class="ml-md-3" size="small">
                {{ Object.values(item.raw.value)[0] === 1 ? "mdi-arrow-up" : "mdi-arrow-down" }}
              </v-icon>
            </div>
          </template>
          <template v-slot:item="{ props, item }">
            <v-list-item v-bind="props" title="item.raw.name">
              <template v-slot:title>
                <div>
                  <span>{{ item.raw.name }}</span>
                  <v-icon class="ml-3" size="small">
                    {{ Object.values(item.raw.value)[0] === 1 ? "mdi-arrow-up" : "mdi-arrow-down" }}
                  </v-icon>
                </div>
              </template>
            </v-list-item>
          </template>
        </v-select>
      </v-col>
      <v-divider class="mx-3" />
    </v-layout>
    <div v-if="filter.length === 0 && props.items.length === 0 && !loading">
      <v-col cols="5">
        <v-icon class="ml-16" color="primary" icon="mdi-arrow-up" size="x-large" />
      </v-col>
      <v-card-text class="pt-0">
        <p class="font-weight-medium">{{ $t('mua.emptyList.addFirstElement') }} </p>
      </v-card-text>
    </div>

    <v-layout style="z-index: 10;" v-if="loading" class="ma-auto d-flex flex-wrap pa-4 h-75">
      <v-card class="ma-auto align-self-start elevation-0 text-center" min-width="400">
        <v-progress-circular color="primary" indeterminate :size="90"></v-progress-circular>
        <p class="mt-3 text-body-2 font-weight-bold">{{ $t('mua.loading') }}</p>
      </v-card>
    </v-layout>

    <v-layout style="z-index: 10;" v-else-if="props.items.length === 0"
      :class="`ma-auto d-flex flex-wrap pa-4 ${filter.length > 0 ? 'h-75' : 'h-50'}`">
      <v-card class="ma-auto align-self-start elevation-0 text-center" :min-width="filter.length === 0 ? 220 : 400">
        <v-avatar size="150">
          <v-img :src="appIcon" cover></v-img>
        </v-avatar>
        <v-row class="mt-2">
          <v-col cols="2" class="pt-3 mr-0 pr-0">
            <v-icon color="error" icon="mdi-cancel" size="x-large"></v-icon>
          </v-col>
          <v-col cols="10" class="pt-4 ml-0 pl-0">
            <p class="text-body-1 font-weight-bold" v-if="filter.length === 0">{{ $t('mua.emptyList.addFirstElement') }}
            </p>
            <p class="text-body-1 font-weight-bold" v-else>{{ $t('mua.emptyList.searchNoResult') }}</p>
          </v-col>
        </v-row>
        <p class="w-100 text-body-1 font-weight-bold" v-if="filter.length > 0">{{ filter }}</p>
      </v-card>
    </v-layout>
    <v-row class="ma-0 pr-3" v-else>
      <v-col v-for="item in props.items" :key="item._id" cols="12" md="6" class="pa-3">
        <v-card class="border rounded-lg h-100 d-flex flex-column" elevation="2">
          <div class="pa-5 flex-grow-1">
            <div class="d-flex align-center">
              <v-avatar size="64" color="primary" variant="tonal" class="flex-shrink-0 mr-4" :style="roleRing(item.data.role)">
                <v-img v-if="item.data.profilePicture" :src="profilePicture(item)" cover />
                <span v-else class="text-h6">{{ initials(item.data) }}</span>
              </v-avatar>
              <div class="flex-grow-1" style="min-width: 0;">
                <p data-test-id="userList-card-0-name" class="text-subtitle-1 font-weight-medium text-truncate">{{ item.data.name || $t('mua.userList.invited') }}</p>
                <p data-test-id="userList-card-0-email" class="text-body-2 text-medium-emphasis text-truncate">{{ item.data.email }}</p>
              </div>
              <v-chip size="small" class="ml-2" :color="roleColor(item.data.role)" variant="tonal">{{ item.data.role }}</v-chip>
            </div>
            <div class="mt-4">
              <div class="d-flex align-center user-card-row">
                <span class="user-card-label">{{ $t('mua.userList.statusLabel') }}</span>
                <span class="d-flex align-center text-body-2" :class="item.data.verified ? 'text-success' : 'text-warning'">
                  <v-icon size="18" class="mr-1" :icon="item.data.verified ? 'mdi-check-circle-outline' : 'mdi-clock-outline'" />
                  {{ userStatus(item.data) }}
                </span>
              </div>
              <div class="d-flex align-center user-card-row">
                <span class="user-card-label">{{ $t('mua.userList.addedLabel') }}</span>
                <span class="text-body-2">{{ item.data.createdAt ? new Date(item.data.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' }) : '–' }}</span>
              </div>
              <div class="d-flex align-center user-card-row">
                <span class="user-card-label">{{ $t('mua.userList.signInLabel') }}</span>
                <span class="text-body-2">{{ signInMethods(item.data) }}</span>
              </div>
              <div class="d-flex align-center user-card-row">
                <span class="user-card-label">{{ $t('mua.userList.projectAccessLabel') }}</span>
                <div v-if="item.data.role === 'client'" class="d-flex flex-wrap">
                  <v-chip
                    v-for="(item, i) in getProjectsAccessSummary(item.data?.projectsAccess || [])" :key="i" class="mr-2 my-1"
                    variant="tonal" color="primary" size="small" label @click="()=> { loading = true; projectFilter = item._id; debouncedProjectFn() }"
                    :prepend-icon="item.permission === 'viewer' ? 'mdi-eye-outline' : 'mdi-pencil-outline'">
                    {{ item.name }} ({{ item.permission }})
                  </v-chip>
                </div>
                <v-chip v-else variant="tonal" color="primary" size="small" label prepend-icon="mdi-account-multiple-outline">
                  {{ $t('mua.userList.allProjects') }}
                </v-chip>
              </div>
            </div>
          </div>
          <v-divider />
          <v-card-actions data-test-id="userList-card-0-action" v-if="props.currentUser._id !== item._id">
            <UserCard @updateRoleEventHandler='redirectUpdateRoleEventHandler' :permissions="props.permissions"
              :projects="props.projects" :roles="props.roles" :data="item.data" />
            <v-btn color="primary" v-if="props.currentUser.role === 'admin' && !item.data.name" variant="text" prepend-icon="mdi-email-sync-outline"
              @click="$emit('reInviteEventHandler', { email: item.data.email, role: item.data.role, projectId: item.data.projectId, permission: item.data.permission })">
              {{ $t('mua.userList.resendMessage') }}
            </v-btn>
            <v-spacer></v-spacer>
            <DeleteUser v-if="props.currentUser.role === 'admin'" @deleteEventHandler='redirectDeleteEventHandler'
              :data="item.data" />
          </v-card-actions>
          <v-card-actions v-if="props.currentUser._id === item._id">
            <v-btn color="primary" variant="text" append-icon="mdi-arrow-right" :to="`/accounts/${route.params.urlFriendlyName}/me`">{{
              $t('mua.userList.openBtn') }}</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
      <div v-if="props.items.length" v-observe-visibility="visibilityChanged"></div>
    </v-row>
  </div>
</template>

<style scoped>
.user-card-row {
  min-height: 34px;
}

.user-card-label {
  width: 120px;
  flex-shrink: 0;
  font-size: 0.875rem;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}
</style>
