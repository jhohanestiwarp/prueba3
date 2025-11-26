
export default () => ({
    bonitaServiceConfig: {
        BASE_URL: process.env.BONITA_BASE_URL,
        TIMEOUT: process.env.BONITA_TIMEOUT,
        user: process.env.BONITA_USER,
        password: process.env.BONITA_PASSWORD
    }
});

