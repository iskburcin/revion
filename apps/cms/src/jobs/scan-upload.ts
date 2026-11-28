import type { TaskConfig } from 'payload';
import { createCmsLogger } from '../lib/logger';
import { getServices } from '../services/container';

const log = createCmsLogger('jobs/scan');

/** Background task: quarantine → ClamAV → clean (ADR-0004). Retries on transient failures. */
export const scanUploadTask: TaskConfig<{ input: { uploadId: string }; output: { status: string } }> = {
  slug: 'scanUpload',
  retries: 3,
  inputSchema: [{ name: 'uploadId', type: 'text', required: true }],
  outputSchema: [{ name: 'status', type: 'text', required: true }],
  handler: async ({ input, req }) => {
    const status = await getServices(req.payload).scan.process(input.uploadId);
    log.info('scan finished', { uploadId: input.uploadId, status });
    return { output: { status } };
  },
};
