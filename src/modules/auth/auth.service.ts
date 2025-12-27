import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import { EmailService } from '../../common/services/email.service';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ResendOtpDto } from './dto/resend-otp.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
  ) {}

  private generateOtpCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials or inactive account');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.role === UserRole.CLIENT && !user.emailVerified) {
      throw new UnauthorizedException('Please verify your email before logging in');
    }

    const { password: _, ...result } = user;
    return result;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    
    const payload = { 
      sub: user.id, 
      email: user.email, 
      role: user.role 
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(
      { sub: user.id },
      {
        secret: this.configService.get('auth.jwtRefreshSecret'),
        expiresIn: this.configService.get('auth.jwtRefreshExpiresIn'),
      },
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const otpCode = this.generateOtpCode();
    const otpExpiresMinutes = this.configService.get<number>('auth.otpExpiresMinutes') || 10;
    const otpHash = await bcrypt.hash(otpCode, 10);
    const otpExpires = new Date(Date.now() + otpExpiresMinutes * 60 * 1000);

    const user = await this.prisma.user.create({
      data: {
        ...registerDto,
        password: hashedPassword,
        role: UserRole.CLIENT,
        emailVerified: false,
        otpCode: otpHash,
        otpExpires,
      },
    });

    const nodeEnv = this.configService.get<string>('app.nodeEnv') || process.env.NODE_ENV;
    const shouldReturnOtpInResponse = nodeEnv !== 'production';
    let otpEmailSent = false;
    let otpEmailError: string | undefined;

    try {
      const result = await this.emailService.sendOtpEmail(user.email, otpCode);
      otpEmailSent = result.sent;
      otpEmailError = result.error;
    } catch {
    }

    const { password, otpCode: _, otpExpires: __, ...result } = user;

    if (shouldReturnOtpInResponse && (!this.emailService.isEnabled() || !otpEmailSent)) {
      return { ...result, verificationCode: otpCode, otpEmailSent, otpEmailError };
    }

    return result;
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: verifyOtpDto.email },
    });

    if (!user || user.role !== UserRole.CLIENT) {
      throw new BadRequestException('Invalid verification code');
    }

    if (user.emailVerified) {
      return { message: 'Email already verified' };
    }

    if (!user.otpCode || !user.otpExpires) {
      throw new BadRequestException('Invalid verification code');
    }

    if (user.otpExpires.getTime() < Date.now()) {
      throw new BadRequestException('Verification code expired');
    }

    const isValid = await bcrypt.compare(verifyOtpDto.otpCode, user.otpCode);
    if (!isValid) {
      throw new BadRequestException('Invalid verification code');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        otpCode: null,
        otpExpires: null,
      },
    });

    return { message: 'Email verified successfully' };
  }

  async resendOtp(resendOtpDto: ResendOtpDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: resendOtpDto.email },
    });

    if (!user || user.role !== UserRole.CLIENT) {
      throw new BadRequestException('Invalid email');
    }

    if (user.emailVerified) {
      throw new BadRequestException('Email already verified');
    }

    const otpCode = this.generateOtpCode();
    const otpExpiresMinutes = this.configService.get<number>('auth.otpExpiresMinutes') || 10;
    const otpHash = await bcrypt.hash(otpCode, 10);
    const otpExpires = new Date(Date.now() + otpExpiresMinutes * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otpHash,
        otpExpires,
      },
    });

    const nodeEnv = this.configService.get<string>('app.nodeEnv') || process.env.NODE_ENV;
    const shouldReturnOtpInResponse = nodeEnv !== 'production';
    let otpEmailSent = false;
    let otpEmailError: string | undefined;

    try {
      const result = await this.emailService.sendOtpEmail(user.email, otpCode);
      otpEmailSent = result.sent;
      otpEmailError = result.error;
    } catch {
    }

    if (shouldReturnOtpInResponse && (!this.emailService.isEnabled() || !otpEmailSent)) {
      return { message: 'OTP resent', verificationCode: otpCode, otpEmailSent, otpEmailError };
    }

    return { message: 'OTP resent' };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(refreshTokenDto.refreshToken, {
        secret: this.configService.get('auth.jwtRefreshSecret'),
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const newPayload = { 
        sub: user.id, 
        email: user.email, 
        role: user.role 
      };

      const accessToken = this.jwtService.sign(newPayload);

      return {
        accessToken,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}