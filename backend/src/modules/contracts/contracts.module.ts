import { Module } from '@nestjs/common';
import { ContractsService } from './contracts.service';
import { ContractsController } from './contracts.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { PdfService } from '../../common/services/pdf.service';

@Module({
    imports: [PrismaModule],
    controllers: [ContractsController],
    providers: [ContractsService, PdfService],
    exports: [ContractsService],
})
export class ContractsModule { }
