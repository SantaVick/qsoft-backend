import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { ContactModule } from './contact/contact.module';
import databaseConfig from './databaseConfig';
import { ContactSubmission } from './contact/contact.entity';
import { MailModule } from './mail/mail.module';
import mailConfig from './mailConfig';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig, mailConfig],
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host:     config.get('database.host'),
        port:     config.get<number>('database.port'),
        username: config.get('database.username'),
        password: config.get('database.password'),
        database: config.get('database.name'),
        entities: [ContactSubmission],
        synchronize: process.env.NODE_ENV !== 'production',
        timezone: '+00:00',
        logging: process.env.NODE_ENV === 'development',
      }),
    }),

    ThrottlerModule.forRoot([
      {
        name:  'short',
        ttl:   60000,   // 1 minute
        limit: 5,       // max 5 requests per minute per IP
      },
      {
        name:  'long',
        ttl:   3600000, // 1 hour
        limit: 20,      // max 20 requests per hour per IP
      },
    ]),

    ContactModule,
    MailModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}