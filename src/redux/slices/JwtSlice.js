import { createSlice } from "@reduxjs/toolkit";
import { logout } from "./AuthSlice.js";

const jwtSlice = createSlice(
    {
        name: "jwt",
        initialState: {
            token: null
        },
        reducers: {
            setToken: (state, action)=>{
                state.token = action.payload
            },
            clearToken: (state)=>{
                state.token = null
            }
        },
        extraReducers: (builder)=>{
            builder.addCase(logout, (state)=>{
                state.token = null;
            })
        }
    }
)

export const {setToken, clearToken} = jwtSlice.actions;

export default jwtSlice.reducer;