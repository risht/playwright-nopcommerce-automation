import { test, expect } from '@playwright/test';
import { UserDataBuilder } from '../../src/builders/UserDataBuilder';

test('Should build user data successfully', async () => {

    const user = new UserDataBuilder()
        .withUsername('TestUser')
        .withEmail('test@gmail.com')
        .withPassword('Pass@123')
        .withFirstName('John')
        .withLastName('Doe')
        .build();

    expect(user.username).toBe('TestUser');
    expect(user.email).toBe('test@gmail.com');
    expect(user.password).toBe('Pass@123');
    expect(user.firstName).toBe('John');
    expect(user.lastName).toBe('Doe');
});