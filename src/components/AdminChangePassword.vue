<script setup >
import { ref } from 'vue'
import useSystemMessagesStore from '../stores/systemMessages.js'

const show = ref({ oldPassword: false, newPassword: false, confirmNewPassword: false })
const data = ref({})
const processing = ref(false)

const resetForm = () => {
  data.value = {
    oldPassword: null,
    newPassword: null,
    confirmNewPassword: null
  }
}

</script>

<template>
    <div style="max-width: 560px;" class="pt-2">
        <p class="text-subtitle-1 font-weight-medium mb-4">{{ $t('mua.adminChangePassword.header') }}</p>
        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.adminChangePassword.oldPasswordLabel') }}</p>
        <v-text-field hide-details density="compact" data-test-id="meDetails-changePasswordTab-oldPassword" class="mb-4" color="primary" variant="outlined" name="oldPassword"
            :type="show.oldPassword ? 'text' : 'password'" :append-inner-icon="show.oldPassword ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
            @click:append-inner="show.oldPassword = !show.oldPassword"
            :placeholder="data.oldPassword || $t('mua.adminChangePassword.oldPasswordPlaceholder')" :value="data.oldPassword"
            @update:modelValue="res => data.oldPassword = res.replace(/[^a-z0-9!@#$%^&* \.,_-]/gim, '')" />
        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.adminChangePassword.newPasswordLabel') }}</p>
        <v-text-field hide-details density="compact" data-test-id="meDetails-changePasswordTab-newPassword" class="mb-4" color="primary" variant="outlined" name="newPassword"
            :type="show.newPassword ? 'text' : 'password'" :append-inner-icon="show.newPassword ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
            @click:append-inner="show.newPassword = !show.newPassword"
            :placeholder="data.newPassword || $t('mua.adminChangePassword.newPasswordPlaceholder')" :value="data.newPassword"
            @update:modelValue="res => data.newPassword = res.replace(/[^a-z0-9!@#$%^&* \.,_-]/gim, '')" />
        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.adminChangePassword.confirmNewPasswordLabel') }}</p>
        <v-text-field hide-details density="compact" data-test-id="meDetails-changePasswordTab-newPasswordAgain" class="mb-4" color="primary" variant="outlined" name="confirmNewPassword"
            :type="show.confirmNewPassword ? 'text' : 'password'" :append-inner-icon="show.confirmNewPassword ? 'mdi-eye-outline' : 'mdi-eye-off-outline'"
            @click:append-inner="show.confirmNewPassword = !show.confirmNewPassword"
            :placeholder="data.confirmNewPassword || $t('mua.adminChangePassword.confirmNewPasswordPlaceholder')" :value="data.confirmNewPassword"
            @update:modelValue="res => data.confirmNewPassword = res.replace(/[^a-z0-9!@#$%^&* \.,_-]/gim, '')" />
        <v-btn color="primary" variant="flat" class="mt-2" data-test-id="meDetails-changePasswordTab-submitBtn" :loading="processing"
            @click="processing = true; $emit('updatePasswordHandler', data, (res) => { res && useSystemMessagesStore().addSuccess({message: $t('mua.adminChangePassword.successAlert')}); resetForm(); processing = false })">
            {{ $t('mua.adminChangePassword.submitBtn') }}
        </v-btn>
    </div>
</template>
