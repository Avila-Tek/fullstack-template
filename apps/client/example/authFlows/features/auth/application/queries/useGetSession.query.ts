import { useQuery } from '@tanstack/react-query';
import { currentUserQueryKeyEnumObject } from '@/src/shared/currentUser/domain/currentUser.constants';
import type { UserSession } from '@/src/shared/currentUser/domain/currentUser.model';
import { AuthFlowsService } from '../../infrastructure/authFlows.client';

export function useGetSessionQuery() {
  return useQuery<UserSession, Error>({
    queryKey: [currentUserQueryKeyEnumObject.currentUser, 'session'],
    queryFn: () => AuthFlowsService.getSession(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
