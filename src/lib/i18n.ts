export type Lang = 'ms' | 'en';

export interface ActiveDutyContext {
  lifeguardName: string;
  staffId: string;
  licenseType: string;
  licenseNo: string;
  licenseExpiry: string;
  shift: string;
  station: string;
  radioChannel: string;
}

export const CHECK_IN_CHECKLIST = {
  general: [
    {
      id: 'uniform',
      ms: 'Pakaian seragam lifeguard lengkap, wisel & lanyard dipakai',
      en: 'Full lifeguard uniform, whistle & lanyard worn',
    },
    {
      id: 'radio',
      ms: 'Radio walkie-talkie diuji, bateri penuh & saluran betul',
      en: 'Walkie-talkie tested, fully charged & correct channel',
    },
    {
      id: 'rescue_tube',
      ms: 'Tiub penyelamat (torpedo/rescue tube) bersih & tali dalam keadaan baik',
      en: 'Rescue tube / torpedo clean & strap/line intact',
    },
    {
      id: 'first_aid',
      ms: 'Peti pertolongan cemas (First Aid Kit) lengkap & belum tamat tempoh',
      en: 'First Aid Kit stocked & items within expiry date',
    },
    {
      id: 'aed_oxygen',
      ms: 'AED & unit oksigen (jika ada) sedia digunakan & pad diperiksa',
      en: 'AED & oxygen unit (if equipped) ready & pads checked',
    },
    {
      id: 'signage',
      ms: 'Papan tanda peraturan kolam/pantai & kedalaman jelas kelihatan',
      en: 'Pool/beach rules & depth signage clearly visible',
    },
    {
      id: 'hydration_sun',
      ms: 'Pelindung matahari, cermin mata polarisasi & air minuman dibawa',
      en: 'Sunscreen, polarized sunglasses & drinking water ready',
    },
  ],
  ocean: [
    {
      id: 'buoy_line',
      ms: 'Semak tali boya kawasan berenang laut (tiada putus / hanyut)',
      en: 'Inspect ocean swimming area buoy line (no breaks / drift)',
    },
    {
      id: 'flags',
      ms: 'Pasang bendera amaran pantai mengikut keadaan laut & arus semasa',
      en: 'Hoist beach warning flag matching current sea & current state',
    },
    {
      id: 'rescue_board',
      ms: 'Papan penyelamat (rescue board) & fins diletakkan di lokasi pantai',
      en: 'Rescue board & fins positioned ready at beach tower',
    },
    {
      id: 'binoculars',
      ms: 'Teropong (binoculars) & megafon berfungsi dengan baik',
      en: 'Binoculars & megaphone tested and operational',
    },
    {
      id: 'hazards_scan',
      ms: 'Imbas awal pantai: obor-obor, serpihan tajam, kayu hanyut atau arus karau',
      en: 'Initial hazard scan: jellyfish, sharp debris, drift logs or rip currents',
    },
    {
      id: 'tide_check',
      ms: 'Sahkan jadual pasang surut air laut & ramalan cuaca untuk syif ini',
      en: 'Verify tide chart & weather forecast for this shift',
    },
    {
      id: 'vinegar_kit',
      ms: 'Cuka / kit rawatan sengatan obor-obor tersedia di menara pantai',
      en: 'Vinegar / marine sting treatment kit stocked at beach post',
    },
  ],
} as const;

export const HANDOVER_GEAR_ITEMS = [
  {
    id: 'rescue_tubes',
    ms: 'Semua tiub penyelamat / pelampung cincin dipulangkan & sempurna',
    en: 'All rescue tubes / ring buoys returned & intact',
  },
  {
    id: 'rescue_board',
    ms: 'Papan penyelamat laut & sirip (fins) dibilas & disimpan kemas',
    en: 'Ocean rescue board & fins rinsed & stowed properly',
  },
  {
    id: 'radios_charged',
    ms: 'Radio walkie-talkie diserah & diletakkan pada pengecas',
    en: 'Walkie-talkie radios handed in & placed on charger',
  },
  {
    id: 'first_aid_restock',
    ms: 'Peti First Aid disemak & item yang digunakan direkod untuk isian semula',
    en: 'First Aid Kit checked & used items logged for restocking',
  },
  {
    id: 'binoculars_mega',
    ms: 'Teropong & megafon bersih dan disimpan di kabinet keselamatan',
    en: 'Binoculars & megaphone wiped & locked in safety cabinet',
  },
  {
    id: 'flags_lowered',
    ms: 'Bendera pantai diturunkan / dikemaskini untuk syif seterusnya',
    en: 'Beach flags lowered / updated for incoming shift',
  },
  {
    id: 'watersports_vests',
    ms: 'Jaket keselamatan & peralatan water sports dibilas, dikira & disimpan',
    en: 'Water sports life vests & gear rinsed, counted & secured',
  },
  {
    id: 'logs_synced',
    ms: 'Semua laporan insiden & log kawasan laut telah direkod ke Google Sheet',
    en: 'All incident reports & ocean watch logs saved to Google Sheet',
  },
] as const;

