<script setup>
import { ref } from 'vue'
import { useUsersStore } from '../stores/index.js'
import useSystemMessagesStore from '../stores/systemMessages.js'
import ConfirmDisconnectProviderDialog from './ConfirmDisconnectProviderDialog.vue'

const props = defineProps({
  accountId: String,
  userId: String
})

const userData = ref(useUsersStore().user)
const confirmDialogRef = ref()

const googleProvider = import.meta.env.VITE_AUTH_PROVIDERS?.includes('google')
const microsoftProvider = import.meta.env.VITE_AUTH_PROVIDERS?.includes('microsoft')
const githubProvider = import.meta.env.VITE_AUTH_PROVIDERS?.includes('github')
async function submitLinkToProvider (provider) {
  const res = await useUsersStore().linkToProvider({ provider, accountId: props.accountId, id: props.userId })
  if (res.redirectUrl) {
    const popup = window.open(res.redirectUrl, 'provider-link-popup', 'width=600,height=600')
    if (popup) {
      const interval = setInterval(async () => {
        try {
          const params = new URLSearchParams(popup.location.search)
          const successQuery = params.get('success')
          const failedQuery = params.get('failed')
          if (!popup.closed && (successQuery || failedQuery)) {
            clearInterval(interval)
            popup.close()
            if (successQuery) {
              useSystemMessagesStore().addSuccess({ name: 'Linked Successfully' })
              switch (provider) {
                case 'google':
                  userData.value.googleProfileId = true
                  break
                case 'microsoft':
                  userData.value.microsoftProfileId = true
                  break
                case 'github':
                  userData.value.githubProfileId = true
                  break
              }
            } else if (failedQuery) {
              useSystemMessagesStore().addError({ name: 'Authentication failed' })
            }
          }
        } catch (e) {
          console.error('Error accessing popup URL parameters:', e)
        }
      }, 500)
    }
  }
}

async function disconnect ({ provider, password }) {
  const res = await useUsersStore().disconnectProvider({ provider, accountId: props.accountId, id: props.userId, password })
  if (!res.message) {
    userData.value = res
    useSystemMessagesStore().addSuccess({ name: 'Disconnected Successfully' })
  }
}

</script>

