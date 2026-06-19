'use client';

import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import { Consultation, Patient } from '@/lib/mockDb';

// Register standard fonts
// Font.register({
//   family: 'Helvetica',
//   fonts: [
//     { src: 'https://cdn.jsdelivr.net/font-nanumlight/1.0/NanumBarunGothic.ttf' }
//   ]
// });

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    color: '#334155',
    fontFamily: 'Helvetica',
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: '#2563eb',
    paddingBottom: 15,
    marginBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  brandSub: {
    fontSize: 8,
    color: '#64748b',
    marginTop: 2,
  },
  hospitalInfo: {
    textAlign: 'right',
    fontSize: 8,
    color: '#64748b',
    lineHeight: 1.4,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: 12,
    borderRadius: 6,
    marginBottom: 20,
  },
  metaCol: {
    width: '48%',
  },
  metaLabel: {
    fontSize: 8,
    color: '#64748b',
    marginBottom: 2,
  },
  metaVal: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 6,
  },
  vitalsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#eff6ff',
    padding: 10,
    borderRadius: 6,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  vitalBox: {
    alignItems: 'center',
    width: '24%',
  },
  vitalLabel: {
    fontSize: 8,
    color: '#2563eb',
  },
  vitalVal: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    paddingBottom: 4,
    marginBottom: 8,
    marginTop: 10,
  },
  textBlock: {
    lineHeight: 1.5,
    marginBottom: 12,
  },
  table: {
    width: 'auto',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 20,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  tableHeader: {
    backgroundColor: '#f1f5f9',
    fontWeight: 'bold',
  },
  colNo: { width: '8%', padding: 6, textAlign: 'center' },
  colMed: { width: '40%', padding: 6 },
  colDosage: { width: '15%', padding: 6, textAlign: 'center' },
  colFreq: { width: '17%', padding: 6, textAlign: 'center' },
  colDuration: { width: '20%', padding: 6, textAlign: 'center' },
  
  tableCell: {
    fontSize: 9,
    paddingVertical: 8,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    right: 40,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 15,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  signatureBox: {
    alignItems: 'center',
    width: 150,
  },
  signatureLine: {
    borderTopWidth: 1,
    borderTopColor: '#94a3b8',
    width: '100%',
    marginTop: 35,
    marginBottom: 4,
  },
  footerText: {
    fontSize: 8,
    color: '#94a3b8',
  }
});

interface PrescriptionPDFProps {
  consultation: Omit<Consultation, 'id' | 'date'> & { id?: string; date?: string };
  patient: Patient;
}

