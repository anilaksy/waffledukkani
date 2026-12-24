/* =========================================================
   WAFFLE DÜKKANI - OYUN MANTIĞI VE GÖRSEL ÇİZİM MOTORU
   Web Tasarımı Dersi Projesi — Saf HTML / CSS / JavaScript
   ========================================================= */

"use strict";

/* ---------------------------------------------------------
   1. SABİT VERİLER (MALZEMELER, MÜŞTERİ PROFİLLERİ, SÖZLER)
   --------------------------------------------------------- */
const MALZEMELER = {
    boyutlar: [
        { id: "orta", ad: "Orta Boy Waffle", fiyat: 75 },
        { id: "buyuk", ad: "Büyük Boy Waffle", fiyat: 100 }
    ],
    soslar: [
        { id: "sutlu", ad: "Sütlü Çikolata Sosu", renk: "#7c4321", parlak: "#a86237", fiyat: 15 },
        { id: "beyaz", ad: "Beyaz Çikolata Sosu", renk: "#f5e6c4", parlak: "#fff9eb", fiyat: 15 },
        { id: "bitter", ad: "Bitter Çikolata Sosu", renk: "#3b2013", parlak: "#633824", fiyat: 15 },
        { id: "frambuaz", ad: "Frambuaz Sosu", renk: "#d6336c", parlak: "#ff7aa8", fiyat: 20 },
        { id: "antep", ad: "Antep Fıstığı Sosu", renk: "#70ad3e", parlak: "#a3dc6d", fiyat: 25 },
        { id: "karamel", ad: "Karamel Sosu", renk: "#d9822b", parlak: "#f7b363", fiyat: 15 }
    ],
    meyveler: [
        { id: "muz", ad: "Muz", fiyat: 10 },
        { id: "cilek", ad: "Çilek", fiyat: 15 },
        { id: "kivi", ad: "Kivi", fiyat: 15 },
        { id: "yabanmersini", ad: "Yaban Mersini", fiyat: 20 },
        { id: "portakal", ad: "Portakal", fiyat: 10 },
        { id: "mango", ad: "Mango", fiyat: 20 }
    ],
    serpmeler: [
        { id: "damla", ad: "Damla Çikolata", parca: "💧", renk: "#4a2511", fiyat: 10 },
        { id: "cakil", ad: "Çakıl Taşı Çikolata", parca: "🪨", renk: "#7d6b5d", fiyat: 15 },
        { id: "hindistan", ad: "Hindistan Cevizi", parca: "❄", renk: "#ffffff", fiyat: 10 },
        { id: "ceviz", ad: "Kırılmış Ceviz Parçacıkları", parca: "✦", renk: "#9e6935", fiyat: 15 }
    ]
};

const MUSTERI_PROFILLERI = [
    { isim: "Elif", sac: "#4a2c2a", sacTipi: "uzun", ten: "#ffd7ba", kiyafet: "#ff85a1" },
    { isim: "Mert", sac: "#2b2d42", sacTipi: "kisa", ten: "#f4c29f", kiyafet: "#4ea8de" },
    { isim: "Zeynep", sac: "#8d4925", sacTipi: "topuz", ten: "#ffe0cc", kiyafet: "#52b788" },
    { isim: "Can", sac: "#1f1d2b", sacTipi: "kivircik", ten: "#e8b490", kiyafet: "#f4a261" },
    { isim: "Selin", sac: "#c97a38", sacTipi: "uzun", ten: "#ffe5d9", kiyafet: "#b388eb" },
    { isim: "Emre", sac: "#3d2c2e", sacTipi: "kisa", ten: "#f1c29d", kiyafet: "#e63946" }
];

const PATRON_SOZLERI = [
    "Çabuk ol! Müşterileri bekletme!",
    "Burası boş durma yeri değil, çalış!",
    "Tezgaha bak! Her yer tertemiz olacak!",
    "Gözüm üzerinde, biraz hızlan!"
];

/* ---------------------------------------------------------
   2. MERKEZİ OYUN DURUMU (STATE)
   --------------------------------------------------------- */
const oyunDurumu = {
    calisiyor: false,
    duraklatildi: false,
    sesAcik: true,

    gun: 1,
    gunSuresi: 80,
    para: 0,
    puan: 0,
    can: 3,
    enerji: 100,
    temizlik: 100,
    bulasikSayisi: 0,

    toplamServis: 0,
    dogruSiparis: 0,
    yakalanmaSayisi: 0,

    aktifStant: 0, // 0: Waffle, 1: Sos, 2: Meyve, 3: Serpme
    sonIslemZamani: 0,
    hazirlananWaffle: {
        boyut: null,
        soslar: [], // Birden fazla sos üst üste/yan yana uygulanabilir
        meyveler: [],
        serpme: null
    },

    kuyruk: [],
    aktifMusteri: null,
    musteriGeliyorMu: false,
    musteriBeklemeSayaci: 0,
    sonPeceteZamani: 0,
    gunlukKalanMusteri: 0,
    sonrakiMusteriGelisSuresi: 1.5,

    // Oturma alanı: 5 geniş masa
    masalar: Array.from({ length: 5 }, (_, i) => ({
        id: i,
        durum: "bos", // "bos" | "yuruyor" | "yiyor" | "kirli"
        profil: null,
        siparis: null,
        kalanYemeSuresi: 0
    })),

    kasaKuyrugu: [],
    girilenParaUstu: 0,
    posIsleniyor: false,

    patron: {
        durum: "yok", // "yok" | "uyari" | "denetim"
        sayac: 0,
        sonrakiGelis: 22
    },

    gizliWaffle: {
        durum: "bosta", // "bosta" | "aktif"
        ilerleme: 0
    }
};

let anaDonguId = null;
let sonKareZamani = 0;

/* ---------------------------------------------------------
   3. DOM REFERANSLARI
   --------------------------------------------------------- */
const dom = {
    hudGun: document.getElementById("hud-gun"),
    hudSure: document.getElementById("hud-sure"),
    hudPara: document.getElementById("hud-para"),
    hudPuan: document.getElementById("hud-puan"),
    hudEnerjiYazi: document.getElementById("hud-enerji-yazi"),
    hudEnerjiCubuk: document.getElementById("hud-enerji-cubuk"),
    hudTemizlikYazi: document.getElementById("hud-temizlik-yazi"),
    hudTemizlikCubuk: document.getElementById("hud-temizlik-cubuk"),
    hudKalpler: document.getElementById("hud-kalpler"),

    btnSes: document.getElementById("btn-ses"),
    btnDuraklat: document.getElementById("btn-duraklat"),

    kapiZili: document.getElementById("kapi-zili"),
    dukkanKapisi: document.getElementById("dukkan-kapisi"),
    patronSiluet: document.getElementById("patron-siluet"),
    patronUyariBandi: document.getElementById("patron-uyari-bandi"),
    patronUyariSayac: document.getElementById("patron-uyari-sayac"),
    patronKatmani: document.getElementById("patron-katmani"),
    patronBalon: document.getElementById("patron-balon"),

    btnPecetelik: document.getElementById("btn-pecetelik"),
    btnServisZili: document.getElementById("btn-servis-zili"),
    calisanEller: document.getElementById("calisan-eller"),

    masalarDizisi: document.getElementById("masalar-dizisi"),
    yuruyenKatman: document.getElementById("yuruyen-katman"),

    kuyrukBilgisi: document.getElementById("kuyruk-bilgisi"),
    musteriYokMesaji: document.getElementById("musteri-yok-mesaji"),
    aktifMusteri: document.getElementById("aktif-musteri"),
    musteriSvg: document.getElementById("musteri-svg"),
    musteriIsim: document.getElementById("musteri-isim"),
    sabirDolgu: document.getElementById("sabir-dolgu"),
    siparisGorselIzgara: document.getElementById("siparis-gorsel-izgara"),

    tezgahKapsayici: document.getElementById("tezgah-kapsayici"),
    tezgahAltiBolme: document.getElementById("tezgah-alti-bolme"),
    waffleTabakAlani: document.getElementById("waffle-tabak-alani"),
    waffleGorsel: document.getElementById("waffle-gorsel"),
    tabakBosUyari: document.getElementById("tabak-bos-uyari"),
    waffleSosKatmani: document.getElementById("waffle-sos-katmani"),
    waffleMeyveKatmani: document.getElementById("waffle-meyve-katmani"),
    waffleSerpmeKatmani: document.getElementById("waffle-serpme-katmani"),

    sosDokulmeSahnesi: document.getElementById("sos-dokulme-sahnesi"),
    dokulenSiseGovde: document.getElementById("dokulen-sise-govde"),
    sosAkisYolu: document.getElementById("sos-akis-yolu"),
    sosDamla: document.getElementById("sos-damla"),

    btnSifirla: document.getElementById("btn-sifirla"),
    btnServis: document.getElementById("btn-servis"),
    btnGizliWaffle: document.getElementById("btn-gizli-waffle"),
    btnGizliSakla: document.getElementById("btn-gizli-sakla"),
    gizliDurumEtiket: document.getElementById("gizli-durum-etiket"),
    gizliIlerlemeDolgu: document.getElementById("gizli-ilerleme-dolgu"),

    stantSerit: document.getElementById("stant-serit"),
    btnStantGeri: document.getElementById("btn-stant-geri"),
    btnStantIleri: document.getElementById("btn-stant-ileri"),
    sekmeler: document.querySelectorAll(".sekme"),
    stantBoyut: document.getElementById("stant-boyut"),
    stantSos: document.getElementById("stant-sos"),
    stantMeyve: document.getElementById("stant-meyve"),
    stantSerpme: document.getElementById("stant-serpme"),

    kasaBekleyenKart: document.getElementById("kasa-bekleyen-kart"),
    kasaMusteriAvatar: document.getElementById("kasa-musteri-avatar"),
    kasaBekleyenBaslik: document.getElementById("kasa-bekleyen-baslik"),
    kasaBekleyenAlt: document.getElementById("kasa-bekleyen-alt"),
    kasaUyariNokta: document.getElementById("kasa-uyari-nokta"),
    kasaIcerikBos: document.getElementById("kasa-icerik-bos"),
    kasaNakit: document.getElementById("kasa-nakit"),
    kasaKart: document.getElementById("kasa-kart"),
    verilenParaRozet: document.getElementById("verilen-para-rozet"),
    nakitTutar: document.getElementById("nakit-tutar"),
    nakitVerilen: document.getElementById("nakit-verilen"),
    nakitParaUstu: document.getElementById("nakit-para-ustu"),
    btnParaSifirla: document.getElementById("btn-para-sifirla"),
    btnNakitOnayla: document.getElementById("btn-nakit-onayla"),
    kartTutar: document.getElementById("kart-tutar"),
    posPin: document.getElementById("pos-pin"),
    btnKartOnayla: document.getElementById("btn-kart-onayla"),

    bulasikSayac: document.getElementById("bulasik-sayac"),
    lavaboMetin: document.getElementById("lavabo-metin"),
    bildirimKatmani: document.getElementById("bildirim-katmani"),

    modalBaslangic: document.getElementById("modal-baslangic"),
    modalDuraklat: document.getElementById("modal-duraklat"),
    modalGunSonu: document.getElementById("modal-gun-sonu"),
    modalOyunSonu: document.getElementById("modal-oyun-sonu"),
    gunSonuBaslik: document.getElementById("gun-sonu-baslik"),
    gunSonuMesaj: document.getElementById("gun-sonu-mesaj"),
    gunSonuIstatistik: document.getElementById("gun-sonu-istatistik"),
    oyunSonuBaslik: document.getElementById("oyun-sonu-baslik"),
    oyunSonuAciklama: document.getElementById("oyun-sonu-aciklama"),
    oyunSonuIstatistik: document.getElementById("oyun-sonu-istatistik"),

    btnBasla: document.getElementById("btn-basla"),
    btnDevam: document.getElementById("btn-devam"),
    btnYenidenDuraklat: document.getElementById("btn-yeniden-duraklat"),
    btnSonrakiGun: document.getElementById("btn-sonraki-gun"),
    btnTekrarOyna: document.getElementById("btn-tekrar-oyna")
};

