import { test, expect } from '@playwright/test';
import { ConfigManager } from '../../src/config/configmanager';

test('Should return the same ConfigManager instance', async () => {

    const config1 = ConfigManager.getInstance();
    const config2 = ConfigManager.getInstance();

    expect(config1).toBe(config2);

    expect(config1.baseURL).toBe('https://automationexercise.com');

});