export const FLAG_OPTIONS = [
  {
    id: 'GREEN',
    colorClass: 'bg-emerald-600',
    ringClass: 'ring-emerald-600',
    textClass: 'text-emerald-800',
    softBg: 'bg-emerald-50 border-emerald-200',
    msLabel: 'Bendera Hijau',
    enLabel: 'Green Flag',
    msDesc: 'Keadaan laut tenang & selamat untuk berenang dalam kawasan boya.',
    enDesc: 'Calm sea conditions. Safe for swimming within the buoyed zone.',
  },
  {
    id: 'YELLOW',
    colorClass: 'bg-amber-500',
    ringClass: 'ring-amber-500',
    textClass: 'text-amber-800',
    softBg: 'bg-amber-50 border-amber-200',
    msLabel: 'Bendera Kuning',
    enLabel: 'Yellow Flag',
    msDesc: 'Berhati-hati. Ombak atau arus sederhana; pantau kanak-kanak rapat.',
    enDesc: 'Caution. Moderate waves or currents; closely supervise children.',
  },
  {
    id: 'RED',
    colorClass: 'bg-red-600',
    ringClass: 'ring-red-600',
    textClass: 'text-red-800',
    softBg: 'bg-red-50 border-red-200',
    msLabel: 'Bendera Merah',
    enLabel: 'Red Flag',
    msDesc: 'Bahaya tinggi. Arus kuat / ombak besar; mandi laut tidak digalakkan.',
    enDesc: 'High hazard. Strong currents or heavy surf; swimming discouraged.',
  },
  {
    id: 'DOUBLE_RED',
    colorClass: 'bg-red-800',
    ringClass: 'ring-red-800',
    textClass: 'text-red-900',
    softBg: 'bg-red-100/80 border-red-300',
    msLabel: 'Merah Berganda',
    enLabel: 'Double Red',
    msDesc: 'Kawasan laut DITUTUP. Tiada tetamu dibenarkan masuk ke dalam air.',
    enDesc: 'Water CLOSED to guests. No entry permitted due to severe hazard.',
  },
  {
    id: 'PURPLE',
    colorClass: 'bg-violet-700',
    ringClass: 'ring-violet-700',
    textClass: 'text-violet-900',
    softBg: 'bg-violet-50 border-violet-200',
    msLabel: 'Bendera Ungu',
    enLabel: 'Purple Flag',
    msDesc: 'Amaran hidupan laut berbahaya (obor-obor, pari, landak laut).',
    enDesc: 'Dangerous marine life present (jellyfish, stingrays, sea urchins).',
  },
] as const;

