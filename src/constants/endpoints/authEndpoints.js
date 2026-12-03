export const signup = "v1/auth/sign-up";

export const verifySignup = "v1/auth/sign-up/verify-otp";

export const login = "v1/auth/email-login";

export const verifyLogin = "v1/auth/login/verify-otp";

export const refreshToken = "v1/auth/refresh"

const authEndpoints = {
    signup,
    verifySignup,
    login,
    verifyLogin,
    refreshToken
}

export default authEndpoints;