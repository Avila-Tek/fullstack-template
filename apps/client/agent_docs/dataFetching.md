Data Fetching

- Use TanStack React Query to handle global state and data fetching.
- Prefetch the query in a Server Component, as the users example does:

  ```tsx
  // example/app/examples/users/page.tsx (resumido)
  import { usersPaginationQueryOptions } from '@/src/features/userManagement/application/queries/useUsers.query';
  import { getQueryClient } from '@/src/lib/get-query-client';
  import { UsersQuery } from './users-query';

  export default async function Page() {
    const queryClient = getQueryClient();

    void queryClient.prefetchQuery(
      usersPaginationQueryOptions({ page: 1, perPage: 10 })
    );

    return <UsersQuery page={1} perPage={10} />;
  }
  ```

  The full example, with search params validated by Zod, is `example/app/examples/users/page.tsx`; its query options live in `example/features/userManagement/application/queries/useUsers.query.ts`.

- Implement validation using Zod for schema validation.

Security and Performance

- Implement proper error handling, user input validation, and secure coding practices.
- Follow performance optimization techniques, such as reducing load times and improving rendering efficiency.
