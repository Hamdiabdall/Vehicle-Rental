import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { ContractStatus } from '@prisma/client';

@Injectable()
export class ContractsService {
    constructor(private prisma: PrismaService) { }

    async create(createContractDto: CreateContractDto) {
        const reservation = await this.prisma.reservation.findUnique({
            where: { id: createContractDto.reservationId },
            include: { contract: true }
        });

        if (!reservation) {
            throw new NotFoundException('Reservation not found');
        }

        if (reservation.status !== 'CONFIRMED') { // Assuming simplified status from earlier
            throw new BadRequestException('Reservation must be CONFIRMED to create a contract');
        }

        if (reservation.contract) {
            throw new ConflictException('Contract already exists for this reservation');
        }

        const contract = await this.prisma.contract.create({
            data: {
                ...createContractDto,
                status: ContractStatus.ACTIVE,
            },
        });

        return contract;
    }

    async findAll() {
        return this.prisma.contract.findMany({
            include: {
                reservation: {
                    include: {
                        user: true,
                        vehicle: true,
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
    }

    async findOne(id: string) {
        const contract = await this.prisma.contract.findUnique({
            where: { id },
            include: {
                reservation: {
                    include: {
                        user: true,
                        vehicle: true,
                    }
                },
                invoice: true,
            }
        });

        if (!contract) {
            throw new NotFoundException('Contract not found');
        }

        return contract;
    }

    async update(id: string, updateContractDto: UpdateContractDto) {
        const contract = await this.prisma.contract.findUnique({
            where: { id },
        });

        if (!contract) {
            throw new NotFoundException('Contract not found');
        }

        const updatedContract = await this.prisma.contract.update({
            where: { id },
            data: {
                ...updateContractDto,
                status: updateContractDto.status ? updateContractDto.status as ContractStatus : undefined,
            },
        });

        return updatedContract;
    }
}
