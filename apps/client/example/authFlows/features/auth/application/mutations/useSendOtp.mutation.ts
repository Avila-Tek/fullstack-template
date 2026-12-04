import type { TSendOtpInput } from '@repo/schemas';
import { useMutation } from '@tanstack/react-query';
import { AuthFlowsService } from '../../infrastructure/authFlows.client';

export function useSendOtpMutation() {
  return useMutation<void, Error, TSendOtpInput>({
    mutationKey: ['auth', 'sendOtp'],
    mutationFn: (input) => AuthFlowsService.sendOtp(input),
  });
}