/* ---------------------------------------------------------
   4. WEB AUDIO API İLE SES EFEKTLERİ
   --------------------------------------------------------- */
let audioCtx = null;

function sesCal(tur) {
    if (!oyunDurumu.sesAcik) return;
    try {
        if (!audioCtx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            audioCtx = new AudioCtx();
        }
        if (audioCtx.state === "suspended") audioCtx.resume();

        const simdi = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (tur === "tik") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(540, simdi);
            gain.gain.setValueAtTime(0.08, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.08);
            osc.start(simdi);
            osc.stop(simdi + 0.08);
        } else if (tur === "sos") {
            // Sos dökülme sesi: yumuşak alçalan-yükselen akış tonu
            osc.type = "triangle";
            osc.frequency.setValueAtTime(260, simdi);
            osc.frequency.linearRampToValueAtTime(380, simdi + 0.25);
            osc.frequency.linearRampToValueAtTime(220, simdi + 0.55);
            gain.gain.setValueAtTime(0.09, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.58);
            osc.start(simdi);
            osc.stop(simdi + 0.58);
        } else if (tur === "basari") {
            osc.type = "triangle";
            osc.frequency.setValueAtTime(523.25, simdi);
            osc.frequency.setValueAtTime(659.25, simdi + 0.08);
            osc.frequency.setValueAtTime(783.99, simdi + 0.16);
            gain.gain.setValueAtTime(0.11, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.3);
            osc.start(simdi);
            osc.stop(simdi + 0.3);
        } else if (tur === "kapiZili") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(920, simdi);
            osc.frequency.setValueAtTime(690, simdi + 0.14);
            gain.gain.setValueAtTime(0.15, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.4);
            osc.start(simdi);
            osc.stop(simdi + 0.4);
        } else if (tur === "hata") {
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(200, simdi);
            osc.frequency.linearRampToValueAtTime(135, simdi + 0.24);
            gain.gain.setValueAtTime(0.1, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.28);
            osc.start(simdi);
            osc.stop(simdi + 0.28);
        } else if (tur === "bip") {
            osc.type = "square";
            osc.frequency.setValueAtTime(1180, simdi);
            gain.gain.setValueAtTime(0.07, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.12);
            osc.start(simdi);
            osc.stop(simdi + 0.12);
        } else if (tur === "kasa") {
            osc.type = "sine";
            osc.frequency.setValueAtTime(987.77, simdi);
            osc.frequency.setValueAtTime(1318.51, simdi + 0.09);
            gain.gain.setValueAtTime(0.11, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.26);
            osc.start(simdi);
            osc.stop(simdi + 0.26);
        } else if (tur === "musteriZili") {
            // Tezgah pirinç servis zili: parlak "çınnn!" tınısı (harmonik tonlar)
            const osc2 = audioCtx.createOscillator();
            const gain2 = audioCtx.createGain();
            osc.type = "sine";
            osc2.type = "sine";
            osc.frequency.setValueAtTime(1568, simdi);
            osc2.frequency.setValueAtTime(2349, simdi);
            gain.gain.setValueAtTime(0.14, simdi);
            gain2.gain.setValueAtTime(0.08, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.65);
            gain2.gain.exponentialRampToValueAtTime(0.001, simdi + 0.52);
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc.start(simdi);
            osc2.start(simdi);
            osc.stop(simdi + 0.65);
            osc2.stop(simdi + 0.52);
        } else if (tur === "pecete") {
            // Peçete çekme / silme sesi
            osc.type = "triangle";
            osc.frequency.setValueAtTime(340, simdi);
            osc.frequency.exponentialRampToValueAtTime(620, simdi + 0.14);
            gain.gain.setValueAtTime(0.07, simdi);
            gain.gain.exponentialRampToValueAtTime(0.001, simdi + 0.16);
            osc.start(simdi);
            osc.stop(simdi + 0.16);
        }
    } catch (e) {
        // Ses engellendiyse sessiz devam et
    }
}

/* ---------------------------------------------------------
   5. DETAYLI INLINE SVG ÇİZİM FONKSİYONLARI
   --------------------------------------------------------- */
function rastgeleSec(dizi) {
    return dizi[Math.floor(Math.random() * dizi.length)];
}

function bildirimGoster(metin, tip = "normal") {
    const oge = document.createElement("div");
    oge.className = `ucan-bildirim ${tip}`;
    oge.textContent = metin;
    dom.bildirimKatmani.appendChild(oge);
    setTimeout(() => oge.remove(), 1450);
}

/**
 * Boyut seçimi için tahta sunum tahtası üzerinde gerçekçi büyük/orta waffle SVG çizer.
 */
function boyutSvgOlustur(boyutId, kucuk = false) {
    const buyukMu = boyutId === "buyuk";
    const olcu = kucuk ? (buyukMu ? 42 : 30) : (buyukMu ? 96 : 64);
    return `
        <svg viewBox="0 0 100 100" width="${olcu}" height="${olcu}" aria-hidden="true">
            <circle cx="52" cy="54" r="43" fill="#6b340a" opacity="0.24" />
            <circle cx="50" cy="50" r="43" fill="#e59e3c" stroke="#8f4c12" stroke-width="4.5" />
            <circle cx="50" cy="50" r="38" fill="#cc7c21" opacity="0.55" />
            <g fill="#9e5314" stroke="#f7cb77" stroke-width="1.2">
                <rect x="23" y="23" width="13" height="13" rx="3" />
                <rect x="43" y="18" width="14" height="14" rx="3" />
                <rect x="64" y="23" width="13" height="13" rx="3" />
                <rect x="18" y="43" width="14" height="14" rx="3" />
                <rect x="43" y="43" width="14" height="14" rx="3" />
                <rect x="68" y="43" width="14" height="14" rx="3" />
                <rect x="23" y="64" width="13" height="13" rx="3" />
                <rect x="43" y="68" width="14" height="14" rx="3" />
                <rect x="64" y="64" width="13" height="13" rx="3" />
            </g>
            <path d="M24 30 A34 34 0 0 1 70 22" stroke="#fff2ca" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.5" />
        </svg>
    `;
}

/**
 * Şeffaf/parlak sos sıkma şişesi SVG çizer.
 */
function siseSvgOlustur(sosObj, w = 52, h = 88) {
    return `
        <svg viewBox="0 0 64 110" width="${w}" height="${h}" aria-hidden="true">
            <path d="M26 5 L38 5 L35 21 L29 21 Z" fill="#fffaf0" stroke="#5c3721" stroke-width="2.2" />
            <rect x="17" y="21" width="30" height="12" rx="4" fill="#ffe4c4" stroke="#5c3721" stroke-width="2.2" />
            <rect x="13" y="32" width="38" height="70" rx="13" fill="${sosObj.renk}" stroke="#5c3721" stroke-width="2.5" />
            <!-- Şişe içi parlaklık ve dalga etiketi -->
            <path d="M13 58 Q32 50 51 58 L51 74 Q32 66 13 74 Z" fill="${sosObj.parlak}" opacity="0.45" />
            <path d="M21 40 L21 90" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.52" />
            <circle cx="21" cy="95" r="2.2" fill="#ffffff" opacity="0.6" />
        </svg>
    `;
}

/**
 * Her meyve için detaylı SVG görseli (kasa içinde veya waffle üstünde dilim olarak).
 */
