<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useAccountsStore } from '../stores/index.js'
import useSystemMessagesStore from '../stores/systemMessages.js'

const { t } = useI18n()
const store = useAccountsStore()

const props = defineProps({
  data: Object
})

const dialogShown = ref(false)
const processing = ref(false)
const password = ref()

async function deleteAccount () {
  const res = await store.deleteAccount(password.value)
  if (res.message) {
    processing.value = false
  } else {
    useSystemMessagesStore().addSuccess({ message: t('mua.deleteAccount.deleteAlert') })
  }
}

const show = () => {
  dialogShown.value = true
}

const hide = () => {
  dialogShown.value = false
  password.value = ''
}

defineExpose({
  show,
  hide
})

</script>

<template>
    <v-dialog tabindex="-1" @keydown.enter="processing = true; deleteAccount()" @keydown.esc="hide"
        v-model="dialogShown">
        <v-card rounded="lg" :width="!$vuetify.display.mdAndUp ? '100%' : '50%'" max-width="560" class="ma-auto">
            <div class="d-flex align-center pa-5">
                <v-avatar color="error" variant="tonal" rounded="lg" size="40" class="mr-3">
                    <v-icon icon="mdi-delete-outline" />
                </v-avatar>
                <div class="flex-grow-1" style="min-width: 0;">
                    <p class="text-h6 font-weight-medium"><span v-html="t('mua.deleteAccount.header', { name: props.data.name })"></span></p>
                </div>
                <v-btn icon="mdi-close" variant="text" size="small" @click="hide" />
            </div>
            <v-divider />
            <v-card-text class="pa-5">
                <v-alert type="error" variant="tonal" density="compact" icon="mdi-alert-outline" class="mb-5">
                    <div v-html="t('mua.deleteAccount.deleteAccountMessage', { name: props.data.name })"></div>
                </v-alert>
                <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.deleteAccount.passwordConfirmationHeader') }}</p>
                <v-text-field hide-details density="compact" color="error"
                    variant="outlined" name="password" type="password" prepend-inner-icon="mdi-lock-outline"
                    :placeholder="password || $t('mua.deleteAccount.passwordPlaceholder')" :value="password"
                    @update:modelValue="res => password = res.replace(/[^a-z0-9!@#$%^&* \.,_-]/gim, '')" required />
            </v-card-text>
            <v-divider />
            <v-card-actions class="px-5 py-3">
                <v-spacer />
                <v-btn variant="text" data-test-id="formDialog-cancelBtn" @click="hide">{{ t('mua.deleteAccount.cancelBtn') }}</v-btn>
                <v-btn color="error" variant="flat" :disabled="!password" :loading="processing" @click="processing = true; deleteAccount()">
                    {{ t('mua.deleteAccount.deleteBtn') }}
                </v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>
</template>
