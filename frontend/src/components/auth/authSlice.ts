import { createSlice } from "@reduxjs/toolkit"

const authSlice = createSlice({
    name: 'auth',
    initialState: { username: null, token: null, name: null },
    reducers: {
        setCredentials: (state, action) => {
            const { user, accessToken, name } = action.payload
            state.username = user
            state.name = name
            state.token = accessToken
        },
        logOut: (state, action) => {
            state.username = null
            state.token = null
            state.name = null
        }
    },
})

export const { setCredentials, logOut } = authSlice.actions

export default authSlice.reducer

export const selectCurrentUser = (state: any) => state.auth.user
export const selectCurrentToken = (state : any) => state.auth.token
