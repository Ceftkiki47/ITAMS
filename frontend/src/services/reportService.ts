// Unlike standard API calls that return JSON, 
// for reports we can either download directly using browser native anchor tags or via axios blob.
// Since the backend already sets Content-Disposition headers, the simplest way is to trigger a direct download URL.

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

export const ReportService = {
  downloadAssetReportExcel: () => {
    const token = localStorage.getItem('token');
    // Using fetch to pass Auth header, then triggering a blob download
    return fetch(`${API_URL}/reports/assets/excel`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Report_Aset.xlsx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    });
  },
  
  downloadAssetReportPDF: () => {
    const token = localStorage.getItem('token');
    return fetch(`${API_URL}/reports/assets/pdf`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.blob();
    })
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Report_Aset.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    });
  }
};
