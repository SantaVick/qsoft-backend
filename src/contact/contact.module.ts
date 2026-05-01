import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactSubmission } from './contact.entity';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';
import { MailModule } from '../mail/mail.module';
import { EmailValidatorService } from './email.validator';


@Module({
  imports: [
    TypeOrmModule.forFeature([ContactSubmission]),
    MailModule,
  ],
  controllers: [ContactController],
  providers: [ContactService, EmailValidatorService],
})
export class ContactModule {}