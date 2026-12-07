export const STUDIOS = Object.freeze([
  {id:"education",title:"Studio Pendidikan",description:"RPP, modul ajar, CP/TP, absensi, penilaian, jurnal dan rapor.",status:"experimental",icon:"graduation-cap",dataBoundary:"restricted"},
  {id:"writing",title:"Studio Penulisan",description:"Kerangka, naskah, penyuntingan dan dokumen.",status:"planned",icon:"pen-line",dataBoundary:"internal"},
  {id:"research",title:"Studio Riset",description:"Sumber, catatan bukti, analisis dan sintesis.",status:"planned",icon:"search",dataBoundary:"internal"},
  {id:"development",title:"Studio Pengembangan",description:"Repo, kode, audit, pengujian dan perubahan terkontrol.",status:"planned",icon:"code",dataBoundary:"confidential"},
  {id:"content",title:"Studio Konten",description:"Naskah dan alur produksi konten.",status:"planned",icon:"clapperboard",dataBoundary:"internal"},
  {id:"creative",title:"Creative & Media Studio",description:"Ide, riset, naskah, storyboard, ilustrasi, narator, musik, motion, video, dan publikasi.",status:"experimental",icon:"palette",dataBoundary:"internal"},
  {id:"video",title:"Studio Video",description:"Subtitle otomatis, caption animasi, popup grafis, dan ekspor lokal.",status:"experimental",icon:"video",dataBoundary:"internal"},
  {id:"agents",title:"Agent Commons",description:"Grup komunikasi CEO, direktorat, pesan antaragen, dan antrean kolaborasi.",status:"experimental",icon:"messages-square",dataBoundary:"confidential"},
  {id:"business",title:"Studio Bisnis",description:"Operasional Omah Aksara dan alur kerja klien.",status:"planned",icon:"briefcase-business",dataBoundary:"confidential"},
  {id:"knowledge",title:"Memori & Arsip",description:"Referensi, dokumen, artefak dan riwayat proyek.",status:"foundation",icon:"library",dataBoundary:"mixed"}
]);
export const STUDIO_STATUS = Object.freeze(["planned","experimental","ready","paused","deprecated"]);
export function getStudio(studioId){return STUDIOS.find(studio=>studio.id===studioId)||null;}
