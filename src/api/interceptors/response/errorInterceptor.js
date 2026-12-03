function errorInterceptor(api) {
    api.interceptors.response.use(
        (response) => {

            return response;
        },
        (error) => {

            if (error.response?.data?.data?.errorCode) {
                return Promise.reject(error.response.data.data);
            }

            const err = {
                code: error.response?.data?.data?.errorCode || error.response?.data?.data?.error || error.code || "UNKNOWN_ERROR",
                status: error.status || error.response?.status || null,
                message: error.response?.data?.data?.message || error.message || "Unexpected error occurred."
            }
            return Promise.reject(err);
        })
}

export default errorInterceptor;