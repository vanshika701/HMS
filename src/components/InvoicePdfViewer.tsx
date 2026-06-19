'use client';

import React from 'react';
import { BlobProvider } from '@react-pdf/renderer';
import { BillingPDF } from './BillingPDF';
import { Patient, InvoiceItem } from '@/lib/mockDb';

interface Props {
  invoiceId: string;
  patient: Patient;
  items: InvoiceItem[];
  paymentMethod: string;
  paymentStatus: 'paid' | 'unpaid' | 'pending';
  issuedBy: string;
}

export const InvoicePdfViewer: React.FC<Props> = (props) => (
  <BlobProvider
    document={
      <BillingPDF
        invoiceId={props.invoiceId}
        patient={props.patient}
        items={props.items}
        paymentMethod={props.paymentMethod}
        paymentStatus={props.paymentStatus}
        issuedBy={props.issuedBy}
      />
    }
  >
    {({ url, loading, error }) => {
      if (loading) {
        return (
          <div className="w-full h-full flex items-center justify-center bg-slate-100">
            <div className="text-center space-y-2">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-500">Generating PDF…</p>
            </div>
          </div>
        );
      }
      if (error || !url) {
        return (
          <div className="w-full h-full flex items-center justify-center bg-slate-100">
            <p className="text-xs text-rose-500">Failed to generate PDF.</p>
          </div>
        );
      }
      return (
        <iframe
          src={url}
          className="w-full h-full border-none"
          title="Invoice PDF"
        />
      );
    }}
  </BlobProvider>
);
