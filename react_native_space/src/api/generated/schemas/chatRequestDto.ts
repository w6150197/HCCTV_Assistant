// @ts-nocheck
import type { ChatMessageDto } from './chatMessageDto';

export interface ChatRequestDto {
  /** Conversation messages */
  messages: ChatMessageDto[];
}
