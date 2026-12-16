<script setup>
import { watchEffect, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import jwtDecode from 'jwt-decode'

import LoginForm from '../components/UserLoginForm.vue'
import LoginWithUrlFriendlyNameForm from '../components/UserLoginWithUrlFriendlyNameForm.vue'
import ResetPasswordForm from '../components/UserResetPasswordForm.vue'

import { useAccountsStore, useUsersStore } from '../stores/index.js'
import useSystemMessagesStore from '../stores/systemMessages.js'
import MFALoginForm from '../components/MFALoginForm.vue'

const accountsStore = useAccountsStore()
const usersStore = useUsersStore()
const route = useRoute()
const router = useRouter()

const tokenData = ref({})
const formData = ref()
const accountData = ref()
const twoFactorEnabled = ref()
const withCode = !!localStorage.getItem('loginWithCode')
const askCode = ref(false)
const code = ref('')
const codeProcessing = ref(false)

async function submitCode () {
  codeProcessing.value = true
  const res = await usersStore.verifyLoginCode(code.value)
  codeProcessing.value = false
  if (res.loginToken) {
    router.push({ path: '/accounts/login-select', query: { token: res.loginToken } })
  }
}

async function loadData () {
  if (route.name === 'accounts-login-with-urlFriendlyName') {
    accountData.value = await accountsStore.getAccountByUrlFriendlyName(route.params.urlFriendlyName)
    if (accountData.value.message) {
      return router.push('/accounts/')
    }
    formData.value = {
      _id: accountData.value._id,
      accountName: accountData.value.name,
      urlFriendlyName: accountData.value.urlFriendlyName
    }
  }
  if (route.query) {
    if (route.query.token) {
      try {
        tokenData.value = jwtDecode(route.query.token)
      } catch (error) {
        useSystemMessagesStore().addError({
          status: 400,
          name: 'VALIDATION_ERROR',
          message: 'Invalid token'
        })
        router.push('/accounts/')
      }
      if (route.name === 'accounts-create-password') {
        const res = await usersStore.createPassword({ token: route.query.token, id: tokenData.value.user._id, accountId: tokenData.value.account._id })
        if (res.success) {
          await accountsStore.readOne()
          await usersStore.readOne()
          useSystemMessagesStore().addSuccess({ message: 'Password added successfully' })
          return router.push(`/accounts/${accountsStore.account.urlFriendlyName}/me`)
        }
        return router.push('/accounts/')
      } else if (tokenData.value.account) {
        tokenData.value.accounts = [tokenData.value.account]
      }
    }
    if (route.name === 'accounts-forgot-password' || route.name === 'accounts-forgot-password-reset') {
      formData.value = false
      if (route.query.token) {
        formData.value = { email: tokenData.value.user.email, account: route.query.account ? tokenData.value.accounts.find(ele => ele._id === route.query.account) : tokenData.value.account }
      } else if (route.query.urlFriendlyName) {
        accountData.value = await accountsStore.getAccountByUrlFriendlyName(route.query.urlFriendlyName)
        if (accountData.value.message) {
          return router.push('/accounts/')
        }
        formData.value = { account: accountData.value }
      } else {
        useSystemMessagesStore().addError({
          status: 400,
          name: 'VALIDATION_ERROR',
          message: 'urlFriendlyName not found'
        })
        return router.push('/accounts/')
      }
    }
  }
}

async function handleForgotPasswordResetEvent (params, statusCallBack) {
  const res = await usersStore.resetForgotPassword(route.query.token, params.password, params.confirmPassword)
  statusCallBack()
  if (res?.twoFactorEnabled) {
    twoFactorEnabled.value = true
  }
}

async function handleForgotPasswordEvent (params, statusCallBack) {
  const res = await usersStore.sendForgotPassword({
    email: params.email,
    accountId: params.account._id,
    captchaText: params.captchaText,
    captchaProbe: params.captchaProbe,
    turnstileToken: params.turnstileToken
  })
  statusCallBack(!res.message && 'reset')
}

async function handleGetLoginAccountEvent (params, statusCallBack) {
  const res = await usersStore.loginGetAccounts({ ...params, withCode })
  if (res.codeToken) {
    askCode.value = true
    return
  }
  statusCallBack(!res.message ? (res.singleAccount ? 'magicLink' : 'selectAccount') : false)
}

async function handleLoginWithUrlFriendlyNameEvent (params, statusCallBack) {
  const res = await usersStore.loginWithUrlFriendlyName({ ...params, urlFriendlyName: route.params.urlFriendlyName })
  if (res.twoFactorEnabled) {
    twoFactorEnabled.value = true
    return true
  }
  statusCallBack(res.success)
  if (res.success) {
    await accountsStore.readOne(route.params.urlFriendlyName)
    router.push(`/accounts/${route.params.urlFriendlyName}/dashboard`)
  }
}

async function handleSendMagicLinkUrlFriendlyNameEvent (data, statusCallBack) {
  const res = await usersStore.sendMagicLinkUrlFriendlyName(route.params.urlFriendlyName, { ...data, withCode })
  if (res.codeToken) {
    askCode.value = true
    return
  }
  statusCallBack(!res.message)
}

async function handleLoginSelectEvent (accountId, statusCallBack) {
  const res = await usersStore.loginSelect(route.query.token, accountId)
  if (res.twoFactorEnabled) {
    twoFactorEnabled.value = true
    return
  }
  statusCallBack(res.success)
  if (res.success) {
    router.push('accounts/')
  }
}

watchEffect(async () => {
  loadData()
})

</script>

<template>

  <MFALoginForm v-if="twoFactorEnabled" />

  <v-layout v-else-if="askCode && !route.query.token" class="d-flex flex-column justify-center align-center h-100">
    <v-card class="ma-2 pa-6 rounded-xl elevation-2 text-center" width="80%" max-width="480px" @keydown.enter="submitCode">
      <v-icon size="48" color="primary" class="mb-3">mdi-email-lock-outline</v-icon>
      <p class="text-h6 mb-1">{{ $t('mua.loginCode.header') }}</p>
      <p class="text-body-2 text-medium-emphasis mb-4">{{ $t('mua.loginCode.message') }}</p>
      <v-text-field v-model="code" hide-details density="compact" class="mb-4 rounded" color="primary" variant="solo"
        inputmode="numeric" autocomplete="one-time-code" maxlength="6" autofocus />
      <v-btn block color="primary" :disabled="code.length !== 6" :loading="codeProcessing" @click="submitCode">
        {{ $t('mua.loginCode.submitBtn') }}
      </v-btn>
    </v-card>
  </v-layout>

  <ResetPasswordForm
    v-else-if="formData && (route.name === 'accounts-forgot-password' || route.name === 'accounts-forgot-password-reset')"
    :formData='formData' @handleForgotPasswordResetHandler="handleForgotPasswordResetEvent"
    @handleForgotPasswordHandler="handleForgotPasswordEvent" />

  <LoginWithUrlFriendlyNameForm v-else-if="formData && route.name === 'accounts-login-with-urlFriendlyName'"
    :formData='formData' @handleLoginWithUrlFriendlyName="handleLoginWithUrlFriendlyNameEvent"
    @twoFactorRequired="twoFactorEnabled = true"
    @handleSendMagicLinkHandler="handleSendMagicLinkUrlFriendlyNameEvent" />

  <LoginForm v-else-if="route.name === 'accounts-login' || route.name === 'accounts-login-select'"
    :tokenData="tokenData" @handleGetLoginAccountsHandler="handleGetLoginAccountEvent"
    @handleLoginSelectHandler="handleLoginSelectEvent" />

</template>
