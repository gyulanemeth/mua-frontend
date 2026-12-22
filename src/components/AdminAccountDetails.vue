<script setup >
import { ref } from 'vue'

import Settings from './AdminSettings.vue'
import ChangeEmail from './AdminChangeEmail.vue'
import ChangePassword from './AdminChangePassword.vue'
import MyDetails from './AdminProfile.vue'

const emit = defineEmits(['updateNameHandler', 'deleteProfilePictureHandler', 'uploadProfilePictureHandler', 'updateEmailHandler', 'updatePasswordHandler', 'deleteEventHandler'])
const props = defineProps({
  data: Object
})

const changeTab = (tabId) => {
  tab.value = tabId
}

async function redirectDeleteProfilePictureHandler (cb) {
  emit('deleteProfilePictureHandler', cb)
}
async function redirectUploadProfilePictureHandler (data, cb) {
  emit('uploadProfilePictureHandler', data, cb)
}
async function redirectUpdateNameHandler (data) {
  emit('updateNameHandler', data)
}
async function redirectUpdateEmailHandler (data, cb) {
  emit('updateEmailHandler', data, cb)
}
async function redirectUpdatePasswordHandler (data, cb) {
  emit('updatePasswordHandler', data, cb)
}
async function redirectDeleteHandler (data) {
  emit('deleteEventHandler', data)
}

const tab = ref('me')

</script>

<template>

<div :class="`elevation-0 ${!$vuetify.display.mdAndUp? 'pa-0 ma-0':'pa-2'} rounded`">
    <v-layout style="z-index: 10;" class="d-flex flex-wrap align-end justify-end">
        <div class="ml-1 mb-3">
          <p class="text-h5 font-weight-medium" data-test-id="meDetails-userName">{{props.data.name}}</p>
          <p class="text-body-2 text-medium-emphasis">{{$t('mua.adminAccountDetails.header')}}</p>
        </div>
        <v-spacer />
    </v-layout>
    <v-layout style="z-index: 10;" class="d-flex flex-wrap">
        <v-card class="w-100 border rounded-lg" elevation="2">
            <v-tabs v-model="tab" color="primary" class="px-2">
                <v-tab value="me" to="/system-admins/me" color="primary" data-test-id="meDetails-meTab" prepend-icon="mdi-account-outline">{{$t('mua.adminAccountDetails.tabs.meLabel')}}</v-tab>
                <v-tab value="changePassword" to="/system-admins/change-password" data-test-id="meDetails-changePasswordTab" color="primary" prepend-icon="mdi-lock-outline">{{$t('mua.adminAccountDetails.tabs.changePasswordLabel')}}</v-tab>
                <v-tab value="changeEmail" to="/system-admins/change-email" data-test-id="meDetails-changeEmailTab" color="primary" prepend-icon="mdi-at">{{$t('mua.adminAccountDetails.tabs.changeEmailLabel')}}</v-tab>
                <v-tab value="settings" to="/system-admins/settings" data-test-id="meDetails-settingsTab" color="primary" prepend-icon="mdi-cog-outline">{{$t('mua.adminAccountDetails.tabs.settingsLabel')}}</v-tab>
            </v-tabs>
            <v-divider />
            <v-card-text class="pa-5">
                <v-window v-model="tab" >
                    <v-window-item value="me">
                        <MyDetails @updateNameHandler="redirectUpdateNameHandler" @deleteProfilePictureHandler="redirectDeleteProfilePictureHandler" @uploadProfilePictureHandler="redirectUploadProfilePictureHandler" @changeTab="changeTab" :email="props.data.email" :name="props.data.name" :profilePicture="props.data.profilePicture" />
                    </v-window-item>
                    <v-window-item value="changePassword">
                        <ChangePassword @updatePasswordHandler="redirectUpdatePasswordHandler" />
                    </v-window-item>
                    <v-window-item value="changeEmail">
                        <ChangeEmail @updateEmailHandler="redirectUpdateEmailHandler" :email="props.data.email" />
                    </v-window-item>
                    <v-window-item value="settings">
                        <Settings @deleteEventHandler="redirectDeleteHandler" :data="props.data" />
                    </v-window-item>
                </v-window>
            </v-card-text>
        </v-card>
    </v-layout>
</div>
</template>
