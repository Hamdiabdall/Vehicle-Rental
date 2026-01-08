import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { InvoiceStatus } from '@prisma/client';

@Injectable()
export class InvoicesService {
    constructor(private prisma: PrismaService) { }

    async create(createInvoiceDto: CreateInvoiceDto) {
        const contract = await this.prisma.contract.findUnique({
            where: { id: createInvoiceDto.contractId },
            include: { invoice: true }
        });

        if (!contract) {
            throw new NotFoundException('Contract not found');
        }

        if (contract.invoice) {
            throw new ConflictException('Invoice already exists for this contract');
        }

        const invoice = await this.prisma.invoice.create({
            data: {
                ...createInvoiceDto,
                status: InvoiceStatus.PENDING,
            },
        });

        return invoice;
    }

    async findAll() {
        return this.prisma.invoice.findMany({
            include: {
                contract: {
                    include: {
                        reservation: {
                            include: { user: true, vehicle: true }
                        }
                    }
                }
            },
            orderBy: { dateIssued: 'desc' }
        });
    }

    async findOne(id: string) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id },
            include: { contract: true }
        });

        if (!invoice) {
            throw new NotFoundException('Invoice not found');
        }

        return invoice;
    }

    async update(id: string, updateInvoiceDto: UpdateInvoiceDto) {
        const invoice = await this.prisma.invoice.findUnique({
            where: { id },
        });

        if (!invoice) {
            throw new NotFoundException('Invoice not found');
        }

        return this.prisma.invoice.update({
            where: { id },
            data: {
                status: updateInvoiceDto.status ? updateInvoiceDto.status as InvoiceStatus : undefined,
            },
        });
    }
}
