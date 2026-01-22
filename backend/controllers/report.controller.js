import LeaveRequest from '../models/LeaveRequest.model.js';
import User from '../models/User.model.js';
import XLSX from 'xlsx';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

// @desc    Generate Excel report
// @route   GET /api/reports/excel
// @access  Private (HR/Admin)
export const generateExcelReport = async (req, res, next) => {
  try {
    const { startDate, endDate, employeeId, leaveType, status } = req.query;

    // Build query
    const query = {};
    if (startDate && endDate) {
      query.$or = [
        { startDate: { $gte: new Date(startDate), $lte: new Date(endDate) } },
        { endDate: { $gte: new Date(startDate), $lte: new Date(endDate) } },
      ];
    }
    if (employeeId) query.employee = employeeId;
    if (leaveType) query.leaveType = leaveType;
    if (status) query.status = status;

    const leaves = await LeaveRequest.find(query)
      .populate('employee', 'firstName lastName employeeId email department')
      .populate('approvedBy', 'firstName lastName employeeId')
      .sort({ createdAt: -1 });

    // Prepare data for Excel
    const excelData = leaves.map((leave) => ({
      'Employee ID': leave.employee?.employeeId || 'N/A',
      'Employee Name': leave.employee
        ? `${leave.employee.firstName} ${leave.employee.lastName}`
        : 'N/A',
      'Email': leave.employee?.email || 'N/A',
      'Leave Type': leave.leaveType.toUpperCase(),
      'Start Date': leave.startDate.toISOString().split('T')[0],
      'End Date': leave.endDate.toISOString().split('T')[0],
      'Total Days': leave.totalDays,
      'Status': leave.status.toUpperCase(),
      'Reason': leave.reason,
      'Approved By': leave.approvedBy
        ? `${leave.approvedBy.firstName} ${leave.approvedBy.lastName}`
        : 'N/A',
      'Approved At': leave.approvedAt ? leave.approvedAt.toISOString().split('T')[0] : 'N/A',
      'Rejection Reason': leave.rejectionReason || 'N/A',
      'Manager Comment': leave.managerComment || 'N/A',
      'Applied Date': leave.createdAt.toISOString().split('T')[0],
    }));

    // Create workbook
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    const columnWidths = [
      { wch: 12 }, // Employee ID
      { wch: 20 }, // Employee Name
      { wch: 25 }, // Email
      { wch: 12 }, // Leave Type
      { wch: 12 }, // Start Date
      { wch: 12 }, // End Date
      { wch: 10 }, // Total Days
      { wch: 10 }, // Status
      { wch: 30 }, // Reason
      { wch: 20 }, // Approved By
      { wch: 12 }, // Approved At
      { wch: 25 }, // Rejection Reason
      { wch: 25 }, // Manager Comment
      { wch: 12 }, // Applied Date
    ];
    worksheet['!cols'] = columnWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Leave Report');

    // Generate buffer
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // Set headers
    const filename = `leave_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    res.send(excelBuffer);
  } catch (error) {
    next(error);
  }
};

// @desc    Generate PDF report
// @route   GET /api/reports/pdf
// @access  Private (HR/Admin)
export const generatePDFReport = async (req, res, next) => {
  try {
    const { startDate, endDate, employeeId, leaveType, status } = req.query;

    // Build query
    const query = {};
    if (startDate && endDate) {
      query.$or = [
        { startDate: { $gte: new Date(startDate), $lte: new Date(endDate) } },
        { endDate: { $gte: new Date(startDate), $lte: new Date(endDate) } },
      ];
    }
    if (employeeId) query.employee = employeeId;
    if (leaveType) query.leaveType = leaveType;
    if (status) query.status = status;

    const leaves = await LeaveRequest.find(query)
      .populate('employee', 'firstName lastName employeeId email')
      .populate('approvedBy', 'firstName lastName employeeId')
      .sort({ createdAt: -1 });

    // Create PDF document
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let yPosition = 800;
    const pageHeight = 800;
    const margin = 50;
    const lineHeight = 20;
    const fontSize = 10;

    // Title
    page.drawText('Employee Leave Management Report', {
      x: margin,
      y: yPosition,
      size: 18,
      font: boldFont,
      color: rgb(0, 0, 0),
    });

    yPosition -= 30;

    // Report date
    page.drawText(`Generated on: ${new Date().toLocaleDateString()}`, {
      x: margin,
      y: yPosition,
      size: fontSize,
      font: font,
      color: rgb(0.5, 0.5, 0.5),
    });

    yPosition -= 30;

    // Summary
    page.drawText(`Total Records: ${leaves.length}`, {
      x: margin,
      y: yPosition,
      size: fontSize,
      font: boldFont,
    });

    yPosition -= 40;

    // Table headers
    const headers = ['Employee', 'Type', 'Start', 'End', 'Days', 'Status'];
    const headerWidths = [150, 60, 80, 80, 50, 80];
    let xPosition = margin;

    headers.forEach((header, index) => {
      page.drawText(header, {
        x: xPosition,
        y: yPosition,
        size: fontSize,
        font: boldFont,
        color: rgb(1, 1, 1),
      });
      xPosition += headerWidths[index];
    });

    yPosition -= 25;

    // Draw header background
    page.drawRectangle({
      x: margin,
      y: yPosition + 5,
      width: 500,
      height: 20,
      color: rgb(0.2, 0.2, 0.2),
    });

    yPosition -= 10;

    // Leave records
    leaves.forEach((leave, index) => {
      // Check if we need a new page
      if (yPosition < 100) {
        const newPage = pdfDoc.addPage([595, 842]);
        yPosition = pageHeight;
      }

      const employeeName = leave.employee
        ? `${leave.employee.firstName} ${leave.employee.lastName}`
        : 'N/A';
      const startDate = leave.startDate.toISOString().split('T')[0];
      const endDate = leave.endDate.toISOString().split('T')[0];

      xPosition = margin;
      const rowData = [
        employeeName.substring(0, 20),
        leave.leaveType.toUpperCase(),
        startDate,
        endDate,
        leave.totalDays.toString(),
        leave.status.toUpperCase(),
      ];

      rowData.forEach((data, dataIndex) => {
        page.drawText(data, {
          x: xPosition,
          y: yPosition,
          size: fontSize - 2,
          font: font,
          color: rgb(0, 0, 0),
        });
        xPosition += headerWidths[dataIndex];
      });

      yPosition -= lineHeight;

      // Draw separator line
      if (index < leaves.length - 1) {
        page.drawLine({
          start: { x: margin, y: yPosition + 5 },
          end: { x: margin + 500, y: yPosition + 5 },
          thickness: 0.5,
          color: rgb(0.8, 0.8, 0.8),
        });
      }
    });

    // Generate PDF buffer
    const pdfBytes = await pdfDoc.save();

    // Set headers
    const filename = `leave_report_${new Date().toISOString().split('T')[0]}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    res.send(Buffer.from(pdfBytes));
  } catch (error) {
    next(error);
  }
};
