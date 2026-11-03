import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import {
  ChatRequestDto,
  ChatResponseDto,
  HealthResponseDto,
  ErrorResponseDto,
} from './dto/chat.dto';

@ApiTags('Chat')
@Controller('api')
export class ChatController {
  private readonly logger = new Logger(ChatController.name);

  constructor(private readonly chatService: ChatService) {}

  @Post('chat')
  @HttpCode(200)
  @ApiOperation({ summary: 'Send a chat message and get AI troubleshooting response' })
  @ApiResponse({ status: 400, type: ErrorResponseDto })
  @ApiResponse({ status: 500, type: ErrorResponseDto })
  async chat(@Body() body: ChatRequestDto): Promise<ChatResponseDto> {
    if (!body?.messages || !Array.isArray(body.messages) || body.messages.length === 0) {
      throw new HttpException(
        { error: 'messages must be a non-empty array' },
        HttpStatus.BAD_REQUEST,
      );
    }

    try {
      const reply = await this.chatService.chat(body.messages);
      return { reply };
    } catch (err: any) {
      this.logger.error(`Chat error: ${err?.message}`);
      throw new HttpException(
        { error: err?.message ?? 'Internal server error' },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('health')
  @ApiOperation({ summary: 'Health check' })
  async health(): Promise<HealthResponseDto> {
    return { status: 'ok' };
  }
}