export const COPY = {
  ms: {
    brand: 'SiagaLaut',
    langSwitchLabel: 'English',
    authChecking: 'Menyemak sambungan Google anda…',
    landingKicker: 'Sistem Operasi Lifeguard Hotel & Resort',
    landingTitle: 'Rekod tugas pantai, kolam & laut terus ke Google Sheets.',
    landingSubtitle:
      'Direka khusus untuk penyelamat kelemasan Malaysia — dwibahasa (BM & EN) merangkumi masuk tugas, pemantauan kawasan berenang di laut, laporan insiden, tugas water sport & kebudayaan, serah tugas (handover), panduan bina SOP serta pembaharuan lesen LSSM & SSI.',
    landingConnectNote:
      'Sambungkan akaun Google anda untuk membenarkan aplikasi mencipta dan mengemas kini buku log anda dalam Google Sheets dan Google Drive.',
    landingFeature1Title: 'Mula Tugas & Kawasan Laut',
    landingFeature1Desc:
      'Butiran lesen, semakan kelengkapan kolam/pantai, bendera amaran & integriti tali boya.',
    landingFeature2Title: 'Insiden & Tugas Hotel',
    landingFeature2Desc:
      'Laporan kecemasan tersusun, log water sports, jaket keselamatan & aktiviti kebudayaan.',
    landingFeature3Title: 'Panduan SOP & Lesen LSSM/SSI',
    landingFeature3Desc:
      'Penjana rangka SOP operasi sedia cetak serta tawaran pembaharuan lesen rasmi.',
    landingPrivacy:
      'Aplikasi ini hanya mengakses fail buku log SiagaLaut yang dicipta atau dipilih dalam Google Drive anda.',
    signInBtn: 'Log masuk dengan Google',
    signingInBtn: 'Menyambungkan akaun Google…',
    signInError:
      'Log masuk dibatalkan atau disekat. Sila benarkan tetingkap pop-up dan cuba semula.',
    reauthNeeded:
      'Sesi Google anda telah tamat. Sila log masuk semula untuk terus menyimpan ke Google Sheets.',

    nav: {
      checkin: 'Mula Tugas',
      ocean: 'Pantauan Laut',
      incident: 'Laporan Insiden',
      hotel: 'Tugas Hotel',
      handover: 'Serah Tugas',
      logs: 'Rekod Google',
      sop: 'SOP & Lesen',
    },
    navSubtitle: {
      checkin: 'Profil lifeguard & semakan kelengkapan masuk tugas',
      ocean: 'Pemantauan kawasan berenang laut, bendera & boya',
      incident: 'Rekod insiden, penyelamatan & tindakan kecemasan',
      hotel: 'Operasi water sports & aktiviti kebudayaan hotel',
      handover: 'Serah tugas akhir syif kepada In-Charge / Penyelia',
      logs: 'Data langsung daripada hamparan Google Sheets anda',
      sop: 'Panduan membina SOP, naik taraf Pro & pembaharuan lesen LSSM/SSI',
    },
    openSheet: 'Buka Google Sheet',
    connectingSheet: 'Menyediakan buku log Google…',
    sheetReady: 'Google Sheet Bersedia',
    signOut: 'Log Keluar',
    saving: 'Menyimpan ke Google Sheets…',
    savedSuccess: 'Berjaya direkod ke Google Sheets',
    saveErrorPrefix: 'Gagal menyimpan:',
    activeDutyLabel: 'Sedang Bertugas',
    noActiveDuty: 'Belum daftar masuk syif hari ini',

    // Check-In View
    checkinHeroTitle: 'Daftar Masuk & Kelengkapan Tugas',
    checkinHeroDesc:
      'Lengkapkan maklumat lifeguard dan sahkan kesediaan peralatan kolam serta pantai sebelum mula memantau tetamu.',
    secPersonal: 'Butiran Lifeguard Masuk Tugas',
    fullName: 'Nama Penuh',
    fullNamePh: 'Cth: Ahmad Hafiez bin Husni',
    staffId: 'No. ID Staf / Lencana',
    staffIdPh: 'Cth: LG-042',
    licenseType: 'Jenis Lesen / Sijil',
    licenseNo: 'No. Sijil / Lesen',
    licenseNoPh: 'Cth: LSSM-2025-8821',
    licenseExpiry: 'Tarikh Tamat Tempoh Lesen',
    expiryWarning:
      'Lesen anda hampir atau sudah tamat tempoh. Lihat bahagian SOP & Lesen untuk tawaran pembaharuan LSSM / SSI.',
    shift: 'Syif Tugas',
    station: 'Stesen / Zon Utama',
    radioChannel: 'Saluran Radio',
    secGeneralGear: 'Keperluan Asas & Kolam',
    secOceanGear: 'Keperluan Pantai & Kawasan Laut',
    issueNotes: 'Item Hilang / Rosak (Jika Ada)',
    issueNotesPh: 'Nyatakan peralatan yang perlukan gantian atau baik pulih segera…',
    remarks: 'Catatan Tambahan Masuk Tugas',
    remarksPh: 'Contoh: Cuaca mendung sebelah pagi, taklimat bersama penyelia selesai.',
    submitCheckIn: 'Simpan Rekod Masuk Tugas',
    checkedCount: 'disemak',

    // Ocean Watch View
    oceanHeroTitle: 'Pemantauan Kawasan Berenang di Laut',
    oceanHeroDesc:
      'Rekod status bendera pantai, keadaan pasang surut, integriti tali boya dan bilangan perenang secara berkala.',
    flagSelectionTitle: 'Status Bendera Amaran Pantai',
    sectorLabel: 'Zon / Sektor Pantai',
    sectorPh: 'Cth: Menara A — Zon Timur',
    tideState: 'Keadaan Pasang Surut',
    waveHeight: 'Ketinggian Ombak',
    currentCond: 'Keadaan Arus',
    visibility: 'Jarak Penglihatan Air',
    buoyStatus: 'Keadaan Tali Boya Kawasan Renang',
    marineHazards: 'Hidupan Laut / Halangan Berbahaya',
    marineHazardsPh: 'Tiada / Obor-obor dikesan berhampiran boya 3 / Kayu hanyut',
    swimmersIn: 'Bil. Perenang Dalam Zon Boya',
    swimmersOut: 'Bil. Perenang Luar Zon Boya',
    watercraftCheck: 'Jarak Bot / Jet Ski Dari Kawasan Renang',
    oceanNotes: 'Catatan Pemerhatian Laut',
    oceanNotesPh: 'Tindakan teguran kepada tetamu atau perkembangan cuaca…',
    submitOcean: 'Simpan Log Pantauan Laut',

    // Incident Report View
    incidentHeroTitle: 'Laporan Insiden & Penyelamatan',
    incidentHeroDesc:
      'Gunakan borang ini setiap kali berlaku kecederaan, penyelamatan air, sengatan hidupan laut atau gangguan keselamatan.',
    eapTitle: 'Rujukan Pantas Pelan Tindakan Kecemasan (EAP)',
    eapSteps: [
      'Kenal pasti & bunyikan isyarat wisel kecemasan kepada pasukan.',
      'Aktifkan penyelamatan dengan peralatan sesuai & lindungi keselamatan sendiri.',
      'Beri rawatan awal (First Aid / CPR / AED / cuka sengatan) & hubungi In-Charge / EMS 999.',
      'Lengkapkan laporan penuh di bawah segera selepas keadaan stabil.',
    ],
    reportId: 'No. Rujukan Laporan',
    incidentDateTime: 'Tarikh & Masa Kejadian',
    zoneLocation: 'Lokasi / Zon Kejadian',
    zoneLocationPh: 'Cth: Kolam Utama (Kawasan Dalam 1.8m) / Laut Sektor B',
    incidentCategory: 'Kategori Insiden',
    severity: 'Tahap Keterukan',
    victimNameAge: 'Nama & Umur Mangsa / Tetamu',
    victimNameAgePh: 'Cth: Encik Tan (34 tahun)',
    guestContact: 'No. Bilik / Telefon Mangsa',
    guestContactPh: 'Cth: Bilik 214 / 012-3456789',
    incidentSummary: 'Ringkasan Kejadian',
    incidentSummaryPh: 'Terangkan secara ringkas punca, kronologi dan keadaan mangsa…',
    actionTaken: 'Tindakan Penyelamatan & Rawatan Awal',
    actionTakenPh: 'Contoh: Rescue tube digunakan, luka dibersihkan & dibalut, cuka disapu…',
    emsCalled: 'Status Bantuan Perubatan / EMS',
    witnessDetails: 'Butiran Saksi (Nama & No. Tel)',
    witnessDetailsPh: 'Nama staf atau tetamu yang menyaksikan kejadian…',
    followUp: 'Tindakan Susulan Diperlukan',
    followUpPh: 'Contoh: Lapor ke Pengurus Hotel, periksa jubin licin, susulan dengan tetamu.',
    submitIncident: 'Hantar Laporan Insiden ke Google Sheets',

    // Hotel Duties View
    hotelHeroTitle: 'Tugas Tambahan Hotel (Water Sport & Kebudayaan)',
    hotelHeroDesc:
      'Rekod tugas sokongan luar kolam/pantai seperti operasi sukan air, penyeliaan peralatan dan aktiviti kebudayaan tetamu.',
    tabWaterSport: 'Water Sports & Rekreasi Air',
    tabCultural: 'Aktiviti Kebudayaan & Acara',
    activityType: 'Jenis Aktiviti',
    startTime: 'Masa Mula',
    endTime: 'Masa Tamat',
    participantsCount: 'Bil. Peserta / Tetamu',
    equipmentChecked: 'Peralatan Dikeluarkan / Disemak',
    equipmentCheckedPh: 'Cth: 4 Kayak, 8 Jaket Keselamatan Saiz M/L, 4 Pendayung',
    briefingDone: 'Taklimat keselamatan diberi kepada peserta sebelum bermula',
    waiverVerified: 'Borang akuan / pelepasan tanggungjawab (waiver) disahkan',
    equipmentCond: 'Keadaan Peralatan Selepas Digunakan',
    hotelRemarks: 'Catatan Operasi / Maklum Balas Tetamu',
    hotelRemarksPh: 'Sebarang kerosakan ringan, permintaan tetamu atau kejayaan acara…',
    submitHotel: 'Simpan Rekod Tugas Hotel',

    // Handover View
    handoverHeroTitle: 'Serah Tugas Akhir Syif kepada In-Charge',
    handoverHeroDesc:
      'Pastikan semua peralatan dipulangkan, isu keselamatan dilaporkan dan status laut diserahkan secara jelas kepada penyelia bertugas.',
    outgoingLg: 'Lifeguard Menyerah Tugas',
    shiftCompleted: 'Syif Yang Ditamatkan',
    incomingIc: 'Nama In-Charge / Penyelia Penerima',
    incomingIcPh: 'Cth: En. Razak bin Ismail (Beach Supervisor)',
    handoverTime: 'Masa Serah Tugas',
    gearReturnTitle: 'Senarai Semak Pulangan Peralatan & Rekod',
    equipmentIssues: 'Kerosakan / Kekurangan Peralatan',
    equipmentIssuesPh: 'Nyatakan tiada atau senaraikan item yang rosak / kurang…',
    pendingTasks: 'Tugasan Tertangguh Untuk Syif Seterusnya',
    pendingTasksPh: 'Contoh: Semak semula boya no. 4 ketika air surut esok pagi…',
    seaOutlook: 'Ramalan Laut & Cuaca Untuk Syif Akan Datang',
    seaOutlookPh: 'Contoh: Angin bertiup kencang dari barat, jangkaan bendera kuning.',
    handoverNotes: 'Nota Tambahan Serah Tugas',
    handoverNotesPh: 'Maklumat penting tetamu VIP, insiden kecil atau arahan pengurus…',
    submitHandover: 'Lengkapkan & Rekod Serah Tugas',

    // Google Logs View
    logsTitle: 'Rekod Langsung Google Sheets',
    logsDesc:
      'Semua data yang anda simpan direkod secara terus ke dalam hamparan Google peribadi atau hotel anda.',
    refreshBtn: 'Muat Semula',
    exportCsvBtn: 'Muat Turun CSV',
    linkSheetBtn: 'Pautkan Sheet Lain',
    newWorkbookBtn: 'Cipta Fail Baru',
    searchPh: 'Cari rekod dalam tab ini…',
    loadingLogs: 'Memuatkan rekod daripada Google Sheets…',
    emptyLogsTitle: 'Belum ada rekod dalam tab ini',
    emptyLogsDesc:
      'Isi dan simpan borang berkaitan supaya rekod pertama muncul di sini dan terus tersimpan dalam Google Sheets anda.',
    deleteBtn: 'Padam',
    confirmDeleteTitle: 'Padam Rekod dari Google Sheets?',
    confirmDeleteDesc:
      'Tindakan ini akan memadam baris yang dipilih secara kekal daripada Google Sheet anda. Pastikan anda telah menyemak sebelum meneruskan.',
    confirmNewBookTitle: 'Cipta Buku Log Google Sheets Baru?',
    confirmNewBookDesc:
      'Aplikasi akan mencipta fail hamparan baru yang kosong dengan kesemua 6 tab operasi SiagaLaut dalam Google Drive anda. Fail lama anda tidak akan dipadam.',
    cancel: 'Batal',
    confirm: 'Sahkan',
    linkSheetTitle: 'Pautkan Google Sheet Sedia Ada',
    linkSheetDesc:
      'Tampal URL atau Spreadsheet ID fail Google Sheets anda. Tab SiagaLaut yang belum wujud akan ditambah secara automatik.',
    linkSheetPh: 'https://docs.google.com/spreadsheets/d/...',
    linkSheetSubmit: 'Sambungkan Sheet',
    rowsCount: 'rekod',

    // SOP & License View
    sopHeroTitle: 'Panduan Bina SOP, Versi Terperinci & Pembaharuan Lesen',
    sopHeroDesc:
      'Rangka lengkap untuk membina Standard Operating Procedure (SOP) operasi lifeguard hotel & pantai, pilihan aplikasi tersuai, serta tawaran pembaharuan lesen LSSM atau SSI.',
    sopGuideTitle: 'Cara Membina SOP Operasi Lifeguard Yang Berkesan',
    sopGuideIntro:
      'Gunakan 6 teras ini sebagai asas dokumen SOP hotel atau resort anda supaya mematuhi piawaian keselamatan air dan mudah diaudit.',
    sopPillars: [
      {
        num: '01',
        title: 'Skop, Peranan & Rantaian Arahan',
        desc: 'Tetapkan sempadan kawasan jagaan (kolam, pantai, kawasan berenang laut), kelayakan minimum (LSSM / SSI) dan siapa yang menjadi In-Charge semasa kecemasan.',
      },
      {
        num: '02',
        title: 'Pemeriksaan Sebelum Pembukaan',
        desc: 'Prosedur tetap semakan kejernihan air, suhu, peralatan penyelamat, First Aid, AED, bendera pantai, tali boya dan jadual pasang surut.',
      },
      {
        num: '03',
        title: 'Standard Pengawasan & Giliran Tugas',
        desc: 'Peraturan pengimbasan 10/20 saat, penggiliran menara setiap 30–45 minit untuk elak keletihan dan nisbah lifeguard-ke-perenang.',
      },
      {
        num: '04',
        title: 'Protokol Kawasan Berenang Laut & Bendera',
        desc: 'Definisi jelas tindakan bagi bendera Hijau, Kuning, Merah, Merah Berganda dan Ungu serta jarak selamat bot / jet ski daripada garisan boya.',
      },
      {
        num: '05',
        title: 'Pelan Tindakan Kecemasan (EAP) & Insiden',
        desc: 'Kod isyarat wisel, pembahagian peranan (Penyelamat, Pengawal Kawasan, Penjaga First Aid, Pemanggil EMS 999) dan kewajipan laporan bertulis.',
      },
      {
        num: '06',
        title: 'Tugas Hotel (Water Sport & Kebudayaan) & Handover',
        desc: 'Syarat taklimat keselamatan, jaket keselamatan, semakan borang pelepasan (waiver) dan pengesahan serah tugas setiap penutupan syif.',
      },
    ],
    sopBuilderTitle: 'Penjana Rangka SOP Operasi',
    sopHotelName: 'Nama Hotel / Resort / Pantai',
    sopHotelPh: 'Cth: Bayu Laut Resort Langkawi',
    sopScope: 'Skop Operasi',
    sopStandard: 'Piawaian Rujukan Lesen',
    copySopBtn: 'Salin Teks SOP',
    copiedSopBtn: 'Disalin!',
    printSopBtn: 'Cetak / Simpan PDF',

    upgradeTitle: 'Perlukan Aplikasi Lifeguard Lebih Terperinci Untuk Hotel Anda?',
    upgradeDesc:
      'Jika pasukan anda mahukan sistem yang lebih menyeluruh dan disesuaikan mengikut operasi resort sebenar, langganan pelan lanjutan tersedia dengan ciri tambahan.',
    upgradeCompareStandard: 'Asas (SiagaLaut Semasa)',
    upgradeComparePro: 'Pelan Terperinci Resort / Pasukan',
    upgradeRows: [
      {
        feature: 'Log Masuk Tugas, Laut, Insiden, Hotel & Handover',
        std: 'Disertakan (Google Sheets)',
        pro: 'Disertakan + Papan Pemuka Pengurus',
      },
      {
        feature: 'Penyediaan Dokumen SOP Operasi',
        std: 'Penjana Rangka Asas BM/EN',
        pro: 'Semakan & Penyesuaian SOP Penuh Resort',
      },
      {
        feature: 'Rekod & Amaran Tamat Tempoh Lesen Pasukan',
        std: 'Individu',
        pro: 'Pemantauan Pukal Semua Staf Lifeguard',
      },
      {
        feature: 'Akses Pembaharuan Lesen LSSM / SSI',
        std: 'Harga Standard',
        pro: 'Tawaran Istimewa Pelanggan Langganan',
      },
    ],

    licenseTitle: 'Tawaran Pembaharuan Lesen LSSM & SSI Lifeguard',
    licenseSubtitle:
      'Pelanggan yang melanggan versi lanjutan aplikasi layak menerima tawaran khas untuk memperbaharui lesen lifeguard sama ada LSSM atau SSI bersama kami.',
    lssmTitle: 'Lesen LSSM (Life Saving Society Malaysia)',
    lssmPoints: [
      'Semakan status kelayakan & tarikh luput sijil semasa',
      'Bimbingan ulang kaji kemahiran renang, menyelamat & CPR/First Aid',
      'Koordinasi sesi ujian semula / pembaharuan bersama jurulatih bertauliah',
    ],
    ssiTitle: 'Lesen SSI (Scuba Schools International) Lifeguard',
    ssiPoints: [
      'Laluan kemas kini sijil kolam, pantai atau open-water lifeguard',
      'Latihan semula teknik rescue board, torpedo tube & pengendalian oksigen',
      'Sokongan pendaftaran digital dan rekod pensijilan antarabangsa',
    ],
    inquiryTitle: 'Daftar Minat: Pembaharuan Lesen / Naik Taraf Aplikasi',
    inquiryDesc:
      'Maklumat anda akan direkodkan terus ke tab License_Renewals dalam Google Sheets anda sebagai rujukan rasmi.',
    inqName: 'Nama Penuh',
    inqPhone: 'No. Telefon / WhatsApp',
    inqEmail: 'Emel',
    inqCompany: 'Nama Hotel / Syarikat',
    inqLicense: 'Lesen Pilihan',
    inqExpiry: 'Tarikh Tamat Lesen Semasa',
    inqPackage: 'Pilihan Langganan / Keperluan',
    inqNotes: 'Catatan / Bilangan Staf',
    inqNotesPh: 'Cth: 6 orang lifeguard ingin renew lesen LSSM bulan depan & bincang SOP.',
    submitInquiry: 'Hantar & Rekod Permintaan',
  },
  en: {
    brand: 'SiagaLaut',
    langSwitchLabel: 'Bahasa Malaysia',
    authChecking: 'Checking your Google connection…',
    landingKicker: 'Hotel & Resort Lifeguard Operations System',
    landingTitle: 'Log beach, pool & ocean duty straight to Google Sheets.',
    landingSubtitle:
      'Built for Malaysian resort and coastal lifeguards — bilingual (BM & EN) covering shift check-in, ocean swimming area monitoring, incident reporting, water sports & cultural hotel duties, shift handover, SOP builder guide, and LSSM/SSI license renewal.',
    landingConnectNote:
      'Connect your Google account so the app can create and update your personal or resort logbook inside Google Sheets and Google Drive.',
    landingFeature1Title: 'Check-In & Ocean Area',
    landingFeature1Desc:
      'License details, pool/beach gear readiness checks, warning flags & buoy line integrity.',
    landingFeature2Title: 'Incidents & Hotel Duties',
    landingFeature2Desc:
      'Structured rescue reports, water sports logs, life jackets & cultural guest activities.',
    landingFeature3Title: 'SOP Guide & LSSM/SSI Renewal',
    landingFeature3Desc:
      'Printable operations SOP builder framework plus exclusive license renewal offers.',
    landingPrivacy:
      'This app only accesses the SiagaLaut logbook spreadsheets you create or select in Google Drive.',
    signInBtn: 'Sign in with Google',
    signingInBtn: 'Connecting Google account…',
    signInError:
      'Sign-in was cancelled or blocked. Please allow pop-ups and try again.',
    reauthNeeded:
      'Your Google session expired. Please sign in again to keep saving records to Google Sheets.',

    nav: {
      checkin: 'Duty Check-In',
      ocean: 'Ocean Watch',
      incident: 'Incidents',
      hotel: 'Hotel Duties',
      handover: 'Handover',
      logs: 'Google Logs',
      sop: 'SOP & License',
    },
    navSubtitle: {
      checkin: 'Lifeguard profile & duty-start equipment readiness',
      ocean: 'Ocean swimming area watch, warning flags & buoy line',
      incident: 'Rescue logs, first aid & emergency incident reporting',
      hotel: 'Water sports & cultural recreation support duties',
      handover: 'End-of-shift handover to In-Charge / Supervisor',
      logs: 'Live records synced directly from your Google Sheet',
      sop: 'How to build SOPs, Pro app upgrade & LSSM/SSI renewal',
    },
    openSheet: 'Open Google Sheet',
    connectingSheet: 'Setting up Google logbook…',
    sheetReady: 'Google Sheet Connected',
    signOut: 'Sign Out',
    saving: 'Saving to Google Sheets…',
    savedSuccess: 'Successfully logged to Google Sheets',
    saveErrorPrefix: 'Save failed:',
    activeDutyLabel: 'On Duty',
    noActiveDuty: 'Not checked in for this shift yet',

    // Check-In View
    checkinHeroTitle: 'Duty Check-In & Readiness Checklist',
    checkinHeroDesc:
      'Enter lifeguard details and confirm pool and beach rescue gear readiness before beginning guest surveillance.',
    secPersonal: 'Incoming Lifeguard Details',
    fullName: 'Full Name',
    fullNamePh: 'e.g. Ahmad Hafiez bin Husni',
    staffId: 'Staff ID / Badge No.',
    staffIdPh: 'e.g. LG-042',
    licenseType: 'License / Certification',
    licenseNo: 'License / Certificate No.',
    licenseNoPh: 'e.g. LSSM-2025-8821',
    licenseExpiry: 'License Expiry Date',
    expiryWarning:
      'Your license is expiring soon or expired. Visit SOP & License for LSSM / SSI renewal offers.',
    shift: 'Duty Shift',
    station: 'Primary Station / Zone',
    radioChannel: 'Radio Channel',
    secGeneralGear: 'General & Pool Essentials',
    secOceanGear: 'Beach & Ocean Area Essentials',
    issueNotes: 'Missing or Damaged Gear (If Any)',
    issueNotesPh: 'List equipment needing replacement or urgent repair…',
    remarks: 'Additional Check-In Notes',
    remarksPh: 'e.g. Overcast morning sky, pre-shift briefing completed with supervisor.',
    submitCheckIn: 'Save Duty Check-In Log',
    checkedCount: 'checked',

    // Ocean Watch View
    oceanHeroTitle: 'Ocean Swimming Area Monitoring',
    oceanHeroDesc:
      'Record beach warning flag status, tide conditions, buoy line integrity, and swimmer headcounts regularly.',
    flagSelectionTitle: 'Beach Warning Flag Status',
    sectorLabel: 'Beach Zone / Sector',
    sectorPh: 'e.g. Tower A — East Sector',
    tideState: 'Tide State',
    waveHeight: 'Wave Height',
    currentCond: 'Current Condition',
    visibility: 'Water Visibility',
    buoyStatus: 'Swimming Area Buoy Line Status',
    marineHazards: 'Marine Life / Floating Hazards',
    marineHazardsPh: 'None / Jellyfish sighted near buoy 3 / Driftwood',
    swimmersIn: 'Swimmers Inside Buoy Zone',
    swimmersOut: 'Swimmers Outside Buoy Zone',
    watercraftCheck: 'Boat / Jet Ski Clearance From Zone',
    oceanNotes: 'Ocean Observation Notes',
    oceanNotesPh: 'Preventive warnings issued to guests or changing sea outlook…',
    submitOcean: 'Save Ocean Watch Log',

    // Incident Report View
    incidentHeroTitle: 'Incident & Rescue Reporting',
    incidentHeroDesc:
      'File a structured report whenever an injury, water rescue, marine sting, missing person, or safety hazard occurs.',
    eapTitle: 'Quick Emergency Action Plan (EAP) Reference',
    eapSteps: [
      'Spot the emergency & blow whistle signal to alert the team.',
      'Execute safe rescue with appropriate equipment while protecting yourself.',
      'Provide immediate care (First Aid / CPR / AED / vinegar) & call In-Charge / EMS 999.',
      'Submit this full written report promptly once the situation stabilizes.',
    ],
    reportId: 'Report Reference ID',
    incidentDateTime: 'Incident Date & Time',
    zoneLocation: 'Location / Zone',
    zoneLocationPh: 'e.g. Main Pool (1.8m Deep End) / Ocean Sector B',
    incidentCategory: 'Incident Category',
    severity: 'Severity Level',
    victimNameAge: 'Victim / Guest Name & Age',
    victimNameAgePh: 'e.g. Mr. Tan (34 yrs)',
    guestContact: 'Room No. / Phone',
    guestContactPh: 'e.g. Room 214 / 012-3456789',
    incidentSummary: 'Incident Summary',
    incidentSummaryPh: 'Briefly describe the cause, timeline, and victim condition…',
    actionTaken: 'Rescue Action & First Aid Provided',
    actionTakenPh: 'e.g. Torpedo tube rescue, wound cleaned & bandaged, vinegar applied…',
    emsCalled: 'Medical / EMS Escalation',
    witnessDetails: 'Witness Details (Name & Phone)',
    witnessDetailsPh: 'Names of staff or guests who witnessed the event…',
    followUp: 'Follow-Up Action Required',
    followUpPh: 'e.g. Notify Hotel Manager, inspect slippery tile, follow up with guest.',
    submitIncident: 'Submit Incident Report to Google Sheets',

    // Hotel Duties View
    hotelHeroTitle: 'Additional Hotel Duties (Water Sports & Culture)',
    hotelHeroDesc:
      'Log cross-department duties common in resorts such as water sports gear control, guest safety briefings, and cultural activities.',
    tabWaterSport: 'Water Sports & Marine Rec',
    tabCultural: 'Cultural & Guest Activities',
    activityType: 'Activity Type',
    startTime: 'Start Time',
    endTime: 'End Time',
    participantsCount: 'Participants / Guests',
    equipmentChecked: 'Equipment Issued / Checked',
    equipmentCheckedPh: 'e.g. 4 Kayaks, 8 Life Vests (M/L), 4 Paddles',
    briefingDone: 'Safety briefing completed with participants prior to start',
    waiverVerified: 'Guest indemnity / waiver form verified',
    equipmentCond: 'Post-Activity Equipment Condition',
    hotelRemarks: 'Operational Notes / Guest Feedback',
    hotelRemarksPh: 'Minor wear, guest requests, or event coordination notes…',
    submitHotel: 'Save Hotel Duty Log',

    // Handover View
    handoverHeroTitle: 'End-of-Shift Handover to In-Charge',
    handoverHeroDesc:
      'Confirm all rescue gear is returned, report defects clearly, and brief the incoming supervisor on sea and weather outlook.',
    outgoingLg: 'Outgoing Lifeguard',
    shiftCompleted: 'Shift Completed',
    incomingIc: 'Incoming In-Charge / Supervisor Name',
    incomingIcPh: 'e.g. Mr. Razak bin Ismail (Beach Supervisor)',
    handoverTime: 'Handover Time',
    gearReturnTitle: 'Equipment Return & Log Verification',
    equipmentIssues: 'Equipment Damage / Shortages',
    equipmentIssuesPh: 'State none or list damaged / missing items…',
    pendingTasks: 'Pending Tasks for Next Shift',
    pendingTasksPh: 'e.g. Recheck buoy #4 anchor at low tide tomorrow morning…',
    seaOutlook: 'Sea & Weather Outlook for Next Shift',
    seaOutlookPh: 'e.g. Westerly wind building, expect yellow flag conditions.',
    handoverNotes: 'Additional Handover Notes',
    handoverNotesPh: 'VIP guest notes, minor cautions, or management directives…',
    submitHandover: 'Complete & Log Shift Handover',

    // Google Logs View
    logsTitle: 'Live Google Sheets Records',
    logsDesc:
      'Every submission is recorded straight into your linked Google Sheet for easy access, auditing, and reporting.',
    refreshBtn: 'Refresh',
    exportCsvBtn: 'Export CSV',
    linkSheetBtn: 'Link Existing Sheet',
    newWorkbookBtn: 'New Workbook',
    searchPh: 'Search records in this tab…',
    loadingLogs: 'Loading records from Google Sheets…',
    emptyLogsTitle: 'No records in this tab yet',
    emptyLogsDesc:
      'Submit the matching form and your first live entry will appear here and in your Google Sheet.',
    deleteBtn: 'Delete',
    confirmDeleteTitle: 'Delete Record from Google Sheets?',
    confirmDeleteDesc:
      'This will permanently remove the selected row from your Google Sheet. Please review before confirming.',
    confirmNewBookTitle: 'Create New Google Sheets Workbook?',
    confirmNewBookDesc:
      'This creates a brand-new blank spreadsheet with all 6 SiagaLaut tabs in your Google Drive. Your previous file will remain untouched.',
    cancel: 'Cancel',
    confirm: 'Confirm',
    linkSheetTitle: 'Link Existing Google Sheet',
    linkSheetDesc:
      'Paste your Google Sheet URL or Spreadsheet ID. Missing SiagaLaut tabs will be created automatically.',
    linkSheetPh: 'https://docs.google.com/spreadsheets/d/...',
    linkSheetSubmit: 'Connect Sheet',
    rowsCount: 'rows',

    // SOP & License View
    sopHeroTitle: 'SOP Building Guide, Pro App & License Renewal',
    sopHeroDesc:
      'Practical framework for building hotel & ocean lifeguard Standard Operating Procedures, custom Pro upgrade details, and exclusive LSSM or SSI license renewal offers.',
    sopGuideTitle: 'How to Build Effective Lifeguard Operations SOPs',
    sopGuideIntro:
      'Structure your hotel or resort SOP around these 6 pillars so teams stay audit-ready and clear during emergencies.',
    sopPillars: [
      {
        num: '01',
        title: 'Scope, Roles & Chain of Command',
        desc: 'Define pool, beach, and ocean swimming area boundaries, required certifications (LSSM / SSI), and who leads during emergencies.',
      },
      {
        num: '02',
        title: 'Pre-Opening Safety Inspection',
        desc: 'Document daily checks for water clarity, rescue gear, First Aid, AED, warning flags, buoy lines, and tide charts.',
      },
      {
        num: '03',
        title: 'Surveillance & Rotation Standards',
        desc: 'Apply the 10/20 scanning rule, tower rotation every 30–45 minutes to prevent fatigue, and minimum lifeguard-to-swimmer ratios.',
      },
      {
        num: '04',
        title: 'Ocean Swimming Area & Flag Matrix',
        desc: 'Set clear actions for Green, Yellow, Red, Double Red, and Purple flags plus boat/jet ski exclusion distance from buoy lines.',
      },
      {
        num: '05',
        title: 'Emergency Action Plan (EAP) & Reporting',
        desc: 'Establish whistle codes, assigned team roles (Rescuer, Zone Guard, First Aid, EMS 999 Caller), and mandatory post-incident logs.',
      },
      {
        num: '06',
        title: 'Water Sports, Cultural Duties & Handover',
        desc: 'Include life vest mandates, safety briefings, indemnity waivers, and documented shift handover sign-offs with In-Charge.',
      },
    ],
    sopBuilderTitle: 'Interactive SOP Draft Builder',
    sopHotelName: 'Hotel / Resort / Beach Name',
    sopHotelPh: 'e.g. Bayu Laut Resort Langkawi',
    sopScope: 'Operational Scope',
    sopStandard: 'Certification Reference',
    copySopBtn: 'Copy SOP Text',
    copiedSopBtn: 'Copied!',
    printSopBtn: 'Print / Save PDF',

    upgradeTitle: 'Need a More Detailed Lifeguard App for Your Hotel?',
    upgradeDesc:
      'If your team needs a customized resort-grade system tailored to your exact operations, subscribe to unlock expanded features.',
    upgradeCompareStandard: 'Standard (Current SiagaLaut)',
    upgradeComparePro: 'Detailed Resort / Team Plan',
    upgradeRows: [
      {
        feature: 'Check-In, Ocean, Incident, Hotel & Handover Logs',
        std: 'Included (Google Sheets)',
        pro: 'Included + Supervisor Overview',
      },
      {
        feature: 'Operations SOP Documentation',
        std: 'Starter BM/EN Draft Builder',
        pro: 'Full Custom Resort SOP Review & Setup',
      },
      {
        feature: 'Team License Expiry Tracking',
        std: 'Individual Entry Warning',
        pro: 'Bulk Roster Alerts for All Lifeguards',
      },
      {
        feature: 'LSSM / SSI License Renewal Offer',
        std: 'Standard Rate',
        pro: 'Special Subscriber Renewal Offer',
      },
    ],

    licenseTitle: 'Exclusive LSSM & SSI Lifeguard License Renewal Offer',
    licenseSubtitle:
      'Teams and individuals who subscribe to the detailed app receive a special offer to renew either their LSSM or SSI Lifeguard certification with us.',
    lssmTitle: 'LSSM (Life Saving Society Malaysia)',
    lssmPoints: [
      'Eligibility & current certificate expiry check',
      'Refresher coaching for swim fitness, rescues & CPR/First Aid',
      'Coordinated reassessment & renewal with certified instructors',
    ],
    ssiTitle: 'SSI (Scuba Schools International) Lifeguard',
    ssiPoints: [
      'Renewal pathway for pool, beach, or open-water lifeguard tiers',
      'Hands-on refresher for rescue boards, torpedo tubes & oxygen use',
      'Digital registration support and international certification tracking',
    ],
    inquiryTitle: 'Register Interest: License Renewal / Pro App Upgrade',
    inquiryDesc:
      'Your request is recorded directly into the License_Renewals tab in your Google Sheet for easy follow-up.',
    inqName: 'Full Name',
    inqPhone: 'Phone / WhatsApp',
    inqEmail: 'Email',
    inqCompany: 'Hotel / Company Name',
    inqLicense: 'Target License',
    inqExpiry: 'Current License Expiry',
    inqPackage: 'Interest / Package',
    inqNotes: 'Notes / Staff Count',
    inqNotesPh: 'e.g. 6 lifeguards renewing LSSM next month & interested in custom SOP setup.',
    submitInquiry: 'Submit & Log Request',
  },
} as const;
