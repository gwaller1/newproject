/* src/data/clubInfo.ts */

// ─── Noticeboard ──────────────────────────────────────────────────────────────

export type Notice = {
  id:        string;
  title:     string;
  body:      string;
  postedAt:  string; // ISO date
  pinned:    boolean;
  kind:      "info" | "warning" | "success";
  author:    string;
};

export const NOTICES: Notice[] = [
  {
    id: "n1",
    title: "TeräsSika 2025 — varaa päivät kalenteriin! 🐷",
    body: "Vuoden päätapahtuma on taas tulossa. TeräsSika MM-kilpailut järjestetään 19.–20. heinäkuuta Kuusijärvellä, Vantaalla. Ilmoittautuminen avautuu 1. kesäkuuta. Varataan hyvissä ajoin!",
    postedAt: "2025-02-18T10:00:00",
    pinned: true,
    kind: "info",
    author: "Juho Hasselgrén",
  },
  {
    id: "n2",
    title: "Jalkapalloharjoitukset alkavat maaliskuussa",
    body: "Kevätkauden jalkapalloharjoitukset alkavat lauantaina 22. maaliskuuta klo 10.00 Koivukylän tekoniurmella. Ilmoittaudu tapahtuman kautta. Tervetuloa mukaan myös uudet jäsenet!",
    postedAt: "2025-02-15T09:00:00",
    pinned: true,
    kind: "success",
    author: "Kalle Heikkilä",
  },
  {
    id: "n3",
    title: "Disc Golf Team Open 2025 — ilmoittautuminen auki",
    body: "Raisu Lumous ry:n Disc Golf Team Open pelataan 10. toukokuuta Länsimäen frisbeegolfradalla. Ilmoittaudu joukkueena (2–4 pelaajaa) tapahtumien kautta. Jäsenhinta 10 € / pelaaja.",
    postedAt: "2025-02-10T11:00:00",
    pinned: false,
    kind: "info",
    author: "Olli Nurmes",
  },
  {
    id: "n4",
    title: "Vuosikokous 12. huhtikuuta — kaikki tervetulleita",
    body: "Raisu Lumous ry:n vuosikokous pidetään lauantaina 12. huhtikuuta klo 17.00 Myyrmäen seuratalolle. Esityslista ja toimintakertomus lähetetään jäsenille kaksi viikkoa ennen kokousta. Kokouksen jälkeen vapaamuotoinen illallistilaisuus.",
    postedAt: "2025-02-01T09:00:00",
    pinned: false,
    kind: "info",
    author: "Olli Nurmes",
  },
  {
    id: "n5",
    title: "Paikallissarjan kausi 2024/25 käynnissä",
    body: "Lentopallojoukkuemme ovat käynnistäneet menestykkäästi Paikallissarjan Etelä-Suomi -kauden. Raisu Lumous I johtaa sarjaa neljän ottelun jälkeen. Tule kannustamaan kotiotteluihin!",
    postedAt: "2025-01-20T10:00:00",
    pinned: false,
    kind: "success",
    author: "Aaron Kiema",
  },
];

// ─── Club History ─────────────────────────────────────────────────────────────

export type HistoryMilestone = {
  year:  number;
  title: string;
  body:  string;
};

