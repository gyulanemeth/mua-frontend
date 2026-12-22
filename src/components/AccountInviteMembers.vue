<script setup>
import { ref } from 'vue'

const props = defineProps({
  name: String,
  roles: Array,
  permissions: Array,
  projects: Array
})

const processing = ref(false)
const dialogShown = ref(false)
const data = ref({
  name: props.name,
  projectsAccess: [{ projectId: '', permission: props.permissions[0] }]
})
const cb = ref()

const resetForm = () => {
  Object.keys(data.value).forEach(key => {
    data.value[key] = ''
  })
  data.value = {
    name: props.name,
    projectsAccess: [{ projectId: '', permission: props.permissions[0] }]
  }
}

const getAvailableProjects = (rowIndex) => {
  const selectedIds = data.value.projectsAccess
    .map((item, i) => i !== rowIndex ? item.projectId : null)
    .filter(Boolean)

  return (props.projects || []).filter(project => !selectedIds.includes(project._id))
}

const show = () => {
  data.value = {
    name: props.name,
    projectsAccess: [{ projectId: '', permission: props.permissions[0] }]
  }
  dialogShown.value = true
}

const hide = () => {
  dialogShown.value = false
  cb.value = undefined
  resetForm()
}

defineExpose({
  show,
  hide
})

</script>

<template>
    <v-dialog v-model="dialogShown" tabindex="-1"
        @keydown.enter="processing = true; $emit('inviteEventHandler', data, (res) => { if (res) { cb = res } resetForm(); processing = false })"
        @keydown.esc="hide">
        <v-card rounded="lg" :width="!$vuetify.display.mdAndUp ? '100%' : '50%'" max-width="720" class="ma-auto">
            <div class="d-flex align-center pa-5">
                <v-avatar color="primary" variant="tonal" rounded="lg" size="40" class="mr-3">
                    <v-icon icon="mdi-account-plus-outline" />
                </v-avatar>
                <p class="text-h6 font-weight-medium flex-grow-1">{{ $t('mua.accountInviteMembers.header') }}</p>
                <v-btn icon="mdi-close" variant="text" size="small" @click="dialogShown = false; cb = undefined; resetForm()" />
            </div>
            <v-divider />
            <v-card-text class="pa-5">
                <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.accountInviteMembers.accountLabel') }}</p>
                <v-text-field hide-details density="compact" class="mb-4" color="primary"
                    variant="outlined" placeholder="currentAccount" name="name" disabled v-model="data.name"
                    required />
                <v-row>
                    <v-col cols="12" md="6" class="pb-0">
                        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.accountInviteMembers.emailLabel') }}</p>
                        <v-text-field hide-details data-test-id="inviteMember-emailField" density="compact"
                            class="mb-4" color="primary" variant="outlined" name="email" type="email"
                            :placeholder="data.email || $t('mua.accountInviteMembers.emailPlaceHolder')"
                            :value="data.email"
                            @update:modelValue="res => data.email = res.replace(/[^a-z0-9+@ \.,_-]/gim, '')"
                            required />
                    </v-col>
                    <v-col cols="12" md="6" class="pb-0">
                        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.accountInviteMembers.confirmEmailLabel') }}</p>
                        <v-text-field hide-details density="compact" data-test-id="inviteMember-emailAgainField"
                            class="mb-4" color="primary" variant="outlined" name="confirmEmail" type="email"
                            :placeholder="data.confirmEmail || $t('mua.accountInviteMembers.confirmEmailPlaceHolder')"
                            :value="data.confirmEmail"
                            @update:modelValue="res => data.confirmEmail = res.replace(/[^a-z0-9+@ \.,_-]/gim, '')"
                            required />
                    </v-col>
                </v-row>
                <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.accountInviteMembers.roleLabel') }}</p>
                <v-select hide-details data-test-id="userProfile-selectRole" v-model="data.role"
                    :disabled="!props.roles" density="compact" color="primary" class="mb-4"
                    variant="outlined" :items="props.roles" name="role" />

                <div v-if="data.role === 'client'">
                    <v-alert type="info" variant="tonal" density="compact" class="mb-4">
                        <div v-html="$t('mua.accountInviteMembers.clientBanner')"></div>
                    </v-alert>
                    <v-row v-for="(item, i) in data.projectsAccess" :key="i" class="align-end" dense>
                        <v-col cols="6">
                            <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.accountInviteMembers.projectLabel') }}</p>
                            <v-select hide-details data-test-id="userProfile-selectRole" v-model="item.projectId"
                                :disabled="!props.projects" density="compact" color="primary"
                                item-title="name" item-value="_id" variant="outlined" :items="getAvailableProjects(i)"
                                name="projectId" />
                        </v-col>
                        <v-col>
                            <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.accountInviteMembers.permissionLabel') }}</p>
                            <v-select hide-details data-test-id="userProfile-selectRole" v-model="item.permission"
                                :disabled="!props.permissions" density="compact" color="primary"
                                variant="outlined" :items="props.permissions" name="permission" />
                        </v-col>
                        <v-col cols="auto">
                            <v-btn variant="text" color="error" icon="mdi-delete-outline" :title="$t('mua.accountInviteMembers.removePermissionLabel')"
                                @click="data.projectsAccess.splice(i, 1)" />
                        </v-col>
                    </v-row>
                    <v-btn variant="tonal" color="primary" size="small" prepend-icon="mdi-plus" class="mt-3"
                        @click="data.projectsAccess.push({ projectId: '', permission: props.permissions[0] })">
                        {{ $t('mua.accountInviteMembers.addPermissionLabel') }}
                    </v-btn>
                </div>

                <v-alert v-if="cb" type="success" variant="tonal" density="compact" class="mt-4">
                    <span data-test-id="inviteMember-headerCb">{{ $t('mua.accountInviteMembers.cb.header') }}</span>
                </v-alert>
            </v-card-text>
            <v-divider />
            <v-card-actions class="px-5 py-3">
                <v-spacer />
                <v-btn variant="text" data-test-id="inviteMember-cancelBtn"
                    @click="dialogShown = false; cb = undefined; resetForm()">{{
                        $t('mua.accountInviteMembers.closeBtn') }}</v-btn>
                <v-btn color="primary" variant="flat" data-test-id="inviteMember-submitBtn" :loading="processing"
                    @click="processing = true; cb = null; $emit('inviteEventHandler', data, (res) => { if (res) { cb = res } resetForm(); processing = false })">
                    {{ $t('mua.accountInviteMembers.submitBtn') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>
