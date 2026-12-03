
import store from "../../redux/store.js";
import {setLoading as setReduxLoading} from "../../redux/slices/LoadingSlice.js";

let count = 0;
export function setLoading(load){

    const prev = count > 0;

    (load === true) ? count = count+1 : count = Math.max(0, count - 1);

    const next = count > 0

    if(prev !== next)
        store.dispatch(setReduxLoading(count !== 0));

}