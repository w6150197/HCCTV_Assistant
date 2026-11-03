// @ts-nocheck
import type { ChatMessageDtoRole } from './chatMessageDtoRole';

export interface ChatMessageDto {
  /** Message role */
  role: ChatMessageDtoRole;
  /** Message content */
  content: string;
}
