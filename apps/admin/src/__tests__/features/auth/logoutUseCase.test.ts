import { signOutUseCase } from '@/src/features/auth/application/useCases/logout.useCase';

describe('signOutUseCase', () => {
  it('should call the API and then clear the local session', async () => {
    const order: string[] = [];

    await signOutUseCase({
      signOut: async () => {
        order.push('api');
      },
      clearSession: () => {
        order.push('clear');
      },
    });

    expect(order).toEqual(['api', 'clear']);
  });

  it('should clear the local session even when the API rejects the call', async () => {
    const clearSession = jest.fn();

    await signOutUseCase({
      signOut: async () => {
        throw new Error('Unauthorized');
      },
      clearSession,
    });

    expect(clearSession).toHaveBeenCalledTimes(1);
  });
});
