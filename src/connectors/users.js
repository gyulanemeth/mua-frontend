import {
  createGetConnector,
  createPostConnector,
  createPatchConnector,
  createDeleteConnector,
  createPostBinaryConnector
} from 'standard-json-api-connectors'
import jwtDecode from 'jwt-decode'

import RouteError from '../errors/RouteError.js'

export default function (fetch, apiUrl) {
  const generateAdditionalHeaders = (params) => {
    return { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
  }

  const generateUserRoute = (params, query) => `/v1/accounts/${params.accountId}/users${params.id ? '/' + params.id : ''}`

  const generateAccessTokenRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/access-token`

  const generatePatchNameRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/name`

  const generatePatchPasswordRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/password`

  const generatePatchCreatePasswordRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/create-password`

  const generatePatchRoleRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/role`

  const generatePatchEmailRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/email`

  const generatePatchDisconnectProviderRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/provider/${params.provider}`

  const generateDisconnectPermissionRoute = (params) => `/v1/${params.type}/permission/disconnect`

  const generatePatchConfirmEmailRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/email-confirm`

  const generateLoginGetAccountsRoute = () => '/v1/accounts/login'

  const generateLoginRoute = (params) => `/v1/accounts/${params.id}/login`

  const generateDeletePermissionRoute = (params) => `/v1/${params.type}/permission/delete`

  const generateLoginWithUrlFriendlyNameRoute = (params) => `/v1/accounts/${params.id}/login/url-friendly-name`

  const generateReFinalizeRegistrationRoute = (params) => `/v1/accounts/${params.accountId}/users/${params.userId}/resend-finalize-registration`

  const generateUploadImage = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/profile-picture`

  const generateGetProjectsRoute = (params) => `/v1/accounts/${params.accountId}/projects-for-access`

  const generateMFARoute = (params) => `/v1/accounts/${params.accountId}/users/${params.id}/mfa`

  const getUserList = createGetConnector(fetch, apiUrl, generateUserRoute, generateAdditionalHeaders)
  const del = createDeleteConnector(fetch, apiUrl, generateUserRoute, () => ({ Authorization: `Bearer ${localStorage.getItem('delete-permission-token')}` }))
  const getUser = createGetConnector(fetch, apiUrl, generateUserRoute, generateAdditionalHeaders)
  const getToken = createGetConnector(fetch, apiUrl, generateAccessTokenRoute, () => ({ Authorization: `Bearer ${localStorage.getItem('loginToken')}` }))
  const updateName = createPatchConnector(fetch, apiUrl, generatePatchNameRoute, generateAdditionalHeaders)
  const updatePassword = createPatchConnector(fetch, apiUrl, generatePatchPasswordRoute, generateAdditionalHeaders)
  const patchCreatePassword = createPatchConnector(fetch, apiUrl, generatePatchCreatePasswordRoute, () => ({ Authorization: `Bearer ${localStorage.getItem('createPasswordToken')}` }))
  const updateRole = createPatchConnector(fetch, apiUrl, generatePatchRoleRoute, generateAdditionalHeaders)
  const postLogin = createPostConnector(fetch, apiUrl, generateLoginRoute, () => ({ Authorization: `Bearer ${localStorage.getItem('loginToken')}` }))
  const postLoginGetEmails = createPostConnector(fetch, apiUrl, generateLoginGetAccountsRoute)
  const postLoginWithProvider = createPostConnector(fetch, apiUrl, (params) => `/v1/accounts/${params.id}/login/provider/${params.provider}`)
  const postLinkToProvider = createPostConnector(fetch, apiUrl, (params) => `/v1/accounts/${params.accountId}/users/${params.id}/link/provider/${params.provider}`, generateAdditionalHeaders)
  const postCreateWithProvider = createPostConnector(fetch, apiUrl, (params) => `/v1/accounts/create-account/provider/${params.provider}`)
  const updateEmail = createPatchConnector(fetch, apiUrl, generatePatchEmailRoute, generateAdditionalHeaders)
  const confirmEmailUpdate = createPatchConnector(fetch, apiUrl, generatePatchConfirmEmailRoute, () => ({ Authorization: `Bearer ${localStorage.getItem('verifyEmailToken')}` }))
  const delPermissionUser = createPostConnector(fetch, apiUrl, generateDeletePermissionRoute, generateAdditionalHeaders)
  const delPermissionAdmin = createPostConnector(fetch, apiUrl, generateDeletePermissionRoute, generateAdditionalHeaders)
  const deleteProfilePictureRoute = createDeleteConnector(fetch, apiUrl, (params) => `/v1/accounts/${params.accountId}/users/${params.id}/profile-picture`, generateAdditionalHeaders)
  const postLoginUrlFriendlyName = createPostConnector(fetch, apiUrl, generateLoginWithUrlFriendlyNameRoute)
  const postReFinalizeRegistration = createPostConnector(fetch, apiUrl, generateReFinalizeRegistrationRoute)
  const postUploadImage = createPostBinaryConnector(fetch, apiUrl, 'profilePicture', generateUploadImage, generateAdditionalHeaders)
  const patchDisconnectProvider = createPatchConnector(fetch, apiUrl, generatePatchDisconnectProviderRoute, () => ({ Authorization: `Bearer ${localStorage.getItem('disconnect-permission-token')}` }))
  const disconnectPermissionUser = createPostConnector(fetch, apiUrl, generateDisconnectPermissionRoute, generateAdditionalHeaders)
  const getProjectsRoute = createGetConnector(fetch, apiUrl, generateGetProjectsRoute, generateAdditionalHeaders)
  const getMFARoute = createGetConnector(fetch, apiUrl, generateMFARoute, generateAdditionalHeaders)
  const confirmMFARoute = createPostConnector(fetch, apiUrl, generateMFARoute, generateAdditionalHeaders)
  const disableMFARoute = createDeleteConnector(fetch, apiUrl, (params) => `${generateMFARoute(params)}?code=${encodeURIComponent(params.code)}`, generateAdditionalHeaders)
  const postMFALogin = createPostConnector(fetch, apiUrl, () => '/v1/accounts/mfa-login', () => ({ Authorization: `Bearer ${localStorage.getItem('two-factor-login')}` }))
  const postMagicLinkVerify = createPostConnector(fetch, apiUrl, (params) => `/v1/accounts/${params.id}/login/magic-link/verify`, () => ({ Authorization: `Bearer ${localStorage.getItem('magicLinkToken')}` }))
  const postLoginSelect = createPostConnector(fetch, apiUrl, (params) => `/v1/accounts/${params.id}/login/select`, () => ({ Authorization: `Bearer ${localStorage.getItem('loginToken')}` }))
  const postMagicLinkUrlFriendlyName = createPostConnector(fetch, apiUrl, (params) => `/v1/accounts/${params.id}/login/url-friendly-name/magic-link`)
  const postLoginCode = createPostConnector(fetch, apiUrl, () => '/v1/accounts/login/code', () => ({ Authorization: `Bearer ${localStorage.getItem('loginCodeToken')}` }))

  const list = async function (param, query) {
    if (!param) {
      throw new RouteError('Account id is required')
    }
    const res = await getUserList(param, query)
    return res
  }

  const listProjects = async function (param, query) {
    if (!param) {
      throw new RouteError('Account id is required')
    }
    const res = await getProjectsRoute(param, query)
    return res
  }

  const getMFA = async function (params) {
    if (!params || !params.accountId || !params.id) {
      throw new RouteError('User id and account id are required')
    }
    const res = await getMFARoute({ id: params.id, accountId: params.accountId })
    return res
  }

  const disableMFA = async function (params) {
    if (!params || !params.accountId || !params.id || !params.code) {
      throw new RouteError('User id, account id and code are required')
    }
    const res = await disableMFARoute({ id: params.id, accountId: params.accountId, code: params.code })
    return res
  }

  const confirmMFA = async function (params, body) {
    if (!params || !body || !params.accountId || !params.id || !body.code) {
      throw new RouteError('User id, account id and code are required')
    }
    const res = await confirmMFARoute({ id: params.id, accountId: params.accountId }, { code: body.code })
    return res
  }

  const readOne = async function (data) {
    if (!data || !data.accountId || !data.id) {
      throw new RouteError('User id and account id are required')
    }
    const res = await getUser({ id: data.id, accountId: data.accountId })
    return res
  }

  const getAccessToken = async function (data) {
    if (!data || !data.accountId || !data.id) {
      throw new RouteError('User id and account id are required')
    }
    const res = await getToken({ id: data.id, accountId: data.accountId })
    if (res.accessToken) {
      localStorage.setItem('accessToken', res.accessToken)
      localStorage.removeItem('loginToken')
    }
    return res
  }

  const loginWithProvider = async function (params) {
    if (!params || !params.id) {
      throw new RouteError('Account id is required')
    }
    const res = await postLoginWithProvider(params)
    return res
  }

  const createWithProvider = async function (params, data) {
    const res = await postCreateWithProvider(params, data)
    return res
  }

  const linkToProvider = async function (params) {
    if (!params || !params.accountId || !params.id) {
      throw new RouteError('User id and account id are required')
    }
    const res = await postLinkToProvider(params)
    return res
  }

  const loginGetAccounts = async function (formData) {
    if (!formData || !formData.email) {
      throw new RouteError('User email is required')
    }
    const res = await postLoginGetEmails({}, { email: formData.email, captchaText: formData.captchaText, captchaProbe: formData.captchaProbe, turnstileToken: formData.turnstileToken, withCode: formData.withCode })
    if (res.codeToken) {
      localStorage.setItem('loginCodeToken', res.codeToken)
    }
    return res
  }

  const login = async function (formData) {
    if (!formData || !formData.password || !formData.accountId) {
      throw new RouteError('User password is required')
    }
    const res = await postLogin({ id: formData.accountId }, { password: formData.password })
    if (res.loginToken) {
      localStorage.setItem('loginToken', res.loginToken)
    }
    if (res.twoFactorLoginToken) {
      localStorage.setItem('two-factor-login', res.twoFactorLoginToken)
    }
    return res
  }

  const sendMagicLinkUrlFriendlyName = async function (urlFriendlyName, formData) {
    if (!urlFriendlyName || !formData?.email) {
      throw new RouteError('urlFriendlyName and email are required')
    }
    const res = await postMagicLinkUrlFriendlyName({ id: urlFriendlyName }, { email: formData.email, captchaText: formData.captchaText, captchaProbe: formData.captchaProbe, turnstileToken: formData.turnstileToken, withCode: formData.withCode })
    if (res.codeToken) {
      localStorage.setItem('loginCodeToken', res.codeToken)
    }
    return res
  }

  const verifyLoginCode = async function (code) {
    if (!code) {
      throw new RouteError('Code is required')
    }
    const res = await postLoginCode({}, { code })
    localStorage.removeItem('loginCodeToken')
    return res
  }

  const loginSelect = async function (accountId) {
    if (!accountId) {
      throw new RouteError('Account id is required')
    }
    const res = await postLoginSelect({ id: accountId }, {})
    if (res.loginToken) {
      localStorage.setItem('loginToken', res.loginToken)
    }
    if (res.twoFactorLoginToken) {
      localStorage.setItem('two-factor-login', res.twoFactorLoginToken)
    }
    return res
  }

  const verifyMagicLink = async function (accountId) {
    if (!accountId) {
      throw new RouteError('Account id is required')
    }
    const res = await postMagicLinkVerify({ id: accountId }, {})
    if (res.loginToken) {
      localStorage.setItem('loginToken', res.loginToken)
    }
    if (res.twoFactorLoginToken) {
      localStorage.setItem('two-factor-login', res.twoFactorLoginToken)
    }
    return res
  }

  const MFALogin = async function (formData) {
    if (!formData || (!formData.code && !formData.recoveryCode)) {
      throw new RouteError('Two factor code is required')
    }
    const res = await postMFALogin({}, formData)
    if (res.loginToken) {
      localStorage.setItem('loginToken', res.loginToken)
    }
    return res.loginToken
  }

  const reSendfinalizeRegistrationEmail = async function (data) {
    if (!data || !data.userId || !data.accountId) {
      throw new RouteError('User id and account id are required')
    }
    const res = await postReFinalizeRegistration({ userId: data.userId, accountId: data.accountId })
    return res
  }

  const loginWithUrlFriendlyName = async function (formData) {
    if (!formData || !formData.password || !formData.urlFriendlyName) {
      throw new RouteError('User password is required')
    }
    const res = await postLoginUrlFriendlyName({ id: formData.urlFriendlyName }, { password: formData.password, email: formData.email })
    if (res.loginToken) {
      localStorage.setItem('loginToken', res.loginToken)
    }
    if (res.twoFactorLoginToken) {
      localStorage.setItem('two-factor-login', res.twoFactorLoginToken)
    }
    return res
  }

  const patchName = async function (data) {
    if (!data || !data.id || !data.accountId || !data.name) {
      throw new RouteError('User id, account id and new name are required')
    }
    const res = await updateName({ id: data.id, accountId: data.accountId }, { name: data.name })
    return res
  }

  const patchPassword = async function (formData) {
    if (!formData || !formData.id || !formData.accountId || !formData.newPassword || !formData.newPasswordAgain) {
      throw new RouteError('User id, account id and new password are required')
    }
    const res = await updatePassword({ id: formData.id, accountId: formData.accountId }, { oldPassword: formData.oldPassword, newPassword: formData.newPassword, newPasswordAgain: formData.newPasswordAgain })
    return res
  }

  const createPassword = async function (formData) {
    if (!formData || !formData.token || !formData.accountId || !formData.id) {
      throw new RouteError('User id, account id and token are required')
    }
    localStorage.setItem('createPasswordToken', formData.token)
    const res = await patchCreatePassword({ id: formData.id, accountId: formData.accountId })
    localStorage.removeItem('createPasswordToken')
    localStorage.setItem('accessToken', res.accessToken)
    return res
  }

  const patchRole = async function (formData, body) {
    if (!formData || !formData.id || !formData.accountId || !body.role) {
      throw new RouteError('User id, account id and new role are required')
    }
    const res = await updateRole({ id: formData.id, accountId: formData.accountId }, body)
    return res
  }

  const deleteOne = async function (data) {
    if (!data || !data.id || !data.accountId) {
      throw new RouteError('User id and account id are required')
    }
    const res = await del({ id: data.id, accountId: data.accountId })
    localStorage.removeItem('delete-permission-token')
    return res
  }

  const disconnectProvider = async function (data) {
    if (!data || !data.id || !data.accountId || !data.provider) {
      throw new RouteError('User id, provider and account id are required')
    }
    const res = await patchDisconnectProvider({ id: data.id, accountId: data.accountId, provider: data.provider })
    localStorage.removeItem('disconnect-permission-token')
    return res
  }

  const disconnectPermission = async function (password) {
    if (!password) {
      throw new RouteError('Password is required')
    }
    const res = await disconnectPermissionUser({ type: 'accounts' }, { password })
    localStorage.setItem('disconnect-permission-token', res.permissionToken)
  }

  const deletePermission = async function (password) {
    if (!password) {
      throw new RouteError('Password is required')
    }
    let res
    if (jwtDecode(localStorage.getItem('accessToken')).type === 'admin') {
      res = await delPermissionAdmin({ type: 'system-admins' }, { password })
    } else {
      res = await delPermissionUser({ type: 'accounts' }, { password })
    }
    localStorage.setItem('delete-permission-token', res.permissionToken)
  }

  const patchEmail = async function (formData) {
    if (!formData || !formData.id || !formData.accountId || !formData.newEmail || !formData.newEmailAgain) {
      throw new RouteError('User id, account id, new email and email confirmation are required')
    }
    const res = await updateEmail({ id: formData.id, accountId: formData.accountId }, { newEmail: formData.newEmail, newEmailAgain: formData.newEmailAgain })
    return res
  }

  const patchEmailConfirm = async function (formData) {
    if (!formData || !formData.id || !formData.accountId || !formData.token) {
      throw new RouteError('User id, account id and token are required')
    }
    localStorage.setItem('verifyEmailToken', formData.token)
    const res = await confirmEmailUpdate({ id: formData.id, accountId: formData.accountId })
    localStorage.removeItem('verifyEmailToken')
    localStorage.setItem('accessToken', res.accessToken)
    return res
  }

  const uploadProfilePicture = async function (params, formData) {
    if (!params || !params.id || !params.accountId || !formData) {
      throw new RouteError('Param and form data are required')
    }
    const res = await postUploadImage({ id: params.id, accountId: params.accountId }, formData)
    return res
  }

  const deleteProfilePicture = async function (params) {
    if (!params || !params.id || !params.accountId) {
      throw new RouteError('User id and account id are required')
    }
    const res = await deleteProfilePictureRoute(params)
    return res
  }

  return {
    list, deleteProfilePicture, reSendfinalizeRegistrationEmail, loginWithUrlFriendlyName, uploadProfilePicture, readOne, deleteOne, patchName, patchPassword, patchRole, getAccessToken, login, loginGetAccounts, patchEmail, patchEmailConfirm, deletePermission, loginWithProvider, linkToProvider, createWithProvider, createPassword, disconnectProvider, disconnectPermission, listProjects, getMFA, confirmMFA, disableMFA, MFALogin, verifyMagicLink, loginSelect, sendMagicLinkUrlFriendlyName, verifyLoginCode
  }
}
