import type { TResetPasswordInput } from '@repo/schemas';
import { useMutation } from '@tanstack/react-query';
import { AuthFlowsService } from '../../infrastructure/authFlows.client';

export function useResetPasswordMutation() {
  return useMutation<void, Error, TResetPasswordInput>({
    mutationKey: ['auth', 'resetPassword'],
    mutationFn: (input) => AuthFlowsService.resetPassword(input),
  });
}