function meyveSvgOlustur(meyveId, olcu = 46, kasaIcinde = false) {
    let meyveIcerik = "";
    if (meyveId === "cilek") {
        meyveIcerik = `
            <path d="M32 16 C48 16, 52 34, 32 54 C12 34, 16 16, 32 16 Z" fill="#e63946" stroke="#8d1b24" stroke-width="2"/>
            <path d="M22 17 Q32 10 42 17 Q36 22 32 18 Q28 22 22 17 Z" fill="#40916c"/>
            <circle cx="26" cy="30" r="1.6" fill="#ffd166"/><circle cx="38" cy="30" r="1.6" fill="#ffd166"/>
            <circle cx="32" cy="38" r="1.6" fill="#ffd166"/><circle cx="28" cy="44" r="1.5" fill="#ffd166"/>
            <circle cx="36" cy="44" r="1.5" fill="#ffd166"/>
        `;
    } else if (meyveId === "muz") {
        meyveIcerik = `
            <circle cx="26" cy="36" r="13" fill="#ffe169" stroke="#d4a017" stroke-width="2.5"/>
            <circle cx="26" cy="36" r="9" fill="#fff3b0"/>
            <circle cx="40" cy="28" r="13" fill="#ffe169" stroke="#d4a017" stroke-width="2.5"/>
            <circle cx="40" cy="28" r="9" fill="#fff3b0"/>
            <circle cx="40" cy="28" r="1.8" fill="#c99322" opacity="0.6"/>
        `;
    } else if (meyveId === "kivi") {
        meyveIcerik = `
            <circle cx="32" cy="32" r="20" fill="#74c654" stroke="#6a4c2a" stroke-width="3.5"/>
            <ellipse cx="32" cy="32" rx="8" ry="6" fill="#d8f3c6"/>
            <circle cx="22" cy="26" r="1.5" fill="#212529"/><circle cx="42" cy="26" r="1.5" fill="#212529"/>
            <circle cx="21" cy="36" r="1.5" fill="#212529"/><circle cx="43" cy="36" r="1.5" fill="#212529"/>
            <circle cx="32" cy="21" r="1.5" fill="#212529"/><circle cx="32" cy="43" r="1.5" fill="#212529"/>
        `;
    } else if (meyveId === "yabanmersini") {
        meyveIcerik = `
            <circle cx="23" cy="36" r="10" fill="#3f51b5" stroke="#222e73" stroke-width="2"/>
            <circle cx="41" cy="36" r="10" fill="#3949ab" stroke="#222e73" stroke-width="2"/>
            <circle cx="32" cy="23" r="10.5" fill="#5c6bc0" stroke="#222e73" stroke-width="2"/>
            <circle cx="29" cy="20" r="2.8" fill="#9fa8da" opacity="0.7"/>
        `;
    } else if (meyveId === "portakal") {
        meyveIcerik = `
            <circle cx="32" cy="32" r="20" fill="#ff8c00" stroke="#c85a00" stroke-width="3"/>
            <circle cx="32" cy="32" r="16" fill="#ffa938"/>
            <g stroke="#fff3d6" stroke-width="2">
                <line x1="32" y1="16" x2="32" y2="48"/>
                <line x1="16" y1="32" x2="48" y2="32"/>
                <line x1="21" y1="21" x2="43" y2="43"/>
                <line x1="43" y1="21" x2="21" y2="43"/>
            </g>
        `;
    } else if (meyveId === "mango") {
        meyveIcerik = `
            <path d="M18 36 C16 18, 36 12, 46 24 C54 36, 40 52, 24 48 C18 46, 18 41, 18 36 Z" fill="#ffb703" stroke="#cc7a00" stroke-width="2.2"/>
            <path d="M24 22 Q34 18 42 26" stroke="#ff5400" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.45"/>
            <ellipse cx="28" cy="28" rx="4" ry="2" fill="#ffffff" opacity="0.5"/>
        `;
    }

    const kasaHtml = kasaIcinde
        ? `<rect x="6" y="42" width="52" height="18" rx="6" fill="#c98542" stroke="#7a4518" stroke-width="2"/><line x1="6" y1="50" x2="58" y2="50" stroke="#9e6228" stroke-width="1.5"/>`
        : "";

    return `<svg viewBox="0 0 64 64" width="${olcu}" height="${olcu}" aria-hidden="true">${kasaHtml}${meyveIcerik}</svg>`;
}

/**
 * Serpmeler için cam kavanoz/kase içinde tane görseli SVG çizer.
 */
function serpmeKavanozSvgOlustur(serpmeId, olcu = 58) {
    const sp = MALZEMELER.serpmeler.find((x) => x.id === serpmeId);
    let taneler = "";
    if (serpmeId === "damla") {
        taneler = `
            <path d="M22 44 Q25 34 28 44 Z" fill="#4a2511"/><path d="M31 46 Q34 36 37 46 Z" fill="#3a1c0c"/>
            <path d="M39 43 Q42 33 45 43 Z" fill="#4a2511"/><path d="M26 36 Q29 27 32 36 Z" fill="#5c3018"/>
            <path d="M35 37 Q38 28 41 37 Z" fill="#4a2511"/>
        `;
    } else if (serpmeId === "cakil") {
        taneler = `
            <ellipse cx="24" cy="43" rx="5" ry="3.5" fill="#8d99ae"/><ellipse cx="34" cy="44" rx="5" ry="3.5" fill="#6c584c"/>
            <ellipse cx="42" cy="42" rx="4.5" ry="3" fill="#adb5bd"/><ellipse cx="29" cy="36" rx="4.5" ry="3" fill="#a98467"/>
            <ellipse cx="38" cy="35" rx="4" ry="3" fill="#8d99ae"/>
        `;
    } else if (serpmeId === "hindistan") {
        taneler = `
            <rect x="20" y="38" width="8" height="3" rx="1.5" fill="#ffffff" transform="rotate(-15 24 39)"/>
            <rect x="30" y="42" width="9" height="3" rx="1.5" fill="#f8f9fa" transform="rotate(12 34 43)"/>
            <rect x="38" y="37" width="8" height="3" rx="1.5" fill="#ffffff" transform="rotate(-8 42 38)"/>
            <rect x="26" y="32" width="8" height="3" rx="1.5" fill="#ffffff" transform="rotate(20 30 33)"/>
        `;
    } else {
        taneler = `
            <circle cx="24" cy="42" r="4" fill="#9e6935"/><circle cx="33" cy="44" r="4.5" fill="#b87c42"/>
            <circle cx="42" cy="41" r="4" fill="#8a5627"/><circle cx="29" cy="35" r="3.8" fill="#b87c42"/>
            <circle cx="38" cy="34" r="3.5" fill="#9e6935"/>
        `;
    }

    return `
        <svg viewBox="0 0 64 64" width="${olcu}" height="${olcu}" aria-label="${sp.ad}">
            <rect x="14" y="20" width="36" height="36" rx="10" fill="rgba(220, 242, 255, 0.72)" stroke="#7aa3bd" stroke-width="2.4"/>
            <rect x="18" y="13" width="28" height="8" rx="3" fill="#e09f5a" stroke="#7d4a1d" stroke-width="2"/>
            ${taneler}
            <line x1="20" y1="26" x2="20" y2="50" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
        </svg>
    `;
}

/**
 * İfadeli Müşteri SVG karakteri (mutlu, normal, sabırsız, kızgın, yürüyen bacaklar).
 */
function musteriSvgOlustur(profil, ifade = "normal", olcu = 98, yuruyorMu = false) {
    let kasHtml = "";
    let agizHtml = `<path d="M41 64 Q50 67 59 64" stroke="#5a2d1c" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;

    if (ifade === "mutlu") {
        agizHtml = `<path d="M39 61 Q50 73 61 61" stroke="#5a2d1c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else if (ifade === "sabirsiz") {
        kasHtml = `<line x1="35" y1="40" x2="44" y2="42" stroke="#2c1e16" stroke-width="2.5" stroke-linecap="round"/>
                   <line x1="65" y1="40" x2="56" y2="42" stroke="#2c1e16" stroke-width="2.5" stroke-linecap="round"/>`;
        agizHtml = `<line x1="42" y1="65" x2="58" y2="65" stroke="#5a2d1c" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (ifade === "kizgin") {
        kasHtml = `<line x1="34" y1="39" x2="45" y2="44" stroke="#2c1e16" stroke-width="3.2" stroke-linecap="round"/>
                   <line x1="66" y1="39" x2="55" y2="44" stroke="#2c1e16" stroke-width="3.2" stroke-linecap="round"/>`;
        agizHtml = `<path d="M41 68 Q50 61 59 68" stroke="#9e1b24" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }

    let sacHtml = `<path d="M24 44 C24 16, 76 16, 76 44 C66 32, 34 32, 24 44 Z" fill="${profil.sac}"/>`;
    if (profil.sacTipi === "uzun") {
        sacHtml = `<path d="M20 44 C20 14, 80 14, 80 44 L82 76 L68 74 L68 42 C56 32, 44 32, 32 42 L32 74 L18 76 Z" fill="${profil.sac}"/>`;
    } else if (profil.sacTipi === "topuz") {
        sacHtml = `<circle cx="50" cy="18" r="11" fill="${profil.sac}"/><path d="M24 44 C24 18, 76 18, 76 44 C64 33, 36 33, 24 44 Z" fill="${profil.sac}"/>`;
    }

    const bacakHtml = yuruyorMu
        ? `<g class="bacak-sol">
               <rect x="37" y="94" width="9" height="19" rx="4" fill="#3a405a" />
               <ellipse cx="42" cy="114" rx="7" ry="4" fill="#22223b" />
           </g>
           <g class="bacak-sag">
               <rect x="54" y="94" width="9" height="19" rx="4" fill="#3a405a" />
               <ellipse cx="59" cy="114" rx="7" ry="4" fill="#22223b" />
           </g>`
        : "";

    const viewBox = yuruyorMu ? "0 0 100 122" : "0 0 100 105";
    const yukseklik = yuruyorMu ? Math.round(olcu * 1.18) : olcu;

    return `
        <svg viewBox="${viewBox}" width="${olcu}" height="${yukseklik}" aria-hidden="true">
            ${bacakHtml}
            <path d="M18 100 C18 72, 82 72, 82 100 Z" fill="${profil.kiyafet}" stroke="#4a2e1f" stroke-width="2.5"/>
            <circle cx="50" cy="46" r="25" fill="${profil.ten}" stroke="#4a2e1f" stroke-width="2.5"/>
            ${sacHtml}
            ${kasHtml}
            <circle cx="40" cy="48" r="3.2" fill="#2c1e16"/>
            <circle cx="60" cy="48" r="3.2" fill="#2c1e16"/>
            <circle cx="34" cy="55" r="3.5" fill="#ff9ebb" opacity="0.5"/>
            <circle cx="66" cy="55" r="3.5" fill="#ff9ebb" opacity="0.5"/>
            ${agizHtml}
        </svg>
    `;
}

/**
 * Masadaki müşterinin önündeki küçük waffle veya yemek bitince kalan boş kirli tabak SVG'si.
 */
function miniWaffleSvgOlustur(siparis) {
    const sos = MALZEMELER.soslar.find((s) => s.id === siparis.soslar[0]) || MALZEMELER.soslar[0];
    return `
        <svg viewBox="0 0 46 28" width="42" height="26" aria-hidden="true">
            <ellipse cx="23" cy="18" rx="20" ry="8" fill="#ffffff" stroke="#cfbda9" stroke-width="1.8"/>
            <ellipse cx="23" cy="14" rx="13" ry="6" fill="#e39d42" stroke="#965614" stroke-width="1.5"/>
            <path d="M13 13 Q23 8 33 14" stroke="${sos.renk}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
            <circle cx="20" cy="12" r="2" fill="#e63946"/>
            <circle cx="27" cy="13" r="2" fill="#ffd166"/>
        </svg>
    `;
}

function kirliTabakSvgOlustur() {
    return `
        <svg viewBox="0 0 46 28" width="44" height="26" aria-label="Kirli Tabak (Topla)">
            <ellipse cx="23" cy="16" rx="20" ry="8.5" fill="#f7f1ea" stroke="#d9534f" stroke-width="2"/>
            <path d="M13 15 Q20 19 29 14" stroke="#7c4321" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="0.7"/>
            <circle cx="26" cy="18" r="1.4" fill="#c98532"/>
            <circle cx="17" cy="14" r="1.2" fill="#c98532"/>
        </svg>
    `;
}

/* ---------------------------------------------------------
   6. STANTLARI OLUŞTURMA, KAYDIRMA VE SÜRÜKLE-BIRAK
   --------------------------------------------------------- */