<template>
  <div class="mb-5" v-if="googleProvider || microsoftProvider || githubProvider">
    <ConfirmDisconnectProviderDialog ref="confirmDialogRef" @okButtonPressed="(params) => disconnect(params)" />

    <p class="text-subtitle-1 font-weight-medium">{{ $t('mua.linkToProvider.header') }}</p>
    <v-divider />
    <v-row class="my-2">
      <v-col v-if="googleProvider" cols="auto" class="text-center justify-center align-center">
        <div>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="80px" height="80px">
            <path fill="#FFC107"
              d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
            <path fill="#FF3D00"
              d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
            <path fill="#4CAF50"
              d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
            <path fill="#1976D2"
              d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
          </svg>
        </div>
        <p v-if="userData.googleProfileId" class="mx-2 mb-2 text-caption font-weight-medium">{{
          $t('mua.linkToProvider.connectedLabel') }} <br> {{ userData.email }} </p>
        <p v-if="!userData.googleProfileId" class="mx-2 mb-2 text-caption font-weight-medium">{{
          $t('mua.linkToProvider.connectToLabel') }} <br> {{ $t('mua.linkToProvider.googleLabel') }}</p>
        <v-btn v-if="!userData.googleProfileId" @click="submitLinkToProvider('google')" class="pa-2 border"
          variant="text">
          <span class="mx-2 text-caption font-weight-medium">{{ $t('mua.linkToProvider.connectBtn') }}</span>
        </v-btn>
        <v-btn v-if="userData.googleProfileId"
          @click="confirmDialogRef.show({ provider: 'google', name: $t('mua.linkToProvider.googleLabel') })"
          class="pa-2 border" variant="text">
          <span class="mx-2 text-caption font-weight-medium">{{ $t('mua.linkToProvider.disconnectBtn') }}</span>
        </v-btn>
      </v-col>
      <v-col v-if="microsoftProvider" cols="auto" class="text-center justify-center align-center">
        <div>
          <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="80px" height="80px" viewBox="0 0 48 48">
            <path fill="#ff5722" d="M6 6H22V22H6z" transform="rotate(-180 14 14)"></path>
            <path fill="#4caf50" d="M26 6H42V22H26z" transform="rotate(-180 34 14)"></path>
            <path fill="#ffc107" d="M26 26H42V42H26z" transform="rotate(-180 34 34)"></path>
            <path fill="#03a9f4" d="M6 26H22V42H6z" transform="rotate(-180 14 34)"></path>
          </svg>
        </div>
        <p v-if="userData.microsoftProfileId" class="mx-2 mb-2 text-caption font-weight-medium"> {{
          $t('mua.linkToProvider.connectedLabel') }} <br> {{ userData.email }} </p>
        <p v-if="!userData.microsoftProfileId" class="mx-2 mb-2 text-caption font-weight-medium">{{
          $t('mua.linkToProvider.connectToLabel') }} <br> {{ $t('mua.linkToProvider.microsoftLabel') }} </p>
        <v-btn v-if="!userData.microsoftProfileId" @click="submitLinkToProvider('microsoft')" class="pa-2 border"
          variant="text">
          <span class="mx-2 text-caption font-weight-medium">{{ $t('mua.linkToProvider.connectBtn') }}</span>
        </v-btn>
        <v-btn v-if="userData.microsoftProfileId"
          @click="confirmDialogRef.show({ provider: 'microsoft', name: $t('mua.linkToProvider.microsoftLabel') })"
          class="pa-2 border" variant="text">
          <span class="mx-2 text-caption font-weight-medium">{{ $t('mua.linkToProvider.disconnectBtn') }}</span>
        </v-btn>
      </v-col>
      <v-col v-if="githubProvider" cols="auto" class="text-center justify-center align-center">
        <div>
          <!-- eslint-disable no-tabs -->
          <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="80px" height="80px" viewBox="0 0 72 72">
            <path
              d="M36,12c13.255,0,24,10.745,24,24c0,10.656-6.948,19.685-16.559,22.818c0.003-0.009,0.007-0.022,0.007-0.022	s-1.62-0.759-1.586-2.114c0.038-1.491,0-4.971,0-6.248c0-2.193-1.388-3.747-1.388-3.747s10.884,0.122,10.884-11.491	c0-4.481-2.342-6.812-2.342-6.812s1.23-4.784-0.426-6.812c-1.856-0.2-5.18,1.774-6.6,2.697c0,0-2.25-0.922-5.991-0.922	c-3.742,0-5.991,0.922-5.991,0.922c-1.419-0.922-4.744-2.897-6.6-2.697c-1.656,2.029-0.426,6.812-0.426,6.812	s-2.342,2.332-2.342,6.812c0,11.613,10.884,11.491,10.884,11.491s-1.097,1.239-1.336,3.061c-0.76,0.258-1.877,0.576-2.78,0.576	c-2.362,0-4.159-2.296-4.817-3.358c-0.649-1.048-1.98-1.927-3.221-1.927c-0.817,0-1.216,0.409-1.216,0.876s1.146,0.793,1.902,1.659	c1.594,1.826,1.565,5.933,7.245,5.933c0.617,0,1.876-0.152,2.823-0.279c-0.006,1.293-0.007,2.657,0.013,3.454	c0.034,1.355-1.586,2.114-1.586,2.114s0.004,0.013,0.007,0.022C18.948,55.685,12,46.656,12,36C12,22.745,22.745,12,36,12z">
            </path>
          </svg>
          <!-- eslint-enable no-tabs -->
        </div>
        <p v-if="userData.githubProfileId" class="mx-2 mb-2 text-caption font-weight-medium">{{
          $t('mua.linkToProvider.connectedLabel') }} <br> {{ userData.email }} </p>
        <p v-if="!userData.githubProfileId" class="mx-2 mb-2 text-caption font-weight-medium">{{
          $t('mua.linkToProvider.connectToLabel') }} <br> {{ $t('mua.linkToProvider.githubLabel') }} </p>
        <v-btn v-if="!userData.githubProfileId" @click="submitLinkToProvider('github')" class="pa-2 border"
          variant="text">
          <span class="mx-2 text-caption font-weight-medium">{{ $t('mua.linkToProvider.connectBtn') }}</span>
        </v-btn>
        <v-btn v-if="userData.githubProfileId"
          @click="confirmDialogRef.show({ provider: 'github', name: $t('mua.linkToProvider.githubLabel') })"
          class="pa-2 border" variant="text">
          <span class="mx-2 text-caption font-weight-medium">{{ $t('mua.linkToProvider.disconnectBtn') }}</span>
        </v-btn>
      </v-col>
    </v-row>

  </div>
</template>
