import { Election, Candidate, ActivityVoteLog, User, Channel, ChatMessage } from '../types';

export const DEFAULT_AVATAR = '/assets/default-avatar.svg';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin',
    name: 'Administratori i Platformës',
    email: 'admin@qeveria.al',
    role: 'admin',
    city: 'Tiranë',
    profession: 'Kryeadministrator Zgjedhor',
    avatar: DEFAULT_AVATAR,
    status: 'active',
    registeredAt: '2026-10-01'
  }
];

export const INITIAL_ELECTIONS: Election[] = [
  {
    id: 'el-kryeministria',
    title: 'Kabineti i Kryeministrit',
    shortDescription: 'Zgjedhja e lidershipit dhe ekipit kryesor ekzekutiv për drejtimin e Shqipërisë së Re.',
    fullDescription: 'Pozicioni kryesor ekzekutiv për drejtimin e reformave strategjike, zhvillimin ekonomik dhe integrimin evropian.',
    category: 'Kabineti i Kryeministrit',
    status: 'active',
    startDate: '2026-11-01',
    endDate: '2026-12-31',
    allowPublicNomination: true,
    totalVotes: 0,
    rules: [
      '1 votë për çdo qytetar të verifikuar në këtë kategori.',
      'Kandidatët paraqesin vizionin dhe planin kombëtar qeverisës.',
      'Transparencë e plotë në kohë reale mbi çdo votë.'
    ],
    badgeColor: 'bg-red-600'
  },
  {
    id: 'el-parlamenti',
    title: 'Parlamenti',
    shortDescription: 'Përfaqësimi i drejtpërdrejtë legjislativ i qytetarëve nga ekspertë e profesionistë me integritet.',
    fullDescription: 'Përzgjedhja e deputetëve dhe ligjvënësve qytetarë për miratimin e ligjeve transparente dhe mbikëqyrjen demokratike.',
    category: 'Parlamenti',
    status: 'active',
    startDate: '2026-11-01',
    endDate: '2026-12-31',
    allowPublicNomination: true,
    totalVotes: 0,
    rules: [
      '1 votë për çdo qytetar të verifikuar në këtë kategori.',
      'Hapur për kandidatura nga të gjitha qarqet dhe diaspora.',
      'Verifikim automatik me dëshmi digjitale unike.'
    ],
    badgeColor: 'bg-amber-600'
  },
  {
    id: 'el-ministrat',
    title: 'Kabineti i Ministrave',
    shortDescription: 'Përzgjedhja e ministrave për sektorët kyç: financa, drejtësi, inovacion, arsim e shëndetësi.',
    fullDescription: 'Drejtimi i dikastereve kryesore shtetërore me ekspertë të dëshmuar dhe plane konkrete zhvillimi.',
    category: 'Kabineti i Ministrave',
    status: 'active',
    startDate: '2026-11-01',
    endDate: '2026-12-31',
    allowPublicNomination: true,
    totalVotes: 0,
    rules: [
      '1 votë për çdo qytetar të verifikuar në këtë kategori.',
      'Kandidatët duhet të kenë eksperiencë të provuar sektoriale.',
      'Vlerësim i bazuar në integritet profesional dhe meritë.'
    ],
    badgeColor: 'bg-blue-600'
  },
  {
    id: 'el-bashkia',
    title: 'Kabineti i Bashkisë',
    shortDescription: 'Qeverisja vendore, kryebashkiakët dhe këshilltarët më pranë komunitetit qytetar.',
    fullDescription: 'Planifikimi urban lokal, shërbimet publike vendore, mjedisi dhe menaxhimi i qëndrueshëm i bashkive.',
    category: 'Kabineti i Bashkisë',
    status: 'active',
    startDate: '2026-11-01',
    endDate: '2026-12-31',
    allowPublicNomination: true,
    totalVotes: 0,
    rules: [
      '1 votë për çdo qytetar të verifikuar në këtë kategori.',
      'Fokus në zgjidhjet konkrete për qytetet dhe komunitetet.',
      'Raportim periodik dhe llogaridhënie e drejtpërdrejtë.'
    ],
    badgeColor: 'bg-emerald-600'
  }
];

export const INITIAL_CANDIDATES: Candidate[] = [];

export const INITIAL_CHANNELS: Channel[] = [
  {
    id: 'c-kuvendi',
    name: 'kuvendi-qytetar',
    type: 'text',
    category: 'KANALE TEKSTI',
    description: 'Biseda kryesore e komunitetit mbi zgjedhjet dhe propozimet qytetare.',
    topic: 'Diskutim i hapur për Shqipërinë e Re dhe të ardhmen e vendit.',
    activeUsersCount: 0
  },
  {
    id: 'c-debatet',
    name: 'debatet-e-kandidateve',
    type: 'text',
    category: 'KANALE TEKSTI',
    description: 'Kandidatët shpalosin idetë dhe përgjigjen pyetjeve të qytetarëve.',
    topic: 'Kandidatët zyrtarë përgjigjen për programin dhe eksperiencat e tyre.',
    activeUsersCount: 0
  },
  {
    id: 'c-programi',
    name: 'propozime-politikash',
    type: 'text',
    category: 'KANALE TEKSTI',
    description: 'Ide konkrete për ekonominë, arsimin, shëndetësinë dhe teknologjinë.',
    topic: 'Parashtroni idetë tuaja për reformat e nevojshme.',
    activeUsersCount: 0
  },
  {
    id: 'v-debati-live',
    name: 'Salla e Debatit Publik',
    type: 'voice',
    category: 'DHOMA ME ZË (VOICE)',
    description: 'Dhomë zëri live me mikrofon ku kandidatët dhe qytetarët debatojnë në kohë reale.',
    topic: 'Flasin kandidatët dhe qytetarët me radhë.',
    activeUsersCount: 0
  },
  {
    id: 'v-foltorja',
    name: 'Foltorja e Hapur Qytetare',
    type: 'voice',
    category: 'DHOMA ME ZË (VOICE)',
    description: 'Mikrofon i hapur për çdo qytetar për të shprehur shqetësimet dhe prioritetet.',
    topic: 'Mikrofon i hapur qytetar.',
    activeUsersCount: 0
  },
  {
    id: 'v-ekspertet',
    name: 'Dhoma e Ekspertëve & Politikave',
    type: 'voice',
    category: 'DHOMA ME ZË (VOICE)',
    description: 'Diskutim i thelluar profesional me arkitektë, inxhinierë, mjekë dhe juristë.',
    topic: 'Përqendruar në zbatueshmëri teknike.',
    activeUsersCount: 0
  }
];

export const INITIAL_MESSAGES: ChatMessage[] = [];

export const INITIAL_ACTIVITY_LOGS: ActivityVoteLog[] = [];