function stantlariOlustur() {
    // 1. Boyut (Yan yana iki waffle görseli - büyük olan belirgin şekilde büyük)
    dom.stantBoyut.innerHTML = "";
    MALZEMELER.boyutlar.forEach((b) => {
        const kart = malzemeKartiOlustur("boyut", b.id, b.ad, boyutSvgOlustur(b.id, false));
        dom.stantBoyut.appendChild(kart);
    });

    // 2. Soslar (Kendi renginde parlak şişeler)
    dom.stantSos.innerHTML = "";
    MALZEMELER.soslar.forEach((s) => {
        const kart = malzemeKartiOlustur("sos", s.id, s.ad, siseSvgOlustur(s, 44, 78));
        dom.stantSos.appendChild(kart);
    });

    // 3. Meyveler (Küçük kasalar içinde detaylı SVG meyveler)
    dom.stantMeyve.innerHTML = "";
    MALZEMELER.meyveler.forEach((m) => {
        const kart = malzemeKartiOlustur("meyve", m.id, m.ad, meyveSvgOlustur(m.id, 62, true));
        dom.stantMeyve.appendChild(kart);
    });

    // 4. Serpmeler (Küçük cam kavanozlarda taneler)
    dom.stantSerpme.innerHTML = "";
    MALZEMELER.serpmeler.forEach((sp) => {
        const kart = malzemeKartiOlustur("serpme", sp.id, sp.ad, serpmeKavanozSvgOlustur(sp.id, 66));
        dom.stantSerpme.appendChild(kart);
    });
}

function malzemeKartiOlustur(tur, id, ad, svgHtml) {
    const buton = document.createElement("button");
    buton.type = "button";
    buton.className = "malzeme-kart";
    buton.dataset.tur = tur;
    buton.dataset.id = id;
    buton.dataset.tooltip = ad;
    buton.setAttribute("aria-label", ad);
    buton.draggable = true;
    buton.innerHTML = svgHtml;

    buton.addEventListener("click", () => malzemeSec(tur, id));
    buton.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", JSON.stringify({ tur, id }));
    });
    return buton;
}

function stantDegistir(yeniIndeks) {
    const sinirli = Math.max(0, Math.min(3, yeniIndeks));
    oyunDurumu.aktifStant = sinirli;
    dom.stantSerit.style.transform = `translateX(-${sinirli * 25}%)`;

    dom.sekmeler.forEach((sekme, i) => {
        const aktifMi = i === sinirli;
        sekme.classList.toggle("aktif", aktifMi);
        sekme.setAttribute("aria-selected", aktifMi ? "true" : "false");
    });

    sonrakiOkParlamasiniGuncelle();
    sesCal("tik");
}

function sonrakiOkParlamasiniGuncelle() {
    const w = oyunDurumu.hazirlananWaffle;
    const s = oyunDurumu.aktifStant;
    let tamamlandi = false;
    if (s === 0 && w.boyut) tamamlandi = true;
    else if (s === 1 && w.soslar.length > 0) tamamlandi = true;
    else if (s === 2 && w.meyveler.length > 0) tamamlandi = true;

    dom.btnStantIleri.classList.toggle("parla", tamamlandi && s < 3);
}

/* ---------------------------------------------------------
   7. WAFFLE HAZIRLAMA VE SOS DÖKÜLME ANİMASYONU
   --------------------------------------------------------- */
function malzemeSec(tur, id) {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;

    // Düşük enerji çalışanı yavaşlatır
    const simdi = performance.now();
    if (oyunDurumu.enerji < 35 && simdi - oyunDurumu.sonIslemZamani < 520) {
        bildirimGoster("⚡ Enerjin düşük! Yavaşladın...", "hata");
        return;
    }
    oyunDurumu.sonIslemZamani = simdi;

    const w = oyunDurumu.hazirlananWaffle;
    if (tur !== "boyut" && !w.boyut) {
        bildirimGoster("Önce 1. stanttan waffle boyutunu seç!", "hata");
        stantDegistir(0);
        return;
    }

    if (tur === "boyut") {
        w.boyut = id;
        sesCal("tik");
    } else if (tur === "sos") {
        const idx = w.soslar.indexOf(id);
        if (idx === -1) {
            w.soslar.push(id);
            sosDok(id);
        } else {
            w.soslar.splice(idx, 1);
            sesCal("tik");
        }
    } else if (tur === "meyve") {
        const idx = w.meyveler.indexOf(id);
        if (idx === -1) w.meyveler.push(id);
        else w.meyveler.splice(idx, 1);
        sesCal("tik");
    } else if (tur === "serpme") {
        w.serpme = w.serpme === id ? null : id;
        sesCal("tik");
    }

    waffleGorunumunuGuncelle();
    sonrakiOkParlamasiniGuncelle();
    calisanEllerAnimasyonu();
}

/**
 * 1. şahıs çalışan ellerini waffle tabağı üzerinde kısa süreliğine gösterir.
 */
function calisanEllerAnimasyonu() {
    if (!dom.calisanEller) return;
    dom.calisanEller.classList.remove("eller-aktif");
    void dom.calisanEller.offsetWidth;
    dom.calisanEller.classList.add("eller-aktif");

    clearTimeout(calisanEllerAnimasyonu.zamanlayici);
    calisanEllerAnimasyonu.zamanlayici = setTimeout(() => {
        dom.calisanEller.classList.remove("eller-aktif");
    }, 520);
}

/**
 * Peçetelikten peçete çekip tezgahı siler ve temizlik puanını artırır.
 */
function peceteKullan() {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;
    const simdi = performance.now();
    if (simdi - oyunDurumu.sonPeceteZamani < 2500) {
        bildirimGoster("Peçetelik hazır, az sonra tekrar kullan!", "normal");
        return;
    }
    oyunDurumu.sonPeceteZamani = simdi;

    dom.btnPecetelik.classList.remove("pecete-cek");
    void dom.btnPecetelik.offsetWidth;
    dom.btnPecetelik.classList.add("pecete-cek");

    oyunDurumu.temizlik = Math.min(100, oyunDurumu.temizlik + 5);
    oyunDurumu.puan += 5;
    sesCal("pecete");
    bildirimGoster("🧻 Peçeteyle tezgah silindi! (+%5 Temizlik)", "basari");
    calisanEllerAnimasyonu();
    hudGuncelle();
}

/**
 * Tezgah üzerindeki pirinç servis zilini çalar ve çınlama animasyonu oynatır.
 */
function servisZiliniCal(manuelMi = true) {
    if (dom.btnServisZili) {
        dom.btnServisZili.classList.remove("zil-caldi");
        void dom.btnServisZili.offsetWidth;
        dom.btnServisZili.classList.add("zil-caldi");
    }
    sesCal("musteriZili");

    if (manuelMi && oyunDurumu.calisiyor && !oyunDurumu.duraklatildi) {
        if (!oyunDurumu.aktifMusteri && !oyunDurumu.musteriGeliyorMu && oyunDurumu.kuyruk.length > 0) {
            siradakiMusteriyiGetir();
        } else {
            bildirimGoster("🔔 Çın! Servis zili çaldı!", "normal");
        }
    }
}

/**
 * Şişeyi waffle üzerine eğerek sos akış ve waffle titreşim animasyonunu oynatır.
 */
function sosDok(sosId) {
    const sos = MALZEMELER.soslar.find((s) => s.id === sosId);
    if (!sos) return;

    dom.dokulenSiseGovde.setAttribute("fill", sos.renk);
    dom.sosAkisYolu.setAttribute("stroke", sos.renk);
    dom.sosDamla.setAttribute("fill", sos.renk);

    dom.sosDokulmeSahnesi.classList.add("gizli");
    dom.waffleTabakAlani.classList.remove("tabak-titresim");
    void dom.sosDokulmeSahnesi.offsetWidth; // Ardışık sos seçimlerinde animasyonu sıfırla
    dom.sosDokulmeSahnesi.classList.remove("gizli");
    dom.waffleTabakAlani.classList.add("tabak-titresim");

    sesCal("sos");

    clearTimeout(sosDok.zamanlayici);
    sosDok.zamanlayici = setTimeout(() => {
        dom.sosDokulmeSahnesi.classList.add("gizli");
        dom.waffleTabakAlani.classList.remove("tabak-titresim");
    }, 760);
}

function tabagiSifirla() {
    oyunDurumu.hazirlananWaffle = {
        boyut: null,
        soslar: [],
        meyveler: [],
        serpme: null
    };
    waffleGorunumunuGuncelle();
    sonrakiOkParlamasiniGuncelle();
    calisanEllerAnimasyonu();
}

/**
 * 1. şahıs çalışan ellerini waffle tabağı üzerinde kısa süreliğine gösterir.
 */
function calisanEllerAnimasyonu() {
    if (!dom.calisanEller) return;
    dom.calisanEller.classList.remove("eller-aktif");
    void dom.calisanEller.offsetWidth;
    dom.calisanEller.classList.add("eller-aktif");

    clearTimeout(calisanEllerAnimasyonu.zamanlayici);
    calisanEllerAnimasyonu.zamanlayici = setTimeout(() => {
        dom.calisanEller.classList.remove("eller-aktif");
    }, 520);
}

/**
 * Peçetelikten peçete çekip tezgahı siler ve temizlik puanını artırır.
 */
function peceteKullan() {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;
    const simdi = performance.now();
    if (simdi - oyunDurumu.sonPeceteZamani < 2500) {
        bildirimGoster("Peçetelik hazır, az sonra tekrar kullan!", "normal");
        return;
    }
    oyunDurumu.sonPeceteZamani = simdi;

    dom.btnPecetelik.classList.remove("pecete-cek");
    void dom.btnPecetelik.offsetWidth;
    dom.btnPecetelik.classList.add("pecete-cek");

    oyunDurumu.temizlik = Math.min(100, oyunDurumu.temizlik + 5);
    oyunDurumu.puan += 5;
    sesCal("pecete");
    bildirimGoster("🧻 Peçeteyle tezgah silindi! (+%5 Temizlik)", "basari");
    calisanEllerAnimasyonu();
    hudGuncelle();
}

/**
 * Tezgah üzerindeki pirinç servis zilini çalar ve çınlama animasyonu oynatır.
 */
function servisZiliniCal(manuelMi = true) {
    if (dom.btnServisZili) {
        dom.btnServisZili.classList.remove("zil-caldi");
        void dom.btnServisZili.offsetWidth;
        dom.btnServisZili.classList.add("zil-caldi");
    }
    sesCal("musteriZili");

    if (manuelMi && oyunDurumu.calisiyor && !oyunDurumu.duraklatildi) {
        if (!oyunDurumu.aktifMusteri && !oyunDurumu.musteriGeliyorMu && oyunDurumu.kuyruk.length > 0) {
            siradakiMusteriyiGetir();
        } else {
            bildirimGoster("🔔 Çın! Servis zili çaldı!", "normal");
        }
    }
}

