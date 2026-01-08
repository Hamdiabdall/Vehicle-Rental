import { Injectable } from '@nestjs/common';
const PDFDocument = require('pdfkit');

@Injectable()
export class PdfService {
    generateContractPDF(contract: any, stream: any) {
        const doc = new PDFDocument({ margin: 50 });
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('RENTAL CONTRACT', { align: 'center' });
        doc.moveDown();

        // Contract Details
        doc.fontSize(12);
        doc.text(`Contract ID: ${contract.id}`);
        doc.text(`Date: ${new Date(contract.dateSignature).toLocaleDateString()}`);
        doc.text(`Status: ${contract.status}`);
        doc.moveDown();

        // Vehicle Info
        doc.fontSize(14).text('Vehicle Information:', { underline: true });
        doc.fontSize(12);
        if (contract.reservation?.vehicle) {
            const v = contract.reservation.vehicle;
            doc.text(`Vehicle: ${v.brand} ${v.model} (${v.year})`);
            doc.text(`License Plate: ${v.licensePlate}`);
        }
        doc.moveDown();

        // Customer Info
        doc.fontSize(14).text('Customer Information:', { underline: true });
        doc.fontSize(12);
        if (contract.reservation?.user) {
            const u = contract.reservation.user;
            doc.text(`Name: ${u.firstName} ${u.lastName}`);
            doc.text(`Email: ${u.email}`);
        }
        doc.moveDown();

        // Rental Details
        doc.fontSize(14).text('Rental Details:', { underline: true });
        doc.fontSize(12);
        doc.text(`Start Date: ${new Date(contract.reservation.startDate).toLocaleDateString()}`);
        doc.text(`End Date: ${new Date(contract.reservation.endDate).toLocaleDateString()}`);
        doc.text(`Start Mileage: ${contract.startMileage} km`);
        doc.text(`Start Vehicle State: ${contract.startVehicleState}`);
        if (contract.returnMileage) {
            doc.text(`Return Mileage: ${contract.returnMileage} km`);
            doc.text(`Return Vehicle State: ${contract.returnVehicleState}`);
        }
        doc.moveDown();

        // Financial
        doc.fontSize(14).text('Financial Details:', { underline: true });
        doc.fontSize(12);
        doc.text(`Deposit Amount: $${contract.depositAmount.toFixed(2)}`);
        if (contract.refundAmount !== undefined && contract.refundAmount !== null) {
            doc.text(`Refund Amount: $${Number(contract.refundAmount).toFixed(2)}`);
            const retained = contract.depositAmount - contract.refundAmount;
            if (retained > 0) {
                doc.text(`Retained (Damage/Fees): $${retained.toFixed(2)}`);
            }
        }
        doc.text(`Total Price: $${contract.reservation.totalPrice.toFixed(2)}`);

        doc.end();
    }

    generateInvoicePDF(invoice: any, stream: any) {
        const doc = new PDFDocument({ margin: 50 });
        doc.pipe(stream);

        // Header
        doc.fontSize(20).text('INVOICE', { align: 'center' });
        doc.moveDown();

        // Invoice Details
        doc.fontSize(12);
        doc.text(`Invoice ID: ${invoice.id}`);
        doc.text(`Date Issued: ${new Date(invoice.dateIssued).toLocaleDateString()}`);
        doc.text(`Status: ${invoice.status}`);
        doc.moveDown();

        // Customer Info
        if (invoice.contract?.reservation?.user) {
            doc.fontSize(14).text('Bill To:', { underline: true });
            doc.fontSize(12);
            const u = invoice.contract.reservation.user;
            doc.text(`${u.firstName} ${u.lastName}`);
            doc.text(u.email);
            doc.moveDown();
        }

        // Service Details
        doc.fontSize(14).text('Service:', { underline: true });
        doc.fontSize(12);
        if (invoice.contract?.reservation?.vehicle) {
            const v = invoice.contract.reservation.vehicle;
            doc.text(`Vehicle Rental: ${v.brand} ${v.model}`);
            doc.text(`Period: ${new Date(invoice.contract.reservation.startDate).toLocaleDateString()} - ${new Date(invoice.contract.reservation.endDate).toLocaleDateString()}`);
        }
        doc.moveDown();

        // Financial Breakdown
        doc.fontSize(14).text('Amount Details:', { underline: true });
        doc.fontSize(12);
        doc.text(`Subtotal (HT): $${invoice.amountHT.toFixed(2)}`);
        doc.text(`VAT (19%): $${invoice.amountTVA.toFixed(2)}`);

        let total = invoice.amountTTC;
        if (invoice.contract && invoice.contract.status === 'CLOSED') {
            const deposit = invoice.contract.depositAmount || 0;
            const refund = invoice.contract.refundAmount !== null ? invoice.contract.refundAmount : deposit;
            const retained = deposit - refund;
            if (retained > 0) {
                doc.text(`Retained Deposit: $${retained.toFixed(2)}`);
                total += retained;
            }
        }

        doc.font('Helvetica-Bold').fontSize(16).text(`Total (TTC + Fees): $${total.toFixed(2)}`);

        doc.end();
    }
}
