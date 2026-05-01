import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactSubmission } from './contact.entity';
import { CreateContactDto } from './dto/create-contact.dto';
import { MailService } from '../mail/mail.service';
import { EmailValidatorService } from './email.validator';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(ContactSubmission)
    private readonly contactRepo: Repository<ContactSubmission>,
    private readonly mailService: MailService,
    private readonly emailValidator: EmailValidatorService,
  ) {}

  async create(dto: CreateContactDto): Promise<ContactSubmission> {
   

    //Validating if the email is valid
    await this.emailValidator.validate(dto.email);

    // 2. Save to DB — submittedAt is set automatically by @CreateDateColumn
    const submission = this.contactRepo.create(dto);
    const saved = await this.contactRepo.save(submission);

    // 3. Send emails — non-blocking, failure won't break the 201 response
    const emailSent = await this.mailService.sendContactNotification(saved);

    // 4. Update the email_sent flag so you can audit it in the DB
    await this.contactRepo.update(saved.id, { emailSent });

    return { ...saved, emailSent };
  }

  async findAll(): Promise<ContactSubmission[]> {
    return this.contactRepo.find({ order: { submittedAt: 'DESC' } });
  }

  async findOne(id: number): Promise<ContactSubmission> {
    return this.contactRepo.findOneOrFail({ where: { id } });
  }
}