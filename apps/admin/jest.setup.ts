import '@testing-library/jest-dom';

import { configure } from '@testing-library/react';

import { server } from './src/__tests__/mocks/server';

// waitFor espera 1 s por defecto: no alcanza cuando un flujo con formulario y
// red simulada corre a la vez que otras tareas de Turbo.
configure({ asyncUtilTimeout: 5000 });
jest.setTimeout(30_000);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
