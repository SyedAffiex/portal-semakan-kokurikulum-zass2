
export interface StudentRecord {
  timestamp: string;      // Column A
  nama: string;           // Column B
  ic: string;             // Column C
  kelas: string;          // Column D
  jantina: string;        // Column E (Sebelum ini Tingkatan)
  rumahSukan: string;     // Column F
  jawatanRumahSukan: string; // Column G
  kelabPersatuan: string;    // Column H
  jawatanKelab: string;      // Column I
  sukanPermainan: string;    // Column J
  jawatanSukan: string;      // Column K
  badanUniform: string;      // Column L
  jawatanUniform: string;    // Column M
}

export interface AuthCredentials {
  ic: string;
}