export const PrescriptionPDF: React.FC<PrescriptionPDFProps> = ({ consultation, patient }) => {
  const getAge = (dobString: string) => {
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const formattedDate = consultation.date 
    ? new Date(consultation.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.brandName}>SETTLEMENT SENSE</Text>
              <Text style={styles.brandSub}>PATIENT MANAGEMENT SYSTEM</Text>
            </View>
            <View style={styles.hospitalInfo}>
              <Text>Settlement Sense Medical Center</Text>
              <Text>456 Healthcare Blvd, Suite 100</Text>
              <Text>Seattle, WA 98101 | Tel: (555) 019-9000</Text>
              <Text>support@settlementsense.com</Text>
            </View>
          </View>
        </View>

        {/* Document Title */}
        <Text style={styles.title}>Medical Prescription</Text>

        {/* Patient & Doctor Meta */}
        <View style={styles.metaContainer}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>PATIENT DETAILS</Text>
            <Text style={styles.metaVal}>{patient.name}</Text>
            
            <View style={{ flexDirection: 'row', gap: 15 }}>
              <View>
                <Text style={styles.metaLabel}>AGE / GENDER</Text>
                <Text style={styles.metaVal}>{getAge(patient.dob)} Yrs / {patient.gender.toUpperCase()}</Text>
              </View>
              <View>
                <Text style={styles.metaLabel}>PHONE</Text>
                <Text style={styles.metaVal}>{patient.phone}</Text>
              </View>
            </View>
            
            <Text style={styles.metaLabel}>ALLERGIES</Text>
            <Text style={[styles.metaVal, { color: patient.allergies && patient.allergies.length > 0 ? '#ef4444' : '#0f172a' }]}>
              {patient.allergies && patient.allergies.length > 0 ? patient.allergies.join(', ') : 'None Reported'}
            </Text>
          </View>

          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>PRESCRIPTION DETAILS</Text>
            <Text style={styles.metaVal}>Presc ID: {consultation.id || 'PRESC-PENDING'}</Text>
            <Text style={styles.metaLabel}>DATE</Text>
            <Text style={styles.metaVal}>{formattedDate}</Text>
            <Text style={styles.metaLabel}>PRESCRIBING DOCTOR</Text>
            <Text style={styles.metaVal}>{consultation.doctorName}</Text>
          </View>
        </View>

        {/* Vitals Section */}
        <View style={styles.vitalsContainer}>
          <View style={styles.vitalBox}>
            <Text style={styles.vitalLabel}>BP</Text>
            <Text style={styles.vitalVal}>{consultation.vitals.bp || 'N/A'}</Text>
          </View>
          <View style={styles.vitalBox}>
            <Text style={styles.vitalLabel}>Temp (°F)</Text>
            <Text style={styles.vitalVal}>{consultation.vitals.temp || 'N/A'}</Text>
          </View>
          <View style={styles.vitalBox}>
            <Text style={styles.vitalLabel}>Pulse (bpm)</Text>
            <Text style={styles.vitalVal}>{consultation.vitals.pulse || 'N/A'}</Text>
          </View>
          <View style={styles.vitalBox}>
            <Text style={styles.vitalLabel}>Weight (kg)</Text>
            <Text style={styles.vitalVal}>{consultation.vitals.weight || 'N/A'}</Text>
          </View>
        </View>

        {/* Symptoms and Diagnosis */}
        <View>
          <Text style={styles.sectionTitle}>Chief Complaints & Symptoms</Text>
          <Text style={[styles.textBlock, { fontSize: 9.5 }]}>{consultation.symptoms || 'None recorded.'}</Text>
        </View>

        <View>
          <Text style={styles.sectionTitle}>Diagnosis</Text>
          <Text style={[styles.textBlock, { fontSize: 9.5, fontWeight: 'bold' }]}>{consultation.diagnosis || 'Pending Diagnosis.'}</Text>
        </View>

        {/* Rx Table */}
        <View>
          <Text style={styles.sectionTitle}>Prescribed Medications (Rx)</Text>
          <View style={styles.table}>
            {/* Table Header */}
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={[styles.colNo, { fontWeight: 'bold' }]}>#</Text>
              <Text style={[styles.colMed, { fontWeight: 'bold' }]}>Medicine Name</Text>
              <Text style={[styles.colDosage, { fontWeight: 'bold' }]}>Dosage</Text>
              <Text style={[styles.colFreq, { fontWeight: 'bold' }]}>Frequency</Text>
              <Text style={[styles.colDuration, { fontWeight: 'bold' }]}>Duration</Text>
            </View>

            {/* Table Rows */}
            {consultation.prescription.length === 0 ? (
              <View style={[styles.tableRow, { justifyContent: 'center', padding: 12 }]}>
                <Text style={{ fontStyle: 'italic', color: '#94a3b8' }}>No medications prescribed.</Text>
              </View>
            ) : (
              consultation.prescription.map((med, index) => (
                <View key={index} style={styles.tableRow}>
                  <Text style={[styles.colNo, styles.tableCell]}>{index + 1}</Text>
                  <View style={[styles.colMed, styles.tableCell]}>
                    <Text style={{ fontWeight: 'bold', color: '#0f172a' }}>{med.medicineName}</Text>
                    {med.instructions && (
                      <Text style={{ fontSize: 7.5, color: '#64748b', marginTop: 2 }}>Inst: {med.instructions}</Text>
                    )}
                  </View>
                  <Text style={[styles.colDosage, styles.tableCell]}>{med.dosage}</Text>
                  <Text style={[styles.colFreq, styles.tableCell]}>{med.frequency}</Text>
                  <Text style={[styles.colDuration, styles.tableCell]}>{med.duration}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Notes (if any) */}
        {consultation.notes && (
          <View>
            <Text style={styles.sectionTitle}>Additional Clinical Notes</Text>
            <Text style={[styles.textBlock, { fontSize: 8.5, fontStyle: 'italic' }]}>{consultation.notes}</Text>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <View>
              <Text style={styles.footerText}>Settlement Sense PMS • Digitally Generated Record</Text>
              <Text style={styles.footerText}>Secure patient medical prescription copy.</Text>
            </View>
            <View style={styles.signatureBox}>
              <View style={styles.signatureLine} />
              <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#0f172a' }}>{consultation.doctorName}</Text>
              <Text style={{ fontSize: 7, color: '#64748b' }}>Authorized Signature / Stamp</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};
