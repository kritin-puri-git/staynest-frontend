import {configureStore} from '@reduxjs/toolkit';
import themeReducer from './slices/ThemeSlice.js'
import jwtReducer from './slices/JwtSlice.js'
import authReducer from './slices/AuthSlice.js'
import loadingReducer from './slices/LoadingSlice.js'
import userReducer from './slices/UserSlice.js'

const store = configureStore(
    {
        reducer:{
            theme:themeReducer,
            jwt: jwtReducer,
            auth: authReducer,
            loading: loadingReducer,
            user: userReducer
        }
    }
)

window.store = store;
export default store;