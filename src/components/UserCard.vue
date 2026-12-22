<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  data: Object,
  roles: Array,
  permissions: Array,
  projects: Array
})

const role = ref()
const projectsAccess = ref([])

const resetForm = () => {
  role.value = props.data.role
  projectsAccess.value = (props.data.projectsAccess || []).map(item => ({ ...item }))
}

resetForm()

const dialogShown = ref()

watch(dialogShown, (shown) => {
  if (shown) {
    resetForm()
  }
})
const profilePicture = ref(props.data.profilePicture || import.meta.env.BASE_URL + 'placeholder.jpg')

const getAvailableProjects = (rowIndex) => {
  const selectedIds = projectsAccess.value
    .map((item, i) => i !== rowIndex ? item.projectId : null)
    .filter(Boolean)

  return (props.projects || []).filter(project => !selectedIds.includes(project._id))
}

const show = () => {
  dialogShown.value = true
}

defineExpose({
  show,
  hide: () => { dialogShown.value = false; resetForm() }
})

</script>

<template>

    <v-dialog v-model="dialogShown" tabindex="-1"
        @keydown.enter="props.roles && $emit('updateRoleEventHandler', { id: props.data._id, role, projectsAccess }); dialogShown = false"
        @keydown.esc="dialogShown = false; role = props.data.role">
        <template v-slot:activator="{ props }">
            <v-btn color="primary" variant="text" data-test-id="open-userProfile" v-bind="props">{{
                $t('mua.userCard.openBtn') }}</v-btn>
        </template>

        <v-card rounded="lg" :width="!$vuetify.display.mdAndUp ? '100%' : '50%'" max-width="720" class="ma-auto">
            <div class="d-flex align-center pa-5">
                <v-avatar size="48" class="mr-3 border">
                    <v-img :src="profilePicture + '?' + Date.now()" cover />
                </v-avatar>
                <div class="flex-grow-1" style="min-width: 0;">
                    <p class="text-h6 font-weight-medium text-truncate">{{ props.data.name }}</p>
                    <p class="text-body-2 text-medium-emphasis text-truncate">{{ props.data.email }}</p>
                </div>
                <v-btn icon="mdi-close" variant="text" size="small" @click="dialogShown = false; role = props.data.role" />
            </div>
            <v-divider />
            <v-card-text class="pa-5">
                <p class="text-subtitle-2 text-medium-emphasis mb-3">{{ $t('mua.userCard.overviewTitle') }}</p>
                <v-row>
                    <v-col cols="12" md="6" class="pb-0">
                        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userCard.nameLabel') }}</p>
                        <v-text-field hide-details density="compact" color="primary" disabled class="mb-4"
                            variant="outlined" :placeholder="props.data.name" name="name" :value="props.data.name"
                            type="text" required />
                    </v-col>
                    <v-col cols="12" md="6" class="pb-0">
                        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userCard.emailLabel') }}</p>
                        <v-text-field hide-details density="compact" color="primary" disabled class="mb-4"
                            variant="outlined" :placeholder="props.data.email" name="email" :value="props.data.email"
                            type="text" required />
                    </v-col>
                </v-row>
                <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userCard.roleLabel') }}</p>
                <v-select hide-details data-test-id="userProfile-selectRole" v-model="role"
                    :disabled="!props.roles" density="compact" color="primary" class="mb-4"
                    variant="outlined" :items="props.roles" name="role" />

                <div v-if="role === 'client'">
                    <v-alert type="info" variant="tonal" density="compact" class="mb-4">
                        <div v-html="$t('mua.userCard.clientBanner')"></div>
                    </v-alert>
                    <v-row v-for="(item, i) in projectsAccess" :key="i" class="align-end" dense>
                        <v-col cols="6">
                            <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userCard.projectLabel') }}</p>
                            <v-select hide-details data-test-id="userProfile-selectRole" v-model="item.projectId"
                                :disabled="!props.projects" density="compact" color="primary"
                                item-title="name" item-value="_id" variant="outlined" :items="getAvailableProjects(i)"
                                name="projectId" />
                        </v-col>
                        <v-col>
                            <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userCard.permissionLabel') }}</p>
                            <v-select hide-details data-test-id="userProfile-selectRole" v-model="item.permission"
                                :disabled="!props.permissions" density="compact" color="primary"
                                variant="outlined" :items="props.permissions" name="permission" />
                        </v-col>
                        <v-col cols="auto">
                            <v-btn variant="text" color="error" icon="mdi-delete-outline" :title="$t('mua.accountInviteMembers.removePermissionLabel')"
                                @click="projectsAccess.splice(i, 1)" />
                        </v-col>
                    </v-row>
                    <v-btn variant="tonal" color="primary" size="small" prepend-icon="mdi-plus" class="mt-3"
                        @click="projectsAccess.push({ projectId: '', permission: props.permissions[0] })">
                        {{ $t('mua.accountInviteMembers.addPermissionLabel') }}
                    </v-btn>
                </div>
            </v-card-text>
            <v-divider />
            <v-card-actions class="px-5 py-3">
                <v-spacer />
                <v-btn variant="text" data-test-id="userProfile-cancelBtn"
                    @click="dialogShown = false; role = props.data.role">{{ $t('mua.userCard.closeBtn') }}</v-btn>
                <v-btn color="primary" variant="flat" v-if="props.roles" data-test-id="userProfile-submitBtn"
                    @click="$emit('updateRoleEventHandler', { id: props.data._id, role, projectsAccess }); dialogShown = false">{{
                        $t('mua.userCard.submitBtn') }}</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>

</template>
