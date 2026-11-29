export enum SoilTexture {
  COARSE_SAND = 'COARSE_SAND', // Pasir kasar/lepas (regosol)
  SANDY_LOAM = 'SANDY_LOAM',   // Lempung berpasir
  CLAY_PADDY = 'CLAY_PADDY',   // Liat / tanah sawah
}

export enum FreshwaterSource {
  ACTIVE_IRRIGATION = 'ACTIVE_IRRIGATION', // Irigasi teknis / dekat sungai
  SHALLOW_WELL = 'SHALLOW_WELL',           // Sumur dangkal <= 7m
  RAINFED = 'RAINFED',                     // Tadah hujan / sulit air
}

export enum TopographyType {
  LOW_BASIN = 'LOW_BASIN', // Cekungan rendah (rawan intrusi)
  FLAT = 'FLAT',           // Datar
  ELEVATED = 'ELEVATED',   // Dataran lebih tinggi
}

export enum WindIntensity {
  LOW = 'LOW',
  MODERATE = 'MODERATE',
  HIGH = 'HIGH',
}

export enum SoilAmendment {
  NONE = 'NONE',
  ORGANIC_MANURE = 'ORGANIC_MANURE', // Pupuk kandang / kompos
  DOLOMITE_LIME = 'DOLOMITE_LIME',   // Kapur pertanian / dolomit
  CLAY_MUD = 'CLAY_MUD',             // Tanah lempung / lumpur
}

export enum ConservationTech {
  NONE = 'NONE',
  ORGANIC_MULCH = 'ORGANIC_MULCH',     // Mulsa jerami / pangkasan
  PLASTIC_MULCH = 'PLASTIC_MULCH',     // Mulsa plastik cekung
  IMPERVIOUS_LAYER = 'IMPERVIOUS_LAYER', // Lapisan kedap air (30 cm)
  WINDBREAKER = 'WINDBREAKER',         // Pemecah angin
  RAISED_BEDS = 'RAISED_BEDS',         // Sistem bedengan
}

export enum SuitabilityLevel {
  HIGHLY_UNSUITABLE = 'HIGHLY_UNSUITABLE',     // 1. Sangat Tidak Cocok
  NOT_RECOMMENDED = 'NOT_RECOMMENDED',         // 2. Kurang Direkomendasikan
  NEUTRAL = 'NEUTRAL',                         // 3. Netral
  MODERATELY_GOOD = 'MODERATELY_GOOD',         // 4. Cukup Baik
  RECOMMENDED = 'RECOMMENDED',                 // 5. Direkomendasikan
  HIGHLY_RECOMMENDED = 'HIGHLY_RECOMMENDED',   // 6. Sangat Direkomendasikan
}