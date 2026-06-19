'use client';

import React from 'react';
import { BlobProvider } from '@react-pdf/renderer';
import { PurchaseInvoicePDF } from './PurchaseInvoicePDF';
import { PurchaseInvoice } from '@/lib/mockDb';

interface Props {
  invoice: PurchaseInvoice;
}

export const PurchaseInvoicePdfViewer: React.FC<Props> = ({ invoice }) => (
  <BlobProvider document={<PurchaseInvoicePDF invoice={invoice} />}>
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
          title="Purchase Invoice PDF"
        />
      );
    }}
  </BlobProvider>
);
