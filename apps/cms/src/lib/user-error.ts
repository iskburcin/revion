import { APIError } from 'payload';

/**
 * Business-rule violation shown to the editor as-is (HTTP 400).
 * Plain `Error`s thrown in hooks become a generic 500 "Something went wrong".
 * Messages must never contain personal data.
 */
export const userError = (message: string): APIError => new APIError(message, 400, null, true);
