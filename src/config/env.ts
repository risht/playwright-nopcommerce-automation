import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env') })

export const env = {
    baseURL: process.env.BASE_URL || 'https://automationexercise.com',
    loginEmail: process.env.LOGIN_EMAIL || '',
    loginPassword: process.env.LOGIN_PASSWORD || '',
}
