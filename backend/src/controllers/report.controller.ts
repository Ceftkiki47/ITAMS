import { Request, Response } from 'express';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { Asset, Category, Brand, Location, Department } from '../models';
import { sendError } from '../utils/responseHelper';

/**
 * GET /api/v1/reports/assets/excel
 */
export const exportAssetsExcel = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assets = await Asset.findAll({
      include: [
        { model: Category, as: 'category', attributes: ['name'] },
        { model: Brand, as: 'brand', attributes: ['name'] },
        { model: Location, as: 'location', attributes: ['name'] },
        { model: Department, as: 'department', attributes: ['name'] },
      ],
      order: [['created_at', 'DESC']],
    });

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Daftar Aset');

    worksheet.columns = [
      { header: 'No', key: 'no', width: 5 },
      { header: 'Kode Aset', key: 'asset_code', width: 20 },
      { header: 'Nama Aset', key: 'name', width: 30 },
      { header: 'Kategori', key: 'category', width: 20 },
      { header: 'Brand', key: 'brand', width: 20 },
      { header: 'Lokasi', key: 'location', width: 20 },
      { header: 'Departemen', key: 'department', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
    ];

    assets.forEach((asset: any, index: number) => {
      worksheet.addRow({
        no: index + 1,
        asset_code: asset.asset_code,
        name: asset.name,
        category: asset.category?.name || '-',
        brand: asset.brand?.name || '-',
        location: asset.location?.name || '-',
        department: asset.department?.name || '-',
        status: asset.status,
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=Report_Aset.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('exportAssetsExcel error:', error);
    sendError(res, 'Gagal export data excel');
  }
};

/**
 * GET /api/v1/reports/assets/pdf
 */
export const exportAssetsPDF = async (_req: Request, res: Response): Promise<void> => {
  try {
    const assets = await Asset.findAll({
      include: [
        { model: Category, as: 'category', attributes: ['name'] },
        { model: Location, as: 'location', attributes: ['name'] },
      ],
      order: [['created_at', 'DESC']],
    });

    const doc = new PDFDocument({ margin: 30, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=Report_Aset.pdf');
    
    doc.pipe(res);

    doc.fontSize(16).text('Laporan Daftar Aset IT', { align: 'center' });
    doc.moveDown();

    doc.fontSize(10);
    const tableTop = 100;
    let y = tableTop;

    // Header
    doc.text('No', 30, y);
    doc.text('Kode Aset', 60, y);
    doc.text('Nama Aset', 160, y);
    doc.text('Kategori', 300, y);
    doc.text('Lokasi', 400, y);
    doc.text('Status', 500, y);
    y += 20;

    // Rows
    assets.forEach((asset: any, index: number) => {
      if (y > 750) {
        doc.addPage();
        y = 30;
      }
      doc.text(`${index + 1}`, 30, y);
      doc.text(asset.asset_code, 60, y);
      doc.text(asset.name, 160, y);
      doc.text(asset.category?.name || '-', 300, y);
      doc.text(asset.location?.name || '-', 400, y);
      doc.text(asset.status, 500, y);
      y += 20;
    });

    doc.end();
  } catch (error) {
    console.error('exportAssetsPDF error:', error);
    sendError(res, 'Gagal export data PDF');
  }
};
