import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum ContactService {
  WEB_DEV    = 'Web Development',
  MOBILE     = 'Mobile App Development',
  ERP_CRM    = 'ERP / CRM Systems',
  NETWORK    = 'Network & Infrastructure',
  CLOUD      = 'Cloud & DevOps',
  GOVERNMENT = 'Government Solutions',
  OTHER      = 'Other',
}

@Entity('contact_submissions')
export class ContactSubmission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'first_name', length: 100 })
  firstName: string;

  @Column({ name: 'last_name', length: 100 })
  lastName: string;

  @Column({ length: 255 })
  email: string;

  @Column({ length: 30, nullable: true })
  phone: string;

  @Column({ length: 150, nullable: true })
  company: string;

  @Column({ type: 'enum', enum: ContactService })
  service: ContactService;

  @Column({ type: 'text' })
  message: string;

  @Column({ name: 'email_sent', default: false })
  emailSent: boolean;

  // Auto-set on INSERT — never passed in manually
  @CreateDateColumn({
    name: 'submitted_at',
    type: 'datetime',
    comment: 'Stored as UTC. Display in EAT (Africa/Nairobi, UTC+3) on the frontend.',
  })
  submittedAt: Date;
}