'use client';

import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { PurchaseInvoice } from '@/lib/mockDb';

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
  colNo: { width: '6%', padding: 6, textAlign: 'center' },
  colMed: { width: '26%', padding: 6 },
  colManu: { width: '16%', padding: 6 },
  colBatch: { width: '14%', padding: 6 },
  colExpiry: { width: '12%', padding: 6, textAlign: 'center' },
  colQty: { width: '8%', padding: 6, textAlign: 'center' },
  colCost: { width: '9%', padding: 6, textAlign: 'right' },
  colTotal: { width: '9%', padding: 6, textAlign: 'right' },

  tableCell: {
    fontSize: 8,
    paddingVertical: 8,
  },
  totalsContainer: {
    alignSelf: 'flex-end',
    width: '40%',
    marginTop: 10,
    marginBottom: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingVertical: 6,
    marginTop: 4,
  },
  paymentStatus: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    marginTop: 10,
    textTransform: 'uppercase',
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

interface PurchaseInvoicePDFProps {
  invoice: PurchaseInvoice;
}

export const PurchaseInvoicePDF: React.FC<PurchaseInvoicePDFProps> = ({ invoice }) => {
  const formattedDate = new Date(invoice.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const statusColors = {
    paid: { bg: '#d1fae5', text: '#065f46', border: '#a7f3d0' },
    unpaid: { bg: '#fee2e2', text: '#991b1b', border: '#fecaca' },
    pending: { bg: '#fef3c7', text: '#92400e', border: '#fde68a' }
  }[invoice.paymentStatus];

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
              <Text>Settlement Sense Medical Center — Pharmacy</Text>
              <Text>456 Healthcare Blvd, Suite 100</Text>
              <Text>Seattle, WA 98101 | Tel: (555) 019-9000</Text>
              <Text>pharmacy@settlementsense.com</Text>
            </View>
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Purchase Invoice</Text>

        {/* Meta Grid */}
        <View style={styles.metaContainer}>
          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>SUPPLIER / MANUFACTURER</Text>
            <Text style={styles.metaVal}>{invoice.supplier}</Text>
            <Text style={styles.metaLabel}>RECEIVED BY</Text>
            <Text style={styles.metaVal}>{invoice.receivedBy}</Text>
          </View>

          <View style={styles.metaCol}>
            <Text style={styles.metaLabel}>PURCHASE INVOICE NUMBER</Text>
            <Text style={styles.metaVal}>{invoice.id}</Text>
            <Text style={styles.metaLabel}>DATE RECEIVED</Text>
            <Text style={styles.metaVal}>{formattedDate}</Text>
          </View>
        </View>

        {/* Items Table */}
        <View>
          <Text style={styles.sectionTitle}>Items Received</Text>
          <View style={styles.table}>
            {/* Table Header */}
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={styles.colNo}>#</Text>
              <Text style={styles.colMed}>Medicine</Text>
              <Text style={styles.colManu}>Manufacturer</Text>
              <Text style={styles.colBatch}>Batch No</Text>
              <Text style={styles.colExpiry}>Expiry</Text>
              <Text style={styles.colQty}>Qty</Text>
              <Text style={styles.colCost}>Cost/Unit</Text>
              <Text style={styles.colTotal}>Total</Text>
            </View>

            {/* Rows */}
            {invoice.items.map((item, idx) => (
              <View key={idx} style={styles.tableRow}>
                <Text style={[styles.colNo, styles.tableCell]}>{idx + 1}</Text>
                <Text style={[styles.colMed, styles.tableCell]}>{item.medicineName}</Text>
                <Text style={[styles.colManu, styles.tableCell]}>{item.manufacturer}</Text>
                <Text style={[styles.colBatch, styles.tableCell]}>{item.batchNo}</Text>
                <Text style={[styles.colExpiry, styles.tableCell]}>{new Date(item.expiryDate).toLocaleDateString()}</Text>
                <Text style={[styles.colQty, styles.tableCell]}>{item.quantity}</Text>
                <Text style={[styles.colCost, styles.tableCell]}>Rs. {item.costPerUnit.toFixed(2)}</Text>
                <Text style={[styles.colTotal, styles.tableCell]}>Rs. {item.total.toFixed(2)}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Totals & Status */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
          <View style={{ width: '50%' }}>
            <View style={[
              styles.paymentStatus,
              {
                backgroundColor: statusColors.bg,
                color: statusColors.text,
                borderColor: statusColors.border
              }
            ]}>
              <Text>{invoice.paymentStatus}</Text>
            </View>
            {invoice.notes && (
              <Text style={{ fontSize: 8, color: '#64748b', marginTop: 15, lineHeight: 1.4 }}>
                Notes: {invoice.notes}
              </Text>
            )}
          </View>

          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={{ color: '#64748b' }}>Subtotal:</Text>
              <Text>Rs. {invoice.subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={{ color: '#64748b' }}>Tax (5%):</Text>
              <Text>Rs. {invoice.tax.toFixed(2)}</Text>
            </View>
            <View style={styles.grandTotalRow}>
              <Text style={{ fontWeight: 'bold', color: '#0f172a' }}>Total Due:</Text>
              <Text style={{ fontWeight: 'bold', color: '#2563eb', fontSize: 12 }}>Rs. {invoice.total.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerRow}>
            <View>
              <Text style={styles.footerText}>Settlement Sense Pharmacy & Inventory Department</Text>
              <Text style={styles.footerText}>This is an official system-generated purchase invoice record.</Text>
            </View>
            <View style={styles.signatureBox}>
              <View style={styles.signatureLine} />
              <Text style={{ fontSize: 9, fontWeight: 'bold', color: '#0f172a' }}>{invoice.receivedBy}</Text>
              <Text style={{ fontSize: 7, color: '#64748b' }}>Pharmacy / Stores Officer</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
};
