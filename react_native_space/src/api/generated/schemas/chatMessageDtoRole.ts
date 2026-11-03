// @ts-nocheck

/**
 * Message role
 */
export type ChatMessageDtoRole = typeof ChatMessageDtoRole[keyof typeof ChatMessageDtoRole];


export const ChatMessageDtoRole = {
  user: 'user',
  assistant: 'assistant',
} as const;
