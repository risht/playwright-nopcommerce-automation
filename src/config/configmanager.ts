import { env } from './env';

export class ConfigManager {

    private static instance: ConfigManager;

    private constructor() {}

    static getInstance(): ConfigManager {
        if (!ConfigManager.instance) {
            ConfigManager.instance = new ConfigManager();
        }

        return ConfigManager.instance;
    }

    get baseURL(): string {
        return env.baseURL;
    }

    get loginEmail(): string {
        return env.loginEmail;
    }

    get loginPassword(): string {
        return env.loginPassword;
    }
}