function waffleGorunumunuGuncelle() {
    const w = oyunDurumu.hazirlananWaffle;

    // Seçili nesne kartlarını vurgula
    document.querySelectorAll(".malzeme-kart").forEach((kart) => {
        const { tur, id } = kart.dataset;
        let secili = false;
        if (tur === "boyut") secili = w.boyut === id;
        else if (tur === "sos") secili = w.soslar.includes(id);
        else if (tur === "meyve") secili = w.meyveler.includes(id);
        else if (tur === "serpme") secili = w.serpme === id;
        kart.classList.toggle("secili", secili);
    });

    if (!w.boyut) {
        dom.waffleGorsel.classList.add("gizli-waffle-taban");
        dom.tabakBosUyari.classList.remove("gizli");
        return;
    }

    dom.tabakBosUyari.classList.add("gizli");
    dom.waffleGorsel.classList.remove("gizli-waffle-taban", "orta", "buyuk");
    dom.waffleGorsel.classList.add(w.boyut);

    // Birden fazla sosu waffle gözeneklerine yayılan/kıvrılan katmanlar halinde çiz
    dom.waffleSosKatmani.innerHTML = w.soslar
        .map((sosId, index) => {
            const s = MALZEMELER.soslar.find((x) => x.id === sosId);
            const kayma = index * 10;
            const kalinlik = Math.max(9, 14 - index * 2);
            return `
                <g class="sos-leke-anim">
                    <circle cx="${90 + (index % 2 === 0 ? -8 : 10)}" cy="${90 + kayma - 6}" r="${52 - index * 7}" fill="${s.renk}" opacity="0.48" />
                    <path d="M36 ${62 + kayma} Q70 ${40 + kayma} 92 ${68 + kayma} T144 ${64 + kayma} M42 ${108 - kayma} Q86 ${130 - kayma} 138 ${102 - kayma}"
                          stroke="${s.renk}" stroke-width="${kalinlik}" fill="none" stroke-linecap="round" opacity="0.92"/>
                    <path d="M40 ${60 + kayma} Q72 ${40 + kayma} 94 ${66 + kayma}"
                          stroke="${s.parlak}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.6"/>
                </g>
            `;
        })
        .join("");

    // Meyveleri waffle üzerine dilimler halinde dairesel diz
    const meyveNoktalari = [
        [28, 30], [72, 28], [50, 50], [26, 70], [72, 72], [50, 22], [50, 78], [22, 50], [78, 50]
    ];
    let noktaIdx = 0;
    let meyveHtml = "";
    w.meyveler.forEach((mId) => {
        for (let k = 0; k < 2; k++) {
            const [x, y] = meyveNoktalari[noktaIdx % meyveNoktalari.length];
            noktaIdx++;
            meyveHtml += `<div class="meyve-dilim" style="left:${x}%;top:${y}%;">${meyveSvgOlustur(mId, 26, false)}</div>`;
        }
    });
    dom.waffleMeyveKatmani.innerHTML = meyveHtml;

    // Serpme tanelerini saçılmış şekilde çiz
    if (w.serpme) {
        const sp = MALZEMELER.serpmeler.find((x) => x.id === w.serpme);
        const koordinatlar = [
            [24, 24], [62, 20], [80, 36], [36, 44], [58, 54], [20, 62], [72, 68], [44, 78], [52, 30], [32, 72]
        ];
        dom.waffleSerpmeKatmani.innerHTML = koordinatlar
            .map(([x, y]) => `<span class="serpme-tane" style="left:${x}%;top:${y}%;color:${sp.renk};">${sp.parca}</span>`)
            .join("");
    } else {
        dom.waffleSerpmeKatmani.innerHTML = "";
    }
}

/* ---------------------------------------------------------
   8. MÜŞTERİ SİPARİŞİ (GÖRSEL BALON) VE SERVİS + YÜRÜME
   --------------------------------------------------------- */
function siparisOlustur() {
    const boyut = rastgeleSec(MALZEMELER.boyutlar);

    // 1 veya 2 sos seç (gün ilerledikçe 2 sos ihtimali artar)
    const sosSayisi = Math.random() < Math.min(0.55, 0.15 + oyunDurumu.gun * 0.12) ? 2 : 1;
    const karisikSos = [...MALZEMELER.soslar].sort(() => Math.random() - 0.5);
    const secilenSoslar = karisikSos.slice(0, sosSayisi);

    // 1 ile 3 arası meyve
    const meyveSayisi = 1 + Math.floor(Math.random() * Math.min(3, oyunDurumu.gun + 1));
    const karisikMeyve = [...MALZEMELER.meyveler].sort(() => Math.random() - 0.5);
    const secilenMeyveler = karisikMeyve.slice(0, meyveSayisi);

    const serpme = rastgeleSec(MALZEMELER.serpmeler);

    const sosToplam = secilenSoslar.reduce((t, s) => t + s.fiyat, 0);
    const meyveToplam = secilenMeyveler.reduce((t, m) => t + m.fiyat, 0);
    const tutar = Math.ceil((boyut.fiyat + sosToplam + meyveToplam + serpme.fiyat) / 5) * 5;

    return {
        boyut: boyut.id,
        soslar: secilenSoslar.map((s) => s.id),
        meyveler: secilenMeyveler.map((m) => m.id),
        serpme: serpme.id,
        tutar
    };
}

function musteriOlustur() {
    const profil = rastgeleSec(MUSTERI_PROFILLERI);
    const siparis = siparisOlustur();
    const maksSabir = Math.max(19, 36 - (oyunDurumu.gun - 1) * 3.5);
    return { profil, siparis, sabir: maksSabir, maksSabir, sonIfade: "normal" };
}

function siradakiMusteriyiGetir() {
    if (oyunDurumu.aktifMusteri || oyunDurumu.musteriGeliyorMu || oyunDurumu.kuyruk.length === 0) return;

    const gelenMusteri = oyunDurumu.kuyruk.shift();
    oyunDurumu.musteriGeliyorMu = true;
    dom.kuyrukBilgisi.textContent = `Kuyruk: ${oyunDurumu.kuyruk.length}`;

    // Giriş kapısı zili çalar ve müşteri kapıdan tezgaha doğru yürür
    dom.kapiZili.classList.add("caliyor");
    sesCal("kapiZili");
    setTimeout(() => dom.kapiZili.classList.remove("caliyor"), 650);

    musteriYurutAnimasyonu(
        dom.dukkanKapisi,
        dom.musteriSahne,
        gelenMusteri.profil,
        "normal",
        false,
        () => {
            oyunDurumu.musteriGeliyorMu = false;
            if (!oyunDurumu.calisiyor) return;
            oyunDurumu.aktifMusteri = gelenMusteri;
            musteriArayuzunuGuncelle();
            // Müşteri tezgaha varınca servis ziline basar ve zil çınlar!
            servisZiliniCal(false);
        }
    );
}

function musteriArayuzunuGuncelle() {
    const m = oyunDurumu.aktifMusteri;
    dom.kuyrukBilgisi.textContent = `Kuyruk: ${oyunDurumu.kuyruk.length}`;

    if (!m) {
        dom.aktifMusteri.classList.add("gizli");
        dom.musteriYokMesaji.classList.remove("gizli");
        return;
    }

    dom.musteriYokMesaji.classList.add("gizli");
    dom.aktifMusteri.classList.remove("gizli");
    dom.musteriIsim.textContent = `${m.profil.isim} • ${m.siparis.tutar}₺`;
    dom.musteriSvg.innerHTML = musteriSvgOlustur(m.profil, m.sonIfade, 98);

    // Görsel tabanlı sipariş balonu (yazı yok, yalnızca malzeme görselleri)
    const s = m.siparis;
    const boyutObj = MALZEMELER.boyutlar.find((x) => x.id === s.boyut);
    let balonHtml = `<div class="siparis-parca" title="${boyutObj.ad}">${boyutSvgOlustur(s.boyut, true)}</div>`;

    s.soslar.forEach((sosId) => {
        const sosObj = MALZEMELER.soslar.find((x) => x.id === sosId);
        balonHtml += `<div class="siparis-parca" title="${sosObj.ad}">${siseSvgOlustur(sosObj, 26, 40)}</div>`;
    });

    s.meyveler.forEach((mId) => {
        const mObj = MALZEMELER.meyveler.find((x) => x.id === mId);
        balonHtml += `<div class="siparis-parca" title="${mObj.ad}">${meyveSvgOlustur(mId, 34, false)}</div>`;
    });

    const spObj = MALZEMELER.serpmeler.find((x) => x.id === s.serpme);
    balonHtml += `<div class="siparis-parca" title="${spObj.ad}">${serpmeKavanozSvgOlustur(s.serpme, 36)}</div>`;

    dom.siparisGorselIzgara.innerHTML = balonHtml;
    sabirCubugunuGuncelle();
}

function sabirCubugunuGuncelle() {
    const m = oyunDurumu.aktifMusteri;
    if (!m) return;

    const yuzde = Math.max(0, (m.sabir / m.maksSabir) * 100);
    dom.sabirDolgu.style.width = `${yuzde}%`;
    dom.sabirDolgu.classList.remove("orta", "kritik");

    let yeniIfade = "normal";
    if (yuzde < 30) {
        dom.sabirDolgu.classList.add("kritik");
        yeniIfade = "kizgin";
    } else if (yuzde < 60) {
        dom.sabirDolgu.classList.add("orta");
        yeniIfade = "sabirsiz";
    }

    if (yeniIfade !== m.sonIfade) {
        m.sonIfade = yeniIfade;
        dom.musteriSvg.innerHTML = musteriSvgOlustur(m.profil, yeniIfade, 98);
    }
}

/**
 * Müşteriyi kafe içerisinde kapıdan tezgaha, tezgahtan masaya veya masadan kasaya yürütür.
 */
