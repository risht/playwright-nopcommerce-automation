interface UserData {
    username: string;
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
}

export class UserDataBuilder {

    private userData: Partial<UserData> = {};

    withUsername(username: string): this {
        this.userData.username = username;
        return this;
    }

    withEmail(email: string): this {
        this.userData.email = email;
        return this;
    }

    withPassword(password: string): this {
        this.userData.password = password;
        return this;
    }

    withFirstName(firstName: string): this {
    this.userData.firstName = firstName;
    return this;
    }

    withLastName(lastName: string): this {
    this.userData.lastName = lastName;
    return this;
    }

    build(): UserData {
    if (!this.userData.username || !this.userData.email || !this.userData.password) {
        throw new Error('Username, email and password are required');
    }

    return { ...this.userData } as UserData;
}

}