export const HISTORY: HistoryMilestone[] = [
  {
    year: 1983,
    title: "Seura perustetaan",
    body: "Raisu Lumous ry perustettiin vuonna 1983 ryhmän vantaalaisten urheiluhullun toimesta. Seura halusi tarjota matalan kynnyksen harrastusmahdollisuuden kaikille, tuloksia tärkeämpänä pidettiin asennetta.",
  },
  {
    year: 1990,
    title: "Lentopallo seuran lippulaivaksi",
    body: "Lentopallosektori perustettiin ja kasvoi nopeasti seuran suurimmaksi jaostoksi. Ensimmäinen joukkue ilmoittautui Paikallissarjaan Etelä-Suomi -sarjaan ja on pelannut siinä lähes joka kausi.",
  },
  {
    year: 2003,
    title: "Ensimmäinen TeräsSika MM-kilpailu",
    body: "Seuran ikonisimman tapahtuman, TeräsSika MM-kilpailujen, historia alkoi vuonna 2003. Monilajinen kilpailu Kuusijärvellä on kasvanut vuosi vuodelta ja kerää nykyisin yli 200 osallistujaa.",
  },
  {
    year: 2008,
    title: "KylpyläVolley perinteeksi",
    body: "KylpyläVolley-tapahtuma vakiintui osaksi seuran kalenteria. Flamingo Spassa järjestettävä rantalentopalloturnaus ja yhteinen kylpylärellestys on jäsenten kovimpia suosikkeja vuodesta toiseen.",
  },
  {
    year: 2015,
    title: "Frisbeegolfjaosto perustetaan",
    body: "Disc golf / frisbeegolfjaosto perustettiin vastaamaan jäsenistön kasvavaan kiinnostukseen lajia kohtaan. Disc Golf Team Open -kilpailu on kasvanut yhdeksi seuran merkittävimmistä tapahtumista.",
  },
  {
    year: 2023,
    title: "Neljä aktiivista jaostoa",
    body: "Seura toimii aktiivisesti neljässä lajissa: lentopallo, jalkapallo, frisbeegolf ja suunnistus. Kalastusjaosto toimii epävirallisemmin. Jäsenmäärä on kasvanut tasaisesti ja ylittänyt jo 80 henkilöä.",
  },
];

// ─── Committee ────────────────────────────────────────────────────────────────

export type CommitteeMember = {
  id:      string;
  name:    string;
  role:    string;
  email:   string;
  phone?:  string;
  bio:     string;
};

export const COMMITTEE: CommitteeMember[] = [
  {
    id:    "c1",
    name:  "Juho Hasselgrén",
    role:  "Puheenjohtaja",
    email: "pj@raisulumous.fi",
    phone: "+358 40 123 4567",
    bio:   "Juho on toiminut seuran puheenjohtajana vuodesta 2022. Hän on ollut jäsen vuodesta 2015 ja pelaa aktiivisesti lentopalloa Raisu Lumous I -joukkueessa.",
  },
  {
    id:    "c2",
    name:  "Olli Nurmes",
    role:  "Sihteeri",
    email: "sihteeri@raisulumous.fi",
    phone: "+358 50 789 0123",
    bio:   "Olli hoitaa seuran kirjeenvaihdon, kokousmuistiot ja jäsenrekisterin. Hän on mukana myös disc golf -jaostossa.",
  },
  {
    id:    "c3",
    name:  "Kalle Heikkilä",
    role:  "Rahastonhoitaja",
    email: "raus.kirstunvartija@gmail.com",
    phone: "+358 44 678 9012",
    bio:   "Kalle vastaa seuran taloudesta, tilinpäätöksestä ja avustushakemuksista. Hän pelaa jalkapalloa seuran joukkueessa.",
  },
  {
    id:    "c4",
    name:  "Aaron Kiema",
    role:  "Lentopallovalmentaja",
    email: "lentopallo@raisulumous.fi",
    phone: "+358 44 234 5678",
    bio:   "Aaron johtaa lentopallojaoston toimintaa ja valmentaa edustusjoukkuetta. Hän on kansainvälinen pelaaja ja tuo arvokasta kokemusta seuran harjoitteluun.",
  },
  {
    id:    "c5",
    name:  "Erika Korhonen",
    role:  "Hallituksen jäsen",
    email: "hallitus@raisulumous.fi",
    phone: "+358 50 901 2345",
    bio:   "Erika vastaa suunnistusjaoston koordinoinnista ja on mukana seuran viestintätyöryhmässä.",
  },
];

// ─── Documents ────────────────────────────────────────────────────────────────

export type ClubDocument = {
  id:          string;
  title:       string;
  description: string;
  category:    "governance" | "safeguarding" | "finance" | "forms" | "other";
  fileSize:    string;
  fileType:    "pdf" | "docx" | "xlsx";
  uploadedAt:  string; // ISO date
  uploadedBy:  string;
  /** In a real app this would be a signed URL from your storage provider */
  downloadUrl: string;
};

