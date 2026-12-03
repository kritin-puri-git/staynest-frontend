import { createSlice } from "@reduxjs/toolkit";
import {logout} from "./AuthSlice.js";

const userSlice = createSlice(
    {
        name: "user",
        initialState: {
            user: null
        },
        reducers: {
            setUser: (state, action)=>{
                state.user = action.payload
            }
        },
        extraReducers: (builder)=>{
            builder.addCase(logout, (state)=>{
                state.user = null;
            })
        }
    }
)

export const {setUser} = userSlice.actions;

export default userSlice.reducer;