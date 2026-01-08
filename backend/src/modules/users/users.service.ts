import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UserRole } from '../../common/enums/user-role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async findAll(page: number = 1, limit: number = 10, role?: UserRole) {
        const skip = (page - 1) * limit;
        const where = role ? { role } : {};

        const [users, total] = await Promise.all([
            this.prisma.user.findMany({
                where,
                skip,
                take: limit,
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
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.count({ where }),
        ]);

        return {
            data: users,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async findById(id: string) {
        const user = await this.prisma.user.findUnique({
            where: { id },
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
            throw new NotFoundException('User not found');
        }

        return user;
    }

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    async create(createUserDto: CreateUserDto) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: createUserDto.email },
        });

        if (existingUser) {
            throw new BadRequestException('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

        const user = await this.prisma.user.create({
            data: {
                ...createUserDto,
                password: hashedPassword,
                role: UserRole.CLIENT,
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return user;
    }

    async createEmployee(createEmployeeDto: CreateEmployeeDto, adminId: string) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: createEmployeeDto.email },
        });

        if (existingUser) {
            throw new BadRequestException('Email already exists');
        }

        const hashedPassword = await bcrypt.hash(createEmployeeDto.password, 10);

        const employee = await this.prisma.user.create({
            data: {
                ...createEmployeeDto,
                password: hashedPassword,
                role: UserRole.EMPLOYEE,
            },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                role: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        // Log the action
        await this.prisma.auditLog.create({
            data: {
                action: 'CREATE_EMPLOYEE',
                entityType: 'User',
                entityId: employee.id,
                userId: adminId,
                details: { ...createEmployeeDto, role: UserRole.EMPLOYEE },
            },
        });

        return employee;
    }

    async update(id: string, updateUserDto: UpdateUserDto, currentUserId: string, currentUserRole: UserRole) {
        // Users can only update their own profile unless they're admin/employee
        if (currentUserRole === UserRole.CLIENT && id !== currentUserId) {
            throw new ForbiddenException('You can only update your own profile');
        }

        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Employees and Admins can't change roles
        if (currentUserRole !== UserRole.ADMIN && updateUserDto.role) {
            delete updateUserDto.role;
        }

        // Only admins can change active status
        if (currentUserRole !== UserRole.ADMIN && updateUserDto.isActive !== undefined) {
            delete updateUserDto.isActive;
        }

        const data: any = { ...updateUserDto };

        // Hash password if provided
        if (updateUserDto.password) {
            data.password = await bcrypt.hash(updateUserDto.password, 10);
        }

        try {
            const updatedUser = await this.prisma.user.update({
                where: { id },
                data,
                select: {
                    id: true,
                    email: true,
                    firstName: true,
                    lastName: true,
                    phone: true,
                    role: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            // Log the action
            await this.prisma.auditLog.create({
                data: {
                    action: 'UPDATE_USER',
                    entityType: 'User',
                    entityId: id,
                    userId: currentUserId,
                    details: updateUserDto as any,
                },
            });

            return updatedUser;
        } catch (error: any) {
            if (error.code === 'P2002') {
                throw new BadRequestException('Email already exists');
            }
            throw error;
        }
    }

    async remove(id: string, currentUserId: string, currentUserRole: UserRole) {
        // Check if user exists
        const user = await this.prisma.user.findUnique({ where: { id } });
        if (!user) {
            throw new NotFoundException('User not found');
        }

        // Users can't delete themselves
        if (id === currentUserId) {
            throw new BadRequestException('You cannot delete your own account');
        }

        // Only admins can delete users
        if (currentUserRole !== UserRole.ADMIN) {
            throw new ForbiddenException('Only administrators can delete users');
        }

        const deletedUser = await this.prisma.user.delete({
            where: { id },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
            },
        });

        // Log the action
        await this.prisma.auditLog.create({
            data: {
                action: 'DELETE_USER',
                entityType: 'User',
                entityId: id,
                userId: currentUserId,
                details: { email: user.email },
            },
        });

        return deletedUser;
    }
}