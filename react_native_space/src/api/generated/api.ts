// @ts-nocheck
import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  ChatRequestDto,
  ChatResponseDto,
  ErrorResponseDto,
  HealthResponseDto
} from './schemas';

import { customFetch } from '../customFetch';
import type { ErrorType , BodyType } from '../customFetch';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



export const getChatControllerChatUrl = () => {




  return `/api/chat`
}

/**
 * @summary Send a chat message and get AI troubleshooting response
 */
export const chatControllerChat = async (chatRequestDto: ChatRequestDto, options?: RequestInit): Promise<ChatResponseDto> => {

  return customFetch<ChatResponseDto>(getChatControllerChatUrl(),
  {
    ...options,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    body: JSON.stringify(chatRequestDto)
  }
);}




export const getChatControllerChatMutationOptions = <TError = ErrorType<ErrorResponseDto>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof chatControllerChat>>, TError,{data: BodyType<ChatRequestDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
): UseMutationOptions<Awaited<ReturnType<typeof chatControllerChat>>, TError,{data: BodyType<ChatRequestDto>}, TContext> => {

const mutationKey = ['chatControllerChat'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof chatControllerChat>>, {data: BodyType<ChatRequestDto>}> = (props) => {
          const {data} = props ?? {};

          return  chatControllerChat(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ChatControllerChatMutationResult = NonNullable<Awaited<ReturnType<typeof chatControllerChat>>>
    export type ChatControllerChatMutationBody = BodyType<ChatRequestDto>
    export type ChatControllerChatMutationError = ErrorType<ErrorResponseDto>

    /**
 * @summary Send a chat message and get AI troubleshooting response
 */
export const useChatControllerChat = <TError = ErrorType<ErrorResponseDto>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof chatControllerChat>>, TError,{data: BodyType<ChatRequestDto>}, TContext>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof chatControllerChat>>,
        TError,
        {data: BodyType<ChatRequestDto>},
        TContext
      > => {
      return useMutation(getChatControllerChatMutationOptions(options), queryClient);
    }

export const getChatControllerHealthUrl = () => {




  return `/api/health`
}

/**
 * @summary Health check
 */
export const chatControllerHealth = async ( options?: RequestInit): Promise<HealthResponseDto> => {

  return customFetch<HealthResponseDto>(getChatControllerHealthUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getChatControllerHealthQueryKey = () => {
    return [
    `/api/health`
    ] as const;
    }


export const getChatControllerHealthQueryOptions = <TData = Awaited<ReturnType<typeof chatControllerHealth>>, TError = ErrorType<unknown>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof chatControllerHealth>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getChatControllerHealthQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof chatControllerHealth>>> = ({ signal }) => chatControllerHealth({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof chatControllerHealth>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ChatControllerHealthQueryResult = NonNullable<Awaited<ReturnType<typeof chatControllerHealth>>>
export type ChatControllerHealthQueryError = ErrorType<unknown>


export function useChatControllerHealth<TData = Awaited<ReturnType<typeof chatControllerHealth>>, TError = ErrorType<unknown>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof chatControllerHealth>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof chatControllerHealth>>,
          TError,
          Awaited<ReturnType<typeof chatControllerHealth>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useChatControllerHealth<TData = Awaited<ReturnType<typeof chatControllerHealth>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof chatControllerHealth>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof chatControllerHealth>>,
          TError,
          Awaited<ReturnType<typeof chatControllerHealth>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useChatControllerHealth<TData = Awaited<ReturnType<typeof chatControllerHealth>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof chatControllerHealth>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * @summary Health check
 */

export function useChatControllerHealth<TData = Awaited<ReturnType<typeof chatControllerHealth>>, TError = ErrorType<unknown>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof chatControllerHealth>>, TError, TData>>, request?: SecondParameter<typeof customFetch>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getChatControllerHealthQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return { ...query, queryKey: queryOptions.queryKey };
}







