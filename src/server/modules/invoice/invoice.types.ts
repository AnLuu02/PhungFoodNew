import { Prisma } from '@prisma/client';
import { INVOICE_DETAIL_SELECT, INVOICE_OPTION_SELECT, INVOICE_SAFE_SELECT } from './invoice.select';

export type InvoiceOption = Prisma.InvoiceGetPayload<{ select: typeof INVOICE_OPTION_SELECT }>;
export type InvoiceDetail = Prisma.InvoiceGetPayload<{ select: typeof INVOICE_DETAIL_SELECT }>;
export type InvoiceSafe = Prisma.InvoiceGetPayload<{ select: typeof INVOICE_SAFE_SELECT }>;
