import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Vehicle Rental API')
  .setDescription('API documentation for Vehicle Rental Management System')
  .setVersion('1.0')
  .addBearerAuth()
  .addTag('auth', 'Authentication endpoints')
  .addTag('users', 'User management')
  .addTag('vehicles', 'Vehicle management')
  .addTag('reservations', 'Reservation management')
  .addTag('payments', 'Payment processing')
  .addTag('statistics', 'Statistics and reports')
  .addTag('uploads', 'File uploads')
  .build();