import { AuthFlowsExampleService } from '@repo/services';
import { getAPIClient } from '@/src/lib/api';
import { AuthFlowsServiceClass } from './authFlows.service';

// Same base URL as src/lib/api.ts.
const baseURL = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/api`;

export const AuthFlowsService = new AuthFlowsServiceClass(
  new AuthFlowsExampleService(getAPIClient().httpClient, baseURL)
);
