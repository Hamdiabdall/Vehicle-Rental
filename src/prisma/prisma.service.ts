// src/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        const allowPublicKeyRetrievalEnv = process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL;
        const nodeEnv = process.env.NODE_ENV || 'development';
        const allowPublicKeyRetrieval =
            allowPublicKeyRetrievalEnv !== undefined
                ? allowPublicKeyRetrievalEnv === 'true' || allowPublicKeyRetrievalEnv === '1'
                : nodeEnv !== 'production';

        const adapter = new PrismaMariaDb({
            host: process.env.DB_HOST || '127.0.0.1',
            port: parseInt(process.env.DB_PORT || '3306', 10),
            user: process.env.DB_USERNAME || 'vehicle_admin',
            password: process.env.DB_PASSWORD || 'StrongPassword123!',
            database: process.env.DB_NAME || 'vehicle_rental_db',
            connectionLimit: parseInt(process.env.DB_MAX_CONNECTIONS || '10', 10),
            allowPublicKeyRetrieval,
        });

        super({
            adapter,
        });
    }

    async onModuleInit() {
        await this.$connect();
        console.log('✅ Database connected successfully');
    }

    async onModuleDestroy() {
        await this.$disconnect();
    }
}