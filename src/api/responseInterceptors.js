
function setupErrorInterceptor(api) {
    api.interceptors.response.use(
        (response) => response,
        (error) => {

            console.log(error);
            if (error.response?.data?.errorCode) {
                return Promise.reject(error.response.data);
            }


            const err = {
                code: error.response?.data?.errorCode || error.response?.data?.error || error.code || "UNKNOWN_ERROR",
                status: error.response?.status || null,
                message: error.response?.data?.message || error.message || "Unexpected error occurred."
            }
            return Promise.reject(err);

        })
}

const responseInterceptors = {
    setupErrorInterceptor,
}

export default responseInterceptors;