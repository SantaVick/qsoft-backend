import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { ApiKeyGuard } from '../guards/api-key.guard';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  /**
   * POST /api/v1/contact
   * Public — called by the Angular form.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async submit(@Body() dto: CreateContactDto) {
    const submission = await this.contactService.create(dto);
    return {
      success: true,
      message: "Thanks! We'll be in touch within 24 hours.",
      data: {
        id: submission.id,
        submittedAt: submission.submittedAt,
        emailSent: submission.emailSent,
      },
    };
  }

  /**
   * GET /api/v1/contact
   * Protected — requires Bearer token.
   */
  @Get()
  @UseGuards(ApiKeyGuard)
  async findAll() {
    const submissions = await this.contactService.findAll();
    return {
      success: true,
      count: submissions.length,
      data: submissions,
    };
  }

  /**
   * GET /api/v1/contact/:id
   * Protected — requires Bearer token.
   */
  @Get(':id')
  @UseGuards(ApiKeyGuard)
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const submission = await this.contactService.findOne(id);
    return { success: true, data: submission };
  }
}