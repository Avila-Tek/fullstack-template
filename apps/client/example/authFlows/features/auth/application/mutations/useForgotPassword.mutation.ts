import type { TForgotPasswordInput } from '@repo/schemas';
import { useMutation } from '@tanstack/react-query';
import { AuthFlowsService } from '../../infrastructure/authFlows.client';

export function useForgotPasswordMutation() {
  return useMutation<void, Error, TForgotPasswordInput>({
    mutationKey: ['auth', 'forgotPassword'],
    mutationFn: (input) => AuthFlowsService.forgotPassword(input),
  });
}
