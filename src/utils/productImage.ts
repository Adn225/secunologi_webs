const galonOrigin = 'https://gestion-stock-218e94d0.vm.galon.page';
const productPath = '/media/products/images/';
const solarPhoto = '/products/DS-2CFSP4-4G.jpg';

// Verified catalog references from Galon. Never replace a photo supplied by the merchant.
const byReference = new Map<string, string>([
  ['DS-1602ZJ', 'téléchargement_54.jfif'],
  ['DS-2AE4225TI-D', 'DS-2AE4225TI-D-119_ds-2ae4225ti-d_CcdwDeN.jpeg'],
  ['DS-2CD1023G0E-I', 'DS-2CD1023G0E-I-462_ds-2cd1023g0e-i_0UEdfX3.jpeg'],
  ['DS-2CD1743G0-IZ', 'téléchargement_57.jfif'],
  ['DS-2CD2047G2-L', 'DS-2CD2047G2-L-310_ds-2cd2047g2-l_9bxUjNH.jpeg'],
  ['DS-2CD2047G2-LU', 'DS-2CD2047G2-LU-600_ds-2cd2047g2-lu_oTLv9Nf.jpeg'],
  ['DS-2CD2146G2-I', 'téléchargement_62.jfif'],
  ['DS-2CD2347G2-LU', 'DS-2CD2347G2-LU_ds-2cd2347g2-lu-28.png'],
  ['DS-2CE16D0T-ITPFS', 'DS-2CE16D0T-ITPFS-99_ds-2ce16d0t-itpfs_zwKlL9F.jpeg'],
  ['DS-2CE16D0T-LPFS', 'DS-2CE16D0T-LPFS-97_ds-2ce16d0t-lpfs_YSe9vRJ.jpeg'],
  ['DS-2CE70DF0T-MF', 'pending/DS-2CE70DF0T-MF-1015_CAMARA-DOMO-VU-PNG-2.png'],
  ['DS-2CE76D0T-ITPFS', 'DS-2CE76D0T-ITPFS-100_ds-2ce76d0t-itpfs_jTlFtAL.jpeg'],
  ['DS-2DE4215IW-DE', 'DS-2DE4215IW-DE-659_ds-2de4215iw-de_EKen3fW.jpeg'],
  ['DS-7616NI-Q2', 'DS-7616NI-Q2-152_ds-7616ni-q2_7lLEcxk.jpeg'],
  ['DS-K1108AMK', 'DS-K1108AMK-536_ds-k1108amk_iPwbsfd.jpeg'],
  ['DS-K1F100-D8E', 'DS-K1F100-D8E-477_ds-k1f100-d8e_0xLIUqv.jpeg'],
  ['DS-K1F600U-D6E-F', 'ds-k1f600u-d6e-f.jpg'],
  ['DS-K1T343MFX', 'pending/ds-k1t343mfx-face-recognition-terminal-88_StyjQok.thumb_.1280.1280-1.png.png'],
  ['DS-K1T802M', 'DS-K1T802M-365_ds-k1t802m_FrmWKI1.jpeg'],
  ['DS-K4G100', 'DS-K4G100-619_ds-k4g100_bGHFux2.jpeg'],
  ['DS-KB2411T-IM', 'téléchargement_-_2026-02-13T231736.836.jfif'],
  ['DS-KD-ACW3', 'hikvision-ds-kd-acw3-accessoires.jpg'],
  ['DS-KD-KK', 'DS-KD-KK-521_ds-kd-kk_z3Guhxi.jpeg'],
  ['DS-KIS203T', 'DS-KIS203T-388_ds-kis203t_85RvvAb.jpeg'],
  ['DS-KIS603-P', 'DS-KIS603-P-463_ds-kis603-p_OajOEZc.jpeg'],
  ['DS-KM9503', 'DS-KM9503_image_1_1.png'],
  ['DS-PHA20-W2P', 'DS-PHA20-W2P-742_ds-pha20-w2p_Ozcbij5.jpeg'],
  ['DS-PI-D60/FM', 'DS-PI-D60-FM-465_ds-pi-d60fm_bDRTIZk.jpeg'],
  ['IDS-7204HQHI-M1/S', 'IDS-7204HQHI-M1-S-588_ids-7204hqhi-m1s_g1shOnh.jpeg'],
  ['IDS-7216HQHI-M2/S', 'IDS-7216HQHI-M2-S-130_ids-7216hqhi-m2s_r6DBLQs.jpeg'],
]);

function missingPhoto(name: string) {
  if (name === 'CAMERA SOLAIRE PT 4MP') return solarPhoto;
  // Preserve model suffixes (e.g. /16P, /SL). Do not match partial references.
  const reference = name.trim().split(/[\s(]/, 1)[0].toUpperCase();
  const path = byReference.get(reference);
  return path ? new URL(productPath + path, galonOrigin).href : undefined;
}

// Resolve only for display. Admin edits and orders retain the original product data.
export function productImageUrl(source?: string | null, name = ''): string | undefined {
  const value = source?.trim();
  if (!value) return missingPhoto(name);

  try {
    const url = new URL(value, galonOrigin);
    if (url.hostname === 'via.placeholder.com') return missingPhoto(name);
    if (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      (url.hostname === 'samr.pythonanywhere.com' || url.origin === galonOrigin) &&
      url.pathname.startsWith(productPath)
    ) {
      // This original is in the Galon archive only, not in the active media volume.
      if (url.pathname === productPath + 'DS-2CFSP4_4G_image_1.png') return solarPhoto;
      // Keep the original escaping, including accents and nested pending/ paths.
      return galonOrigin + url.pathname + url.search;
    }
  } catch {
    return;
  }

  return value;
}
