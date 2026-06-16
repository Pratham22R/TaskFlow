import prisma from '../prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { SignupInput, LoginInput } from '../validations/auth.validation';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey_replace_me_in_prod';
const JWT_EXPIRES_IN = '7d';

export class AuthService {
  static async signup(data: SignupInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error('Email is already registered');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role || 'MEMBER',
      },
    });

    const token = this.generateToken(user.id, user.role);

    // Don't return password
    const { password, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  static async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    const token = this.generateToken(user.id, user.role);

    const { password, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  private static generateToken(userId: string, role: string) {
    return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }
}
