<script setup >
import { ref } from 'vue'
import useSystemMessagesStore from '../stores/systemMessages.js'

const props = defineProps({
  email: String
})

const processing = ref(false)
const data = ref({
  email: props.email
})

const resetForm = () => {
  data.value = {
    email: props.email,
    newEmail: null,
    confirmNewEmail: null
  }
}

</script>

<template>
    <div style="max-width: 560px;" class="pt-2">
        <p class="text-subtitle-1 font-weight-medium mb-4">{{ $t('mua.userChangeEmail.header') }}</p>
        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userChangeEmail.currentEmailLabel') }}</p>
        <v-text-field hide-details density="compact" class="mb-4" variant="outlined" name="currentEmail" v-model="data.email" disabled />
        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userChangeEmail.newEmailLabel') }}</p>
        <v-text-field hide-details density="compact" data-test-id="meDetails-changeEmailTab-newEmail" class="mb-4" color="primary" variant="outlined" name="newEmail"
            :placeholder="data.newEmail || $t('mua.userChangeEmail.newEmailPlaceHolder')" :value="data.newEmail"
            @update:modelValue="res => data.newEmail = res.replace(/[^a-z0-9+@ \.,_-]/gim, '')" />
        <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userChangeEmail.confirmEmailLabel') }}</p>
        <v-text-field hide-details density="compact" data-test-id="meDetails-changeEmailTab-newEmailAgain" class="mb-4" color="primary" variant="outlined" name="confirmNewEmail"
            :placeholder="data.confirmNewEmail || $t('mua.userChangeEmail.confirmEmailPlaceHolder')" :value="data.confirmNewEmail"
            @update:modelValue="res => data.confirmNewEmail = res.replace(/[^a-z0-9+@ \.,_-]/gim, '')" />
        <v-btn color="primary" variant="flat" class="mt-2" data-test-id="meDetails-changeEmailTab-submitBtn" :loading="processing"
            @click="processing = true; $emit('updateEmailHandler', data, (res) => { res && useSystemMessagesStore().addSuccess({name: $t('mua.userChangeEmail.cb.message'), message: $t('mua.userChangeEmail.cb.header') }); resetForm(); processing = false })">
            {{ $t('mua.userChangeEmail.submitBtn') }}
        </v-btn>
    </div>
</template>
