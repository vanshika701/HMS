'use client';

import React from 'react';
import { BlobProvider } from '@react-pdf/renderer';
import { PrescriptionPDF } from './PrescriptionPDF';
import { Consultation, Patient } from '@/lib/mockDb';

interface Props {
  consultation: Omit<Consultation, 'id' | 'date'> & { id?: string; date?: string };
  patient: Patient;
}

export const PrescriptionPdfViewer: React.FC<Props> = ({ consultation, patient }) => (
  <BlobProvider document={<PrescriptionPDF consultation={consultation} patient={patient} />}>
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
          title="Prescription PDF"
        />
      );
    }}
  </BlobProvider>
);
