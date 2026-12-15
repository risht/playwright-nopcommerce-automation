import { randomUUID } from 'crypto'

export function generateUserData() {
    const id = randomUUID().replace(/-/g, '')
    const countries = ['India', 'United States', 'Canada', 'Australia']

    const user = {
        username: `user_${id}`,
        email: `test_${id}@gmail.com`,
        password: `Pass@${id}`,
        day: `${Math.floor(Math.random() * 28) + 1}`,
        month: `${Math.floor(Math.random() * 12) + 1}`,
        year: `${Math.floor(Math.random() * 30) + 1975}`,
        title: 'Mr.',
        firstName: `First${id}`,
        lastName: `Last${id}`,
        address: `${Math.floor(Math.random() * 900) + 100} Park Street`,
        country: countries[Math.floor(Math.random() * countries.length)],
        state: `State${id}`,
        city: `City${id}`,
        zipcode: `${Math.floor(100000 + Math.random() * 900000)}`,
        mobile: `9${Math.floor(100000000 + Math.random() * 900000000)}`
    }

    // The checkout page shows only first and last name, not the title
    const fullName = `${user.firstName} ${user.lastName}`
    const cityStateZip = `${user.city} ${user.state} ${user.zipcode}`

    const payment = {
        nameOnCard: fullName,
        cardNumber: '4111111111111111',
        cvc: '123',
        expiryMonth: '12',
        expiryYear: `${new Date().getFullYear() + 2}`
    }

    return {
        ...user,
        fullName,
        cityStateZip,
        payment
    }
}