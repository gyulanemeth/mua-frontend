<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ImgCropper from './ImageCropper.vue'

const { tm } = useI18n()

const props = defineProps({
  name: String,
  header: String,
  inputs: Array,
  btnTitle: String
})

const route = useRoute()
const operation = computed(() => route.name === 'system-admins' ? tm('mua.adminCreateDialog.operation.admins') : tm('mua.adminCreateDialog.operation.accounts'))

const dialogShown = ref(false)
const processing = ref(false)
const data = ref({})
const cb = ref()
const logo = ref(import.meta.env.BASE_URL + 'placeholder.jpg')
const previewUrl = ref(null)
const showCropperDialog = ref(false)

const show = () => {
  dialogShown.value = true
}

const resetForm = () => {
  Object.keys(data.value).forEach(key => {
    data.value[key] = null
  })
  previewUrl.value = null
}

const openFileInput = () => {
  showCropperDialog.value = true
}

const previewImage = (file) => {
  data.value.logo = file
  showCropperDialog.value = false
  const reader = new FileReader()
  reader.onload = () => {
    previewUrl.value = reader.result
  }
  reader.readAsDataURL(file)
}

defineExpose({
  show,
  hide: resetForm
})
</script>

<template>
    <v-dialog v-model="dialogShown" scrollable style="z-index: 1500;" @keydown.esc="resetForm" @keydown.enter="processing = true; $emit('inviteEventHandler', data, (res) => { if(res){ cb = res} processing = false; resetForm() })" >

        <v-card rounded="lg" :width="!$vuetify.display.mdAndUp ? '100%' : '50%'" max-width="640" class="ma-auto">
            <div class="d-flex align-center pa-5">
                <v-avatar color="primary" variant="tonal" rounded="lg" size="40" class="mr-3">
                    <v-icon :icon="route.name === 'system-admins' ? 'mdi-account-plus-outline' : 'mdi-domain-plus'" />
                </v-avatar>
                <p class="text-h6 font-weight-medium flex-grow-1">{{ props.header }}</p>
                <v-btn icon="mdi-close" variant="text" size="small" @click="dialogShown = false; cb = undefined; resetForm()" />
            </div>
            <v-divider />
            <v-card-text class="pa-5">
                <div v-for="(input, i) in props.inputs" :key="i" class="mb-4">
                    <p class="text-body-2 font-weight-medium mb-1">{{ input.label }}</p>
                    <div v-if="input.type === 'file'" class="d-flex align-center">
                        <v-avatar rounded="lg" size="72" class="border mr-4">
                            <v-img :src="previewUrl || logo" cover />
                        </v-avatar>
                        <div>
                            <v-btn @click="openFileInput" variant="tonal" color="primary" size="small" prepend-icon="mdi-image-plus"
                                :data-test-id="`formDialog-field-${i}`" type="file">{{ input.placeholder }}</v-btn>
                        </div>
                    </div>
                    <v-text-field v-else hide-details density="compact" :data-test-id="`formDialog-field-${i}`"
                        color="primary" variant="outlined"
                        :placeholder="input.placeholder" :name="input.name" v-model="data[input.name]"
                        :type="input.type" required />
                </div>
                <v-alert v-if="cb" data-test-id="formDialog-cb" type="success" variant="tonal" density="compact">
                    {{ $t('mua.adminCreateDialog.cb.message') }}
                </v-alert>
            </v-card-text>
            <v-divider />
            <v-card-actions class="px-5 py-3">
                <v-spacer />
                <v-btn variant="text" data-test-id="formDialog-cancelBtn"
                    @click="dialogShown = false; cb = undefined; resetForm()">{{ $t('mua.adminCreateDialog.cb.closeBtn') }}</v-btn>
                <v-btn color="primary" variant="flat" v-if="operation === $t('mua.adminCreateDialog.operation.accounts')"
                    data-test-id="formDialog-submitBtn" :loading="processing"
                    @click="processing = true; $emit('createEventHandler', data, () => { processing = false; dialogShown = false }); resetForm()">
                    {{ operation }}
                </v-btn>
                <v-btn color="primary" variant="flat" v-else-if="cb" data-test-id="formDialog-resetBtn" @click="cb = null">{{
                    $t('mua.adminCreateDialog.cb.resetbtn') }}</v-btn>
                <v-btn color="primary" variant="flat" v-else data-test-id="formDialog-inviteAnotherBtn" :loading="processing"
                    @click="processing = true; $emit('inviteEventHandler', data, (res) => { if(res){ cb = res} processing = false; resetForm() })">
                    {{ operation }}
                </v-btn>
            </v-card-actions>
        </v-card>
        <ImgCropper v-if="showCropperDialog" @uploadProfilePictureHandler="previewImage" @closeCropperHandler="processing = false; showCropperDialog = false" />

    </v-dialog>
</template>