export const DOCUMENTS: ClubDocument[] = [
  {
    id:          "d1",
    title:       "Seuran säännöt 2024",
    description: "Raisu Lumous ry:n voimassa olevat säännöt, hyväksytty vuosikokouksessa 2024.",
    category:    "governance",
    fileSize:    "138 KB",
    fileType:    "pdf",
    uploadedAt:  "2024-04-20",
    uploadedBy:  "Olli Nurmes",
    downloadUrl: "#",
  },
  {
    id:          "d2",
    title:       "Toimintasuunnitelma 2024/25",
    description: "Hallituksen hyväksymä toimintasuunnitelma kaudelle 2024/25. Sisältää tavoitteet lajeittain.",
    category:    "governance",
    fileSize:    "204 KB",
    fileType:    "pdf",
    uploadedAt:  "2024-09-01",
    uploadedBy:  "Juho Hasselgrén",
    downloadUrl: "#",
  },
  {
    id:          "d3",
    title:       "Lasten ja nuorten suojelupolitiikka",
    description: "Seuran lasten ja nuorten suojeluun liittyvät käytännöt. Pakollinen lukeminen kaikille valmentajille ja ohjaajille.",
    category:    "safeguarding",
    fileSize:    "195 KB",
    fileType:    "pdf",
    uploadedAt:  "2024-09-01",
    uploadedBy:  "Aaron Kiema",
    downloadUrl: "#",
  },
  {
    id:          "d4",
    title:       "Tilinpäätös 2023/24",
    description: "Tilintarkastettu tilinpäätös kaudelta 2023/24, esitetty vuosikokouksessa huhtikuussa 2024.",
    category:    "finance",
    fileSize:    "287 KB",
    fileType:    "pdf",
    uploadedAt:  "2024-04-28",
    uploadedBy:  "Kalle Heikkilä",
    downloadUrl: "#",
  },
  {
    id:          "d5",
    title:       "Jäsenmaksujen hinnoittelu 2024/25",
    description: "Voimassa olevat jäsenmaksuluokat: seniorit, juniorit, opiskelijat, perhe ja sosiaalijäsenet.",
    category:    "finance",
    fileSize:    "42 KB",
    fileType:    "pdf",
    uploadedAt:  "2024-09-01",
    uploadedBy:  "Kalle Heikkilä",
    downloadUrl: "#",
  },
  {
    id:          "d6",
    title:       "Juniorijäsenen liittymislomake",
    description: "Huoltajan täytettävä suostumus- ja terveyslomake alle 18-vuotiaille jäsenille.",
    category:    "forms",
    fileSize:    "68 KB",
    fileType:    "pdf",
    uploadedAt:  "2024-09-01",
    uploadedBy:  "Aaron Kiema",
    downloadUrl: "#",
  },
  {
    id:          "d7",
    title:       "Kulukorvauslomake",
    description: "Käytä tätä lomaketta kulukorvausvaatimusten lähettämiseen rahastonhoitajalle. Liitä kuitit mukaan.",
    category:    "forms",
    fileSize:    "44 KB",
    fileType:    "docx",
    uploadedAt:  "2024-09-01",
    uploadedBy:  "Kalle Heikkilä",
    downloadUrl: "#",
  },
  {
    id:          "d8",
    title:       "TeräsSika MM-kilpailuohje 2025",
    description: "Kilpailuohje TeräsSika MM-kilpailuihin 2025. Sisältää lajit, pisteytyksen ja aikataulun.",
    category:    "other",
    fileSize:    "156 KB",
    fileType:    "pdf",
    uploadedAt:  "2025-02-01",
    uploadedBy:  "Juho Hasselgrén",
    downloadUrl: "#",
  },
];

// ─── Club contact info ────────────────────────────────────────────────────────

export const CLUB_INFO = {
  name:        "Raisu Lumous ry",
  tagline:     "Varsin liikuttavaa toimintaa jo vuodesta 1983",
  address:     "Vantaa, Finland",
  email:       "raisu.lumous@gmail.com",
  phone:       "",
  website:     "https://raisulumous.sporttisaitti.com",
  social: {
    twitter:   "",
    instagram: "",
    facebook:  "",
  },
};