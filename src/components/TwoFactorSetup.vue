<script setup>
import { ref } from 'vue'
import { useUsersStore, useAdminsStore } from '../stores/index.js'

const props = defineProps({
  systemAdmin: Boolean
})

const userStore = props.systemAdmin ? useAdminsStore() : useUsersStore()

const code = ref('')
const qrCode = ref()
const secret = ref()
const recoverySecret = ref()
const dialog = ref(false)
const disableCode = ref('')

async function getCode () {
  const res = await userStore.getMFA()
  if (res.qrcode) {
    qrCode.value = res.qrcode
    secret.value = res.secret
  }
}

const disableMFA = async () => {
  const res = await userStore.disableMFA(disableCode.value)
  if (res.enabled === false) {
    disableCode.value = ''
    await userStore.readOne()
    getCode()
  }
}

const onSubmit = async () => {
  const res = await userStore.confirmMFA(code.value)
  if (res.enabled) {
    await userStore.readOne()
    recoverySecret.value = res.recoverySecret
    code.value = ''
    dialog.value = true
  }
}

getCode()
</script>
<template>
    <div class="d-flex flex-wrap mx-0 my-3 align-center justify-center">
        <v-card elevation="0" rounded="lg" class=" w-100">
            <p class="text-subtitle-1 font-weight-medium"> {{ $t('mua.twoFactorSetup.title') }} <span
                    v-if="userStore.user.twoFactor.enabled" class="font-weight-medium text-primary">{{ $t('mua.twoFactorSetup.isEnabled') }}</span></p>
            <v-divider />
            <div v-if="!userStore.user.twoFactor.enabled" class="d-flex flex-wrap ma-0 align-center justify-center">
                <v-col cols="12" md="6">
                    <div class="d-flex flex-column">
                        <p class="my-2" v-html="$t('mua.twoFactorSetup.steps.step1')"></p>
                        <p class="my-2" v-html="$t('mua.twoFactorSetup.steps.step2')"></p>
                        <p class="my-2" v-html="$t('mua.twoFactorSetup.steps.step3')"></p>
                    </div>
                </v-col>
                <v-col cols="12" md="6">
                    <div class="w-100 d-flex flex-column align-center justify-center">
                        <div
                            style="width: 210px; height: 210px; border: 1px solid #eee;border-radius: 10px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#fff;">
                            <v-img v-if="qrCode" :src="qrCode" width="210" height="210" cover alt="2FA QR" />
                            <div v-else style="color:#9aa3af; font-size: 13px;">
                                {{ $t('mua.twoFactorSetup.imagePlaceholder') }}
                            </div>
                        </div>
                        <p class="mt-4">{{ $t('mua.twoFactorSetup.orLabel') }}</p>
                        <div class="mt-4 align-center">
                            {{ $t('mua.twoFactorSetup.secretKeyLable') }}
                            <span class="text-grey-darken-1 font-weight-bold mt-2" style="user-select: all;">
                                {{ secret }}
                            </span>
                        </div>
                        <div class="mt-10 w-100" style="max-width: 360px;">
                            <p>{{ $t('mua.twoFactorSetup.codeLable') }}</p>
                            <v-text-field v-model="code" variant="outlined" density="comfortable" :placeholder="$t('mua.twoFactorSetup.codePlaceholder')"
                                hide-details @keydown.enter.prevent="onSubmit" style="width: 100%;" />
                            <v-btn block class="mt-3" size="large" color="primary" style="text-transform: uppercase;"
                                @click="onSubmit">
                                {{ $t('mua.twoFactorSetup.codeBtn') }}
                            </v-btn>
                        </div>
                    </div>
                </v-col>
            </div>
            <div v-else class="d-flex flex-wrap mx-0 mb-5 align-center justify-start w-100">
                <div class="my-2 d-flex flex-wrap align-center w-100">
                    <p class="text-body-2 font-weight-medium w-100 mt-5">{{ $t('mua.twoFactorSetup.disableTitle') }} </p>
                    <v-col cols="12" class="ma-0 pa-0" md="6">
                        <p> {{ $t('mua.twoFactorSetup.disableDescription') }} </p>
                    </v-col>
                    <v-col cols="12" class="ma-0 pa-0" md="6">
                        <div class="d-flex align-center">
                            <v-text-field v-model="disableCode" variant="outlined" density="compact" hide-details
                                :placeholder="$t('mua.twoFactorSetup.disableCodePlaceholder')" class="mr-2"
                                style="max-width: 160px;" @keydown.enter.prevent="disableCode && disableMFA()" />
                            <v-btn @click="disableMFA" :disabled="!disableCode" color="error" size="small">
                                {{ $t('mua.twoFactorSetup.disableBtn') }}
                            </v-btn>
                        </div>
                    </v-col>
                </div>
            </div>
        </v-card>

        <v-dialog v-model="dialog" max-width="520">
            <v-card rounded="lg">
                <div class="d-flex align-center pa-5">
                    <v-avatar color="warning" variant="tonal" rounded="lg" size="40" class="mr-3">
                        <v-icon icon="mdi-key-outline" />
                    </v-avatar>
                    <p class="text-h6 font-weight-medium flex-grow-1">{{ $t('mua.twoFactorSetup.dialog.title') }}</p>
                </div>
                <v-divider />
                <v-card-text class="pa-5">
                    <p class="text-body-2 text-medium-emphasis mb-5">{{ $t('mua.twoFactorSetup.dialog.description') }}</p>
                    <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.twoFactorSetup.dialog.keyLabel') }}</p>
                    <p class="text-center border rounded-lg bg-grey-lighten-4 pa-4 font-weight-medium" style="overflow-wrap: anywhere;">
                        {{ recoverySecret }}
                    </p>
                </v-card-text>
                <v-divider />
                <v-card-actions class="px-5 py-3">
                    <v-spacer />
                    <v-btn color="primary" variant="flat" @click="dialog = false">{{ $t('mua.twoFactorSetup.dialog.btnLabel') }}</v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </div>
</template>
