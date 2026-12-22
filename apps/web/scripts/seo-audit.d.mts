export interface AuditedPage {
  readonly title: string;
  readonly noindex: boolean;
}
export function readPage(html: string): AuditedPage;
type Address = Readonly<{ origin: string; basePath: string }>;
export function auditPages(pages: ReadonlyMap<string, AuditedPage>, address: Address, fileExists: (path: string) => boolean): string[];
export function auditSitemap(xml: string, pages: ReadonlyMap<string, AuditedPage>, address: Address): string[];
