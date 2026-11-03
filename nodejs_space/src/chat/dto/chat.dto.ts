import { IsArray, IsString, IsNotEmpty, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ChatMessageDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(['user', 'assistant'])
  @ApiProperty({ description: 'Message role', enum: ['user', 'assistant'] })
  role: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: 'Message content' })
  content: string;
}

export class ChatRequestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatMessageDto)
  @ApiProperty({ description: 'Conversation messages', type: [ChatMessageDto] })
  messages: ChatMessageDto[];
}

export class ChatResponseDto {
  @ApiProperty({ description: 'The assistant reply text' })
  reply: string;
}

export class HealthResponseDto {
  @ApiProperty({ description: 'Service health status' })
  status: string;
}

export class ErrorResponseDto {
  @ApiProperty({ description: 'Error message' })
  error: string;
}
