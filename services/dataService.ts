
import { StudentRecord } from '../types';

const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vR-HGub7Lx6z6ufJ8bm3PDvNrl7b7TICLEygXJoyys2zIc7aVCJTja3vyiqo3xzIhyncqogfmPTMkyO/pub?output=csv';

export const fetchStudentData = async (): Promise<StudentRecord[]> => {
  try {
    const response = await fetch(CSV_URL);
    const text = await response.text();
    
    const rows = text.split(/\r?\n/).map(row => {
      const result = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < row.length; i++) {
        const char = row[i];
        if (char === '"') inQuotes = !inQuotes;
        else if (char === ',' && !inQuotes) {
          result.push(current.trim());
          current = '';
        } else {
          current += char;
        }
      }
      result.push(current.trim());
      return result;
    });

    return rows.slice(1)
      .filter(row => row.length >= 5 && row[2] !== "") 
      .map(row => ({
        timestamp: row[0] || '',
        nama: row[1] || '',
        ic: row[2] || '',           // Kolum C
        kelas: row[3] || '',        // Kolum D
        jantina: row[4] || '',      // Kolum E
        rumahSukan: row[5] || '',
        jawatanRumahSukan: row[6] || '',
        kelabPersatuan: row[7] || '',
        jawatanKelab: row[8] || '',
        sukanPermainan: row[9] || '',
        jawatanSukan: row[10] || '',
        badanUniform: row[11] || '',
        jawatanUniform: row[12] || '',
      }));
  } catch (error) {
    console.error('Error fetching student data:', error);
    return [];
  }
};
