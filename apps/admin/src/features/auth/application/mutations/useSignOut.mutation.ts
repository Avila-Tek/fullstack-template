import { useMutation } from '@tanstack/react-query';
import { AuthService } from '../../infrastructure';

export function useSignOutMutation() {
  return useMutation<void, Error, void>({
    mutationKey: ['auth', 'signOut'],
    mutationFn: () => AuthService.signOut(),
  });
}