function musteriYurutAnimasyonu(kaynak, hedef, profil, ifade, tabakVarMi, tamamlaninca) {
    const r1 = kaynak && typeof kaynak.getBoundingClientRect === "function" ? kaynak.getBoundingClientRect() : kaynak;
    const r2 = hedef && typeof hedef.getBoundingClientRect === "function" ? hedef.getBoundingClientRect() : hedef;
    if (!r1 || !r2) {
        tamamlaninca();
        return;
    }

    const yuruyen = document.createElement("div");
    yuruyen.className = "yuruyen-musteri adim-anim";
    yuruyen.style.left = `${r1.left + r1.width / 2 - 34}px`;
    yuruyen.style.top = `${r1.top + 4}px`;
    yuruyen.innerHTML =
        musteriSvgOlustur(profil, ifade, 68, true) +
        (tabakVarMi ? `<span style="margin-top:-24px;font-size:1.15rem;">🧇</span>` : "");

    dom.yuruyenKatman.appendChild(yuruyen);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            yuruyen.style.left = `${r2.left + r2.width / 2 - 32}px`;
            yuruyen.style.top = `${r2.top + 6}px`;
            yuruyen.style.transform = "scale(0.9)";
        });
    });

    setTimeout(() => {
        yuruyen.style.opacity = "0";
        tamamlaninca();
        setTimeout(() => yuruyen.remove(), 320);
    }, 1150);
}

function musteriMasayaGit(musteri, siparis, mutluMu, baslangicKonum) {
    const bosMasa = oyunDurumu.masalar.find((m) => m.durum === "bos");
    const kaynak = baslangicKonum || dom.musteriSahne;
    if (!bosMasa) {
        musteriKasayaGit(kaynak, musteri.profil, siparis.tutar);
        return;
    }

    bosMasa.durum = "yuruyor";
    bosMasa.profil = musteri.profil;
    bosMasa.siparis = siparis;

    const masaEl = document.getElementById(`masa-${bosMasa.id}`);
    musteriYurutAnimasyonu(
        kaynak,
        masaEl,
        musteri.profil,
        mutluMu ? "mutlu" : "sabirsiz",
        true,
        () => {
            bosMasa.durum = "yiyor";
            bosMasa.kalanYemeSuresi = 7 + Math.random() * 3;
            masalariCiz();
        }
    );
}

function musteriKasayaGit(kaynakEl, profil, tutar) {
    musteriYurutAnimasyonu(kaynakEl, dom.kasaBekleyenKart, profil, "mutlu", false, () => {
        kasaKuyrugunaEkle(profil, tutar);
    });
}

function servisEt() {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;
    const m = oyunDurumu.aktifMusteri;
    if (!m) {
        bildirimGoster("Sırada bekleyen müşteri yok!", "hata");
        return;
    }

    const w = oyunDurumu.hazirlananWaffle;
    if (!w.boyut) {
        bildirimGoster("Önce bir waffle hazırlamalısın!", "hata");
        return;
    }

    const istenen = m.siparis;
    const boyutDogru = w.boyut === istenen.boyut;
    const sosAyni =
        w.soslar.length === istenen.soslar.length &&
        istenen.soslar.every((id) => w.soslar.includes(id));
    const meyveAyni =
        w.meyveler.length === istenen.meyveler.length &&
        istenen.meyveler.every((id) => w.meyveler.includes(id));
    const serpmeDogru = w.serpme === istenen.serpme;

    const tamDogru = boyutDogru && sosAyni && meyveAyni && serpmeDogru;
    oyunDurumu.toplamServis += 1;

    if (tamDogru) {
        oyunDurumu.dogruSiparis += 1;
        const bahsis = m.sabir > m.maksSabir * 0.5 ? 25 : 10;
        const kazanilanPuan = 55 + bahsis;
        oyunDurumu.puan += kazanilanPuan;
        bildirimGoster(`Mükemmel! +${kazanilanPuan} Puan ⭐`, "basari");
        sesCal("basari");
    } else {
        oyunDurumu.puan = Math.max(0, oyunDurumu.puan - 15);
        m.siparis.tutar = Math.max(40, m.siparis.tutar - 25);
        bildirimGoster("Sipariş eksik/yanlış! (-15 Puan)", "hata");
        sesCal("hata");
    }

    const servisEdilenMusteri = { profil: m.profil };
    const servisEdilenSiparis = { ...m.siparis };
    const baslangicKonum = dom.musteriSvg.getBoundingClientRect();

    calisanEllerAnimasyonu();
    oyunDurumu.aktifMusteri = null;
    oyunDurumu.musteriBeklemeSayaci = 2.6;
    tabagiSifirla();
    stantDegistir(0);
    musteriArayuzunuGuncelle();
    hudGuncelle();

    musteriMasayaGit(servisEdilenMusteri, servisEdilenSiparis, tamDogru, baslangicKonum);
}

/* ---------------------------------------------------------
   9. GENİŞ OTURMA ALANI (5 MASA) VE TABAK TOPLAMA
   --------------------------------------------------------- */
function masalariOlustur() {
    dom.masalarDizisi.innerHTML = "";
    oyunDurumu.masalar.forEach((masa) => {
        const buton = document.createElement("button");
        buton.type = "button";
        buton.className = "masa-karti";
        buton.id = `masa-${masa.id}`;
        buton.dataset.masaId = masa.id;
        buton.innerHTML = `
            <span class="masa-baslik">Masa ${masa.id + 1}</span>
            <div class="masa-sahne">
                <div class="sandalye-detay"></div>
                <div class="masa-tablasi" id="masa-tabla-${masa.id}"></div>
                <div class="sandalye-detay"></div>
            </div>
        `;
        buton.addEventListener("click", () => tabakTopla(masa.id));
        dom.masalarDizisi.appendChild(buton);
    });
}

function masalariCiz() {
    oyunDurumu.masalar.forEach((masa) => {
        const kart = document.getElementById(`masa-${masa.id}`);
        const tabla = document.getElementById(`masa-tabla-${masa.id}`);
        if (!kart || !tabla) return;

        kart.classList.remove("dolu", "kirli");
        if (masa.durum === "bos" || masa.durum === "yuruyor") {
            tabla.innerHTML = "";
        } else if (masa.durum === "yiyor") {
            kart.classList.add("dolu");
            tabla.innerHTML = `
                <div class="oturan-musteri yiyor-hareket">
                    ${musteriSvgOlustur(masa.profil, "mutlu", 42)}
                </div>
                <div class="masa-tabak-alani">
                    ${miniWaffleSvgOlustur(masa.siparis)}
                </div>
            `;
        } else if (masa.durum === "kirli") {
            kart.classList.add("kirli");
            tabla.innerHTML = `
                <div class="masa-tabak-alani">
                    ${kirliTabakSvgOlustur()}
                </div>
            `;
        }
    });
}

function tabakTopla(masaId) {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;
    const masa = oyunDurumu.masalar[masaId];
    if (!masa || masa.durum !== "kirli") return;

    masa.durum = "bos";
    masa.profil = null;
    masa.siparis = null;
    oyunDurumu.bulasikSayisi += 1;
    oyunDurumu.temizlik = Math.min(100, oyunDurumu.temizlik + 16);
    oyunDurumu.puan += 15;

    dom.bulasikSayac.textContent = `${oyunDurumu.bulasikSayisi} tabak`;
    dom.lavaboMetin.textContent = "Tabaklar köpüklü suda yıkandı! ✨";
    sesCal("tik");
    bildirimGoster("Boş tabak toplandı! +15 Puan ✨", "basari");

    masalariCiz();
    hudGuncelle();
}

/* ---------------------------------------------------------
   10. KASA VE ÖDEME (NAKİT PARA ÜSTÜ & KREDİ KARTI POS)
   --------------------------------------------------------- */
function kasaKuyrugunaEkle(profil, tutar) {
    const yontem = Math.random() < 0.5 ? "nakit" : "kart";
    let verilenNakit = tutar;
    if (yontem === "nakit") {
        if (tutar <= 100) verilenNakit = 100;
        else if (tutar <= 150) verilenNakit = 150;
        else if (tutar <= 200) verilenNakit = 200;
        else verilenNakit = 500;
    }

    oyunDurumu.kasaKuyrugu.push({
        profil,
        isim: profil.isim,
        tutar,
        yontem,
        verilenNakit
    });
    kasaArayuzunuGuncelle();
}

function kasaArayuzunuGuncelle() {
    const aktif = oyunDurumu.kasaKuyrugu[0];

    if (!aktif) {
        dom.kasaBekleyenKart.classList.remove("aktif");
        dom.kasaMusteriAvatar.innerHTML = "🧾";
        dom.kasaBekleyenBaslik.textContent = "Kasa Noktası";
        dom.kasaBekleyenAlt.textContent = "Ödeme için müşteri bekleniyor";
        dom.kasaUyariNokta.classList.add("gizli");
        dom.kasaIcerikBos.classList.remove("gizli");
        dom.kasaNakit.classList.add("gizli");
        dom.kasaKart.classList.add("gizli");
        return;
    }

    dom.kasaBekleyenKart.classList.add("aktif");
    dom.kasaUyariNokta.classList.remove("gizli");
    dom.kasaIcerikBos.classList.add("gizli");
    dom.kasaMusteriAvatar.innerHTML = musteriSvgOlustur(aktif.profil, "mutlu", 42);

    if (aktif.yontem === "nakit") {
        dom.kasaBekleyenBaslik.textContent = `${aktif.isim} • Nakit`;
        dom.kasaBekleyenAlt.textContent = `${aktif.verilenNakit}₺ verdi (Tutar: ${aktif.tutar}₺)`;
        dom.kasaNakit.classList.remove("gizli");
        dom.kasaKart.classList.add("gizli");

        dom.verilenParaRozet.textContent = `💵 ${aktif.verilenNakit}₺`;
        dom.nakitTutar.textContent = `${aktif.tutar}₺`;
        dom.nakitVerilen.textContent = `${aktif.verilenNakit}₺`;
        dom.nakitParaUstu.textContent = `${oyunDurumu.girilenParaUstu}₺`;
    } else {
        dom.kasaBekleyenBaslik.textContent = `${aktif.isim} • Kredi Kartı`;
        dom.kasaBekleyenAlt.textContent = `POS üzerinden ${aktif.tutar}₺ onayla`;
        dom.kasaNakit.classList.add("gizli");
        dom.kasaKart.classList.remove("gizli");
        dom.kartTutar.textContent = `${aktif.tutar} ₺`;
        if (!oyunDurumu.posIsleniyor) {
            dom.posPin.textContent = "Temas Algılandı";
        }
    }
}

