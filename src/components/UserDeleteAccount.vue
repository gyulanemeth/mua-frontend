<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({
  data: Object
})

const route = useRoute()

const password = ref()
const dialogShown = ref()

const resetForm = () => {
  password.value = null
  dialogShown.value = false
}

const show = () => {
  dialogShown.value = true
}

defineExpose({
  show,
  hide: resetForm
})

</script>

<template>

    <v-dialog v-model="dialogShown" tabindex="-1"
        @keydown.enter="$emit('deleteEventHandler', { id: props.data._id, password, accountId: props.data.accountId }); resetForm()"
        @keydown.esc="resetForm">
        <template v-slot:activator="{ props }">
            <v-btn v-if="route.name !== 'accounts-settings'" color="error" data-test-id="open-deleteAccount-dialog"
                variant="text" v-bind="props">{{ $t('mua.userDeleteAccount.openBtn') }}</v-btn>
        </template>
        <v-card rounded="lg" :width="!$vuetify.display.mdAndUp ? '100%' : '50%'" max-width="560" class="ma-auto">
            <div class="d-flex align-center pa-5">
                <v-avatar color="error" variant="tonal" rounded="lg" size="40" class="mr-3">
                    <v-icon icon="mdi-delete-outline" />
                </v-avatar>
                <div class="flex-grow-1" style="min-width: 0;">
                    <p class="text-h6 font-weight-medium">{{ $t('mua.userDeleteAccount.header') }} “{{ props.data.name || props.data.email }}”?</p>
                    <p class="text-body-2 text-medium-emphasis">{{ $t('mua.userDeleteAccount.subheader') }}</p>
                </div>
                <v-btn icon="mdi-close" variant="text" size="small" @click="resetForm" />
            </div>
            <v-divider />
            <v-card-text class="pa-5">
                <p class="text-body-2 font-weight-medium mb-1">{{ $t('mua.userDeleteAccount.passwordConfirmationHeader') }}</p>
                <v-text-field hide-details data-test-id="deleteAccount-passwordField" density="compact"
                    color="error" variant="outlined" name="password" type="password"
                    prepend-inner-icon="mdi-lock-outline"
                    :placeholder="password || $t('mua.userDeleteAccount.passwordPlaceholder')" :value="password"
                    @update:modelValue="res => password = res.replace(/[^a-z0-9!@#$%^&* \.,_-]/gim, '')"
                    required />
            </v-card-text>
            <v-divider />
            <v-card-actions class="px-5 py-3">
                <v-spacer />
                <v-btn variant="text" data-test-id="deleteAccount-submitBtn"
                    @click="resetForm">{{ $t('mua.userDeleteAccount.closeBtn') }}</v-btn>
                <v-btn color="error" variant="flat" data-test-id="deleteAccount-cancelBtn"
                    @click="$emit('deleteEventHandler', { id: props.data._id, password, accountId: props.data.accountId }); resetForm()">{{
                        $t('mua.userDeleteAccount.submitBtn') }}</v-btn>
            </v-card-actions>
        </v-card>
    </v-dialog>

</template>
