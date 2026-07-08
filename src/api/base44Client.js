import { mockClient } from './mockClient';

// Use the mock client instead of the real base44 SDK 
// to prevent server blocking and allow local development.
export const base44 = mockClient;