function odemeAl(yontem) {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;
    const aktif = oyunDurumu.kasaKuyrugu[0];
    if (!aktif || aktif.yontem !== yontem) return;

    if (yontem === "nakit") {
        const dogruParaUstu = aktif.verilenNakit - aktif.tutar;
        if (oyunDurumu.girilenParaUstu === dogruParaUstu) {
            oyunDurumu.para += aktif.tutar;
            oyunDurumu.puan += 25;
            bildirimGoster(`Ödeme Tamamlandı! +${aktif.tutar}₺ 💰`, "basari");
            sesCal("kasa");
            oyunDurumu.girilenParaUstu = 0;
            oyunDurumu.kasaKuyrugu.shift();
            kasaArayuzunuGuncelle();
            hudGuncelle();
        } else {
            oyunDurumu.puan = Math.max(0, oyunDurumu.puan - 10);
            bildirimGoster(`Yanlış para üstü! Doğrusu: ${dogruParaUstu}₺`, "hata");
            sesCal("hata");
            oyunDurumu.girilenParaUstu = 0;
            kasaArayuzunuGuncelle();
            hudGuncelle();
        }
    } else if (yontem === "kart") {
        if (oyunDurumu.posIsleniyor) return;
        oyunDurumu.posIsleniyor = true;
        dom.posPin.textContent = "Onaylanıyor: ••••";
        sesCal("bip");

        setTimeout(() => {
            if (!oyunDurumu.calisiyor) return;
            dom.posPin.textContent = "ONAYLANDI ✓";
            oyunDurumu.para += aktif.tutar;
            oyunDurumu.puan += 25;
            bildirimGoster(`POS Onaylandı! +${aktif.tutar}₺ 💳`, "basari");
            sesCal("kasa");

            setTimeout(() => {
                oyunDurumu.posIsleniyor = false;
                oyunDurumu.kasaKuyrugu.shift();
                kasaArayuzunuGuncelle();
                hudGuncelle();
            }, 420);
        }, 500);
    }
}

/* ---------------------------------------------------------
   11. GİZLİ WAFFLE (TEZGAH ALTI KAMERA KAYMASI) VE PATRON
   --------------------------------------------------------- */
function gizliWaffleBaslat() {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;

    if (oyunDurumu.aktifMusteri) {
        bildirimGoster("Müşteri varken tezgah altına inemezsin!", "hata");
        return;
    }
    if (oyunDurumu.patron.durum === "denetim") {
        bildirimGoster("Patron karşında, sakın deneme!", "hata");
        return;
    }
    if (oyunDurumu.gizliWaffle.durum === "aktif") return;

    oyunDurumu.gizliWaffle.durum = "aktif";
    oyunDurumu.gizliWaffle.ilerleme = 0;
    dom.tezgahKapsayici.classList.add("gizli-acik");
    dom.tezgahAltiBolme.classList.remove("gizli");
    dom.gizliDurumEtiket.textContent = "Hazırlanıp Yeniyor...";
    sesCal("tik");
}

function gizliWaffleKapat() {
    oyunDurumu.gizliWaffle.durum = "bosta";
    oyunDurumu.gizliWaffle.ilerleme = 0;
    dom.gizliIlerlemeDolgu.style.width = "0%";
    dom.tezgahKapsayici.classList.remove("gizli-acik");
    dom.tezgahAltiBolme.classList.add("gizli");
}

function gizliWaffleSakla() {
    if (oyunDurumu.gizliWaffle.durum !== "aktif") return;
    gizliWaffleKapat();
    sesCal("tik");
    bildirimGoster("Tabağı tezgah altına sakladın! 🫣", "basari");
}

function patronUyariBaslat() {
    oyunDurumu.patron.durum = "uyari";
    oyunDurumu.patron.sayac = Math.max(2.0, 3.4 - (oyunDurumu.gun - 1) * 0.25);

    dom.kapiZili.classList.add("caliyor");
    dom.patronSiluet.classList.add("gorunur");
    dom.patronUyariBandi.classList.remove("gizli");
    sesCal("kapiZili");
}

function patronGelsin() {
    oyunDurumu.patron.durum = "denetim";
    oyunDurumu.patron.sayac = 3.0;

    dom.kapiZili.classList.remove("caliyor");
    dom.patronSiluet.classList.remove("gorunur");
    dom.patronUyariBandi.classList.add("gizli");

    dom.patronBalon.textContent = `"${rastgeleSec(PATRON_SOZLERI)}"`;
    dom.patronKatmani.classList.remove("gizli");

    if (oyunDurumu.gizliWaffle.durum === "aktif") {
        patronaYakalan("Tezgah altında gizli waffle yerken yakalandın!");
    } else if (oyunDurumu.temizlik < 45) {
        patronaYakalan("Masalar çok kirli! Dükkanı temiz tutmadın!");
    } else {
        bildirimGoster("Patron denetimden memnun ayrılıyor! 👍", "basari");
    }
}

function patronaYakalan(mesaj) {
    oyunDurumu.can -= 1;
    oyunDurumu.yakalanmaSayisi += 1;
    oyunDurumu.para = Math.max(0, oyunDurumu.para - 60);
    oyunDurumu.puan = Math.max(0, oyunDurumu.puan - 50);

    if (oyunDurumu.gizliWaffle.durum === "aktif") {
        gizliWaffleKapat();
    }

    dom.patronBalon.textContent = `"YAKALANDIN! ${mesaj}"`;
    sesCal("hata");
    bildirimGoster(`${mesaj} (-60₺ / -1 Can)`, "hata");
    hudGuncelle();

    if (oyunDurumu.can <= 0) {
        setTimeout(() => oyunuBitir("kovuldu"), 900);
    }
}

function patronAyril() {
    oyunDurumu.patron.durum = "yok";
    const minBekleme = Math.max(12, 22 - (oyunDurumu.gun - 1) * 2.2);
    oyunDurumu.patron.sonrakiGelis = minBekleme + Math.random() * 10;
    dom.patronKatmani.classList.add("gizli");
}

/* ---------------------------------------------------------
   12. ANA OYUN DÖNGÜSÜ (REQUESTANIMATIONFRAME)
   --------------------------------------------------------- */
function oyunDongusu(simdi) {
    if (!oyunDurumu.calisiyor || oyunDurumu.duraklatildi) return;

    const dt = Math.min(0.1, (simdi - sonKareZamani) / 1000);
    sonKareZamani = simdi;

    oyunDurumu.gunSuresi -= dt;
    if (oyunDurumu.gunSuresi <= 0) {
        gunuBitir();
        return;
    }

    // Enerji zamanla azalır
    oyunDurumu.enerji = Math.max(0, oyunDurumu.enerji - dt * 1.4);

    // Kuyruğa müşteri ekleme
    if (oyunDurumu.gunlukKalanMusteri > 0) {
        oyunDurumu.sonrakiMusteriGelisSuresi -= dt;
        if (oyunDurumu.sonrakiMusteriGelisSuresi <= 0) {
            oyunDurumu.kuyruk.push(musteriOlustur());
            oyunDurumu.gunlukKalanMusteri -= 1;
            oyunDurumu.sonrakiMusteriGelisSuresi = Math.max(4.5, 9.5 - (oyunDurumu.gun - 1) * 1.1);
            if (oyunDurumu.aktifMusteri) {
                dom.kuyrukBilgisi.textContent = `Kuyruk: ${oyunDurumu.kuyruk.length}`;
            }
        }
    }

    // Tezgah boşsa sıradaki müşteriyi çağır
    if (!oyunDurumu.aktifMusteri && !oyunDurumu.musteriGeliyorMu && oyunDurumu.kuyruk.length > 0) {
        oyunDurumu.musteriBeklemeSayaci -= dt;
        if (oyunDurumu.musteriBeklemeSayaci <= 0) {
            siradakiMusteriyiGetir();
        }
    }

    // Aktif müşteri sabır çubuğu
    if (oyunDurumu.aktifMusteri) {
        oyunDurumu.aktifMusteri.sabir -= dt;
        sabirCubugunuGuncelle();
        if (oyunDurumu.aktifMusteri.sabir <= 0) {
            bildirimGoster(`${oyunDurumu.aktifMusteri.profil.isim} sabrı tükendi ve çıktı! (-20 Puan)`, "hata");
            sesCal("hata");
            oyunDurumu.puan = Math.max(0, oyunDurumu.puan - 20);
            oyunDurumu.aktifMusteri = null;
            oyunDurumu.musteriBeklemeSayaci = 2.0;
            tabagiSifirla();
            musteriArayuzunuGuncelle();
        }
    }

    // Masalar: yeme süresi bitenler kirli tabak bırakıp kasaya yürür
    let kirliMasaSayisi = 0;
    let masaDegisti = false;
    oyunDurumu.masalar.forEach((masa) => {
        if (masa.durum === "yiyor") {
            masa.kalanYemeSuresi -= dt;
            if (masa.kalanYemeSuresi <= 0) {
                const gidenProfil = masa.profil;
                const tutar = masa.siparis.tutar;
                masa.durum = "kirli";
                masaDegisti = true;
                const masaEl = document.getElementById(`masa-${masa.id}`);
                musteriKasayaGit(masaEl, gidenProfil, tutar);
            }
        } else if (masa.durum === "kirli") {
            kirliMasaSayisi += 1;
        }
    });
    if (masaDegisti) masalariCiz();

    if (kirliMasaSayisi > 0) {
        oyunDurumu.temizlik = Math.max(0, oyunDurumu.temizlik - dt * kirliMasaSayisi * 0.95);
    }

    // Gizli waffle yeme ilerlemesi
    if (oyunDurumu.gizliWaffle.durum === "aktif") {
        oyunDurumu.gizliWaffle.ilerleme += dt * 36;
        dom.gizliIlerlemeDolgu.style.width = `${Math.min(100, oyunDurumu.gizliWaffle.ilerleme)}%`;

        if (oyunDurumu.gizliWaffle.ilerleme >= 100) {
            gizliWaffleKapat();
            oyunDurumu.enerji = Math.min(100, oyunDurumu.enerji + 42);
            oyunDurumu.puan += 30;
            sesCal("basari");
            bildirimGoster("Gizli Waffle yendi! +42 Enerji, +30 Puan ⚡", "basari");
        }
    }

    // Patron denetim döngüsü
    if (oyunDurumu.patron.durum === "yok") {
        oyunDurumu.patron.sonrakiGelis -= dt;
        if (oyunDurumu.patron.sonrakiGelis <= 0) {
            patronUyariBaslat();
        }
    } else if (oyunDurumu.patron.durum === "uyari") {
        oyunDurumu.patron.sayac -= dt;
        dom.patronUyariSayac.textContent = `${Math.max(0, oyunDurumu.patron.sayac).toFixed(1)}s`;
        if (oyunDurumu.patron.sayac <= 0) {
            patronGelsin();
        }
    } else if (oyunDurumu.patron.durum === "denetim") {
        oyunDurumu.patron.sayac -= dt;
        if (oyunDurumu.patron.sayac <= 0) {
            patronAyril();
        }
    }

    hudGuncelle();
    anaDonguId = requestAnimationFrame(oyunDongusu);
}

/* ---------------------------------------------------------
   13. HUD VE GÜN / OYUN YAŞAM DÖNGÜSÜ
   --------------------------------------------------------- */
function hudGuncelle() {
    dom.hudGun.textContent = oyunDurumu.gun;

    const sn = Math.max(0, Math.ceil(oyunDurumu.gunSuresi));
    const dk = String(Math.floor(sn / 60)).padStart(2, "0");
    const kalanSn = String(sn % 60).padStart(2, "0");
    dom.hudSure.textContent = `${dk}:${kalanSn}`;

    dom.hudPara.textContent = `${oyunDurumu.para} ₺`;
    dom.hudPuan.textContent = oyunDurumu.puan;

    const enerjiYuzde = Math.round(oyunDurumu.enerji);
    dom.hudEnerjiYazi.textContent = `%${enerjiYuzde}`;
    dom.hudEnerjiCubuk.style.width = `${enerjiYuzde}%`;
    dom.hudEnerjiCubuk.classList.toggle("dusuk", enerjiYuzde < 35);

    const temizlikYuzde = Math.round(oyunDurumu.temizlik);
    dom.hudTemizlikYazi.textContent = `%${temizlikYuzde}`;
    dom.hudTemizlikCubuk.style.width = `${temizlikYuzde}%`;
    dom.hudTemizlikCubuk.classList.toggle("dusuk", temizlikYuzde < 45);

    dom.hudKalpler.textContent = "❤️".repeat(Math.max(0, oyunDurumu.can)) + "🖤".repeat(Math.max(0, 3 - oyunDurumu.can));
}

function gunuBaslat(gunNumarasi) {
    oyunDurumu.gun = gunNumarasi;
    oyunDurumu.gunSuresi = 80;
    oyunDurumu.gunlukKalanMusteri = 5 + gunNumarasi * 2;
    oyunDurumu.sonrakiMusteriGelisSuresi = 1.0;
    oyunDurumu.musteriBeklemeSayaci = 0.5;
    oyunDurumu.kuyruk = [];
    oyunDurumu.aktifMusteri = null;
    oyunDurumu.musteriGeliyorMu = false;
    oyunDurumu.sonPeceteZamani = 0;
    dom.yuruyenKatman.innerHTML = "";

    patronAyril();
    dom.patronUyariBandi.classList.add("gizli");
    dom.patronSiluet.classList.remove("gorunur");
    dom.kapiZili.classList.remove("caliyor");
    gizliWaffleKapat();

    tabagiSifirla();
    stantDegistir(0);
    musteriArayuzunuGuncelle();
    masalariCiz();
    kasaArayuzunuGuncelle();
    hudGuncelle();

    oyunDurumu.calisiyor = true;
    oyunDurumu.duraklatildi = false;
    sonKareZamani = performance.now();
    cancelAnimationFrame(anaDonguId);
    anaDonguId = requestAnimationFrame(oyunDongusu);
}

function gunuBitir() {
    oyunDurumu.calisiyor = false;
    cancelAnimationFrame(anaDonguId);

    const temizlikBonusu = oyunDurumu.temizlik >= 70 ? 40 : 0;
    oyunDurumu.puan += temizlikBonusu;
    hudGuncelle();

    dom.gunSonuBaslik.textContent = `${oyunDurumu.gun}. Gün Tamamlandı!`;
    dom.gunSonuMesaj.textContent =
        temizlikBonusu > 0
            ? `Dükkan pırıl pırıl! +${temizlikBonusu} Temizlik Bonusu kazandın!`
            : "Gün bitti! Yarın müşteriler daha sabırsız, patron daha sık gelecek.";

    dom.gunSonuIstatistik.innerHTML = `
        <div>💰 Toplam Para: ${oyunDurumu.para} ₺</div>
        <div>⭐ Toplam Puan: ${oyunDurumu.puan}</div>
        <div>🧇 Servis Edilen: ${oyunDurumu.toplamServis}</div>
        <div>✨ Temizlik: %${Math.round(oyunDurumu.temizlik)}</div>
    `;

    dom.modalGunSonu.classList.remove("gizli");
    sesCal("basari");
}

function oyunuBaslat() {
    oyunDurumu.para = 0;
    oyunDurumu.puan = 0;
    oyunDurumu.can = 3;
    oyunDurumu.enerji = 100;
    oyunDurumu.temizlik = 100;
    oyunDurumu.bulasikSayisi = 0;
    oyunDurumu.toplamServis = 0;
    oyunDurumu.dogruSiparis = 0;
    oyunDurumu.yakalanmaSayisi = 0;
    oyunDurumu.girilenParaUstu = 0;
    oyunDurumu.kasaKuyrugu = [];
    oyunDurumu.masalar.forEach((m) => {
        m.durum = "bos";
        m.profil = null;
        m.siparis = null;
        m.kalanYemeSuresi = 0;
    });
    dom.bulasikSayac.textContent = "0 tabak";

    dom.modalBaslangic.classList.add("gizli");
    dom.modalDuraklat.classList.add("gizli");
    dom.modalGunSonu.classList.add("gizli");
    dom.modalOyunSonu.classList.add("gizli");

    gunuBaslat(1);
}

function oyunuBitir(sebep) {
    oyunDurumu.calisiyor = false;
    cancelAnimationFrame(anaDonguId);

    if (sebep === "kovuldu") {
        dom.oyunSonuBaslik.textContent = "🔥 Kovuldun!";
        dom.oyunSonuAciklama.textContent = "Patrona 3 kez yakalandın ve Waffle Dükkanı maceran sona erdi.";
    } else {
        dom.oyunSonuBaslik.textContent = "🏁 Oyun Bitti!";
        dom.oyunSonuAciklama.textContent = "Harika bir çaba gösterdin!";
    }

    dom.oyunSonuIstatistik.innerHTML = `
        <div>📅 Ulaşılan Gün: ${oyunDurumu.gun}</div>
        <div>💰 Kazanılan Para: ${oyunDurumu.para} ₺</div>
        <div>⭐ Toplam Puan: ${oyunDurumu.puan}</div>
        <div>✅ Doğru / Toplam: ${oyunDurumu.dogruSiparis} / ${oyunDurumu.toplamServis}</div>
    `;

    dom.modalOyunSonu.classList.remove("gizli");
}

function duraklatVeyaDevam() {
    if (!oyunDurumu.calisiyor) return;
    oyunDurumu.duraklatildi = !oyunDurumu.duraklatildi;

    if (oyunDurumu.duraklatildi) {
        dom.modalDuraklat.classList.remove("gizli");
    } else {
        dom.modalDuraklat.classList.add("gizli");
        sonKareZamani = performance.now();
        anaDonguId = requestAnimationFrame(oyunDongusu);
    }
}

/* ---------------------------------------------------------
   14. OLAY DİNLEYİCİLERİ VE BAŞLATMA
   --------------------------------------------------------- */
function olaylariBagla() {
    dom.sekmeler.forEach((sekme) => {
        sekme.addEventListener("click", () => stantDegistir(Number(sekme.dataset.stant)));
    });
    dom.btnStantGeri.addEventListener("click", () => stantDegistir(oyunDurumu.aktifStant - 1));
    dom.btnStantIleri.addEventListener("click", () => stantDegistir(oyunDurumu.aktifStant + 1));

    // Sürükle-bırak hedefi (Waffle tabağı)
    dom.waffleTabakAlani.addEventListener("dragover", (e) => {
        e.preventDefault();
        dom.waffleTabakAlani.classList.add("surukle-ustu");
    });
    dom.waffleTabakAlani.addEventListener("dragleave", () => {
        dom.waffleTabakAlani.classList.remove("surukle-ustu");
    });
    dom.waffleTabakAlani.addEventListener("drop", (e) => {
        e.preventDefault();
        dom.waffleTabakAlani.classList.remove("surukle-ustu");
        try {
            const veri = JSON.parse(e.dataTransfer.getData("text/plain"));
            if (veri && veri.tur && veri.id) {
                malzemeSec(veri.tur, veri.id);
            }
        } catch (err) {
            // Geçersiz sürükleme verisini yoksay
        }
    });

    dom.btnSifirla.addEventListener("click", tabagiSifirla);
    dom.btnServis.addEventListener("click", servisEt);
    dom.btnGizliWaffle.addEventListener("click", gizliWaffleBaslat);
    dom.btnGizliSakla.addEventListener("click", gizliWaffleSakla);
    dom.btnPecetelik.addEventListener("click", peceteKullan);
    dom.btnServisZili.addEventListener("click", () => servisZiliniCal(true));

    document.querySelectorAll(".para-btn[data-para]").forEach((btn) => {
        btn.addEventListener("click", () => {
            oyunDurumu.girilenParaUstu += Number(btn.dataset.para);
            sesCal("tik");
            kasaArayuzunuGuncelle();
        });
    });
    dom.btnParaSifirla.addEventListener("click", () => {
        oyunDurumu.girilenParaUstu = 0;
        kasaArayuzunuGuncelle();
    });
    dom.btnNakitOnayla.addEventListener("click", () => odemeAl("nakit"));
    dom.btnKartOnayla.addEventListener("click", () => odemeAl("kart"));

    dom.btnSes.addEventListener("click", () => {
        oyunDurumu.sesAcik = !oyunDurumu.sesAcik;
        dom.btnSes.textContent = oyunDurumu.sesAcik ? "🔊" : "🔇";
    });
    dom.btnDuraklat.addEventListener("click", duraklatVeyaDevam);
    dom.btnBasla.addEventListener("click", oyunuBaslat);
    dom.btnDevam.addEventListener("click", duraklatVeyaDevam);
    dom.btnYenidenDuraklat.addEventListener("click", oyunuBaslat);
    dom.btnTekrarOyna.addEventListener("click", oyunuBaslat);
    dom.btnSonrakiGun.addEventListener("click", () => {
        dom.modalGunSonu.classList.add("gizli");
        gunuBaslat(oyunDurumu.gun + 1);
    });

    // Klavye kısayolları
    document.addEventListener("keydown", (e) => {
        if (!oyunDurumu.calisiyor) return;

        if (e.key === "Escape") {
            duraklatVeyaDevam();
            return;
        }
        if (oyunDurumu.duraklatildi) return;

        if (e.key === "ArrowLeft") stantDegistir(oyunDurumu.aktifStant - 1);
        else if (e.key === "ArrowRight") stantDegistir(oyunDurumu.aktifStant + 1);
        else if (["1", "2", "3", "4"].includes(e.key)) stantDegistir(Number(e.key) - 1);
        else if (e.key === "Enter") servisEt();
        else if (e.key.toLowerCase() === "g") gizliWaffleBaslat();
        else if (e.code === "Space") {
            e.preventDefault();
            gizliWaffleSakla();
        }
    });
}

// Başlangıç kurulumu
masalariOlustur();
stantlariOlustur();
olaylariBagla();
hudGuncelle();
