// The privacy notice, in English and Malay. Malaysia's Personal Data Protection
// Act 2010 (section 7) asks for both, so change the two together.
import { careerEmail } from './careersContent';
import { outlets } from './siteData';

export type PrivacySection = {
  /** Anchor, shared by both languages. The Malay one gets a "-bm" ending. */
  id: string;
  heading: string;
  paragraphs?: readonly string[];
  items?: readonly { lead?: string; text: string }[];
  /** Adds the Privacy choices button after the section. */
  choices?: boolean;
};

export type PrivacyNotice = {
  lang: 'en-MY' | 'ms-MY';
  heading: string;
  updated: string;
  intro: string;
  choicesLabel: string;
  sections: readonly PrivacySection[];
};

const phone = outlets.kiaraBay.phone;
const address = `${outlets.kiaraBay.streetAddress}, ${outlets.kiaraBay.addressLocality}, ${outlets.kiaraBay.postcode} Kuala Lumpur`;

export const privacyNotices: readonly PrivacyNotice[] = [
  {
    lang: 'en-MY',
    heading: 'Privacy notice',
    updated: 'Last updated 30 December 2026',
    intro:
      'This notice covers joydimsum.com and the bookings, orders and job applications you send us from it. It says what we collect, why, who sees it and what you can ask us to do.',
    choicesLabel: 'Privacy choices',
    sections: [
      {
        id: 'collect',
        heading: 'What we collect',
        paragraphs: ['Most of it comes straight from you, when you message us.'],
        items: [
          {
            lead: 'Table bookings:',
            text: 'your name, date, time, number of guests and occasion, plus your email and notes if you add them.',
          },
          {
            lead: 'Orders:',
            text: 'what you order and when you want it, plus your name and kitchen notes if you add them.',
          },
          {
            lead: 'Job applications:',
            text: 'what you send us by WhatsApp or email, such as your name, contact number and work experience.',
          },
          {
            lead: 'WhatsApp:',
            text: 'your phone number and WhatsApp profile, because that is how the message reaches us.',
          },
          {
            lead: 'Visits to this website, only if you say yes:',
            text: 'the pages you look at, the buttons you tap, how you found us, your rough location, and your device and browser.',
          },
        ],
      },
      {
        id: 'use',
        heading: 'What we use it for',
        items: [
          { text: 'To confirm and prepare your booking or order, and to reply to you.' },
          { text: 'To consider your job application and contact you about it.' },
          { text: 'If you say yes to visit counting, to see which pages and ads work.' },
        ],
      },
      {
        id: 'required',
        heading: 'Do you have to give it?',
        paragraphs: [
          'A booking needs a name, date, time, number of guests and occasion. Without them we cannot hold a table for you. An email and notes are optional.',
          'Visit counting is always optional. The website works the same if you say no.',
        ],
      },
      {
        id: 'share',
        heading: 'Who else handles it',
        items: [
          { lead: 'Our team', text: 'at JOY Dim Sum, to look after your booking, order or application.' },
          { lead: 'WhatsApp', text: 'carries the messages you send us, and Google hosts our email.' },
          { lead: 'GitHub', text: 'hosts this website, so it sees your IP address when a page loads.' },
          {
            lead: 'Instagram',
            text: 'supplies the posts on our homepage, so it sees your IP address and browser when they load. It may set its own cookies.',
          },
          { lead: 'Google and TikTok', text: 'count visits, only if you say yes.' },
        ],
        paragraphs: [
          'Some of these companies handle data outside Malaysia. We may also hand over data if the law requires it.',
        ],
      },
      {
        id: 'cookies',
        heading: 'Cookies and visit counting',
        paragraphs: [
          'Nothing from Google Analytics or TikTok loads until you say yes. If you do, they set their own cookies to tell a new visit from a returning one and to measure our ads. Google’s start with _ga or _gcl, and TikTok’s mostly start with _tt. Some last up to two years.',
          'Say no and they are never loaded. You can change your mind any time. We ask again after a year.',
          'Your browser also remembers a few things for you on this website: your answer about visit counting, your unfinished order with the name on it, and your language on the careers page. You can clear these in your browser settings.',
        ],
        choices: true,
      },
      {
        id: 'keep',
        heading: 'How long we keep it',
        paragraphs: [
          'We keep messages for as long as we need them for your booking, order or application, or for as long as the law requires. You can ask us to delete them sooner.',
        ],
      },
      {
        id: 'rights',
        heading: 'What you can ask for',
        paragraphs: [
          'You can ask to see the personal data we hold about you, correct it, limit how we use it, or withdraw your consent. If you withdraw consent for something we need, such as the name on a booking, we may not be able to go ahead with it.',
        ],
      },
      {
        id: 'contact',
        heading: 'Contact us',
        paragraphs: [
          `WhatsApp ${phone} or email ${careerEmail}. You can also find us at JOY Dim Sum, ${address}.`,
          'If this notice changes, the new version goes on this page with a new date.',
        ],
      },
    ],
  },
  {
    lang: 'ms-MY',
    heading: 'Notis privasi',
    updated: 'Kemas kini terakhir 30 Disember 2026',
    intro:
      'Notis ini meliputi joydimsum.com serta tempahan, pesanan dan permohonan kerja yang anda hantar kepada kami melalui laman web ini. Ia menerangkan data yang kami kumpul, sebabnya, siapa yang melihatnya dan apa yang boleh anda minta daripada kami.',
    choicesLabel: 'Pilihan privasi',
    sections: [
      {
        id: 'collect',
        heading: 'Data yang kami kumpul',
        paragraphs: ['Kebanyakannya datang terus daripada anda, apabila anda menghantar mesej kepada kami.'],
        items: [
          {
            lead: 'Tempahan meja:',
            text: 'nama, tarikh, masa, bilangan tetamu dan jenis majlis, serta e-mel dan nota jika anda mengisinya.',
          },
          {
            lead: 'Pesanan:',
            text: 'makanan yang dipesan dan masa yang anda mahu, serta nama dan nota untuk dapur jika anda mengisinya.',
          },
          {
            lead: 'Permohonan kerja:',
            text: 'maklumat yang anda hantar melalui WhatsApp atau e-mel, seperti nama, nombor telefon dan pengalaman kerja.',
          },
          {
            lead: 'WhatsApp:',
            text: 'nombor telefon dan profil WhatsApp anda, kerana mesej anda sampai kepada kami melalui WhatsApp.',
          },
          {
            lead: 'Lawatan ke laman web ini, hanya jika anda bersetuju:',
            text: 'halaman yang anda lihat, butang yang anda tekan, cara anda menemui kami, lokasi anggaran, serta peranti dan pelayar anda.',
          },
        ],
      },
      {
        id: 'use',
        heading: 'Tujuan kami menggunakannya',
        items: [
          { text: 'Untuk mengesahkan dan menyediakan tempahan atau pesanan anda, dan membalas mesej anda.' },
          { text: 'Untuk menilai permohonan kerja anda dan menghubungi anda mengenainya.' },
          { text: 'Jika anda bersetuju lawatan anda dikira, untuk melihat halaman dan iklan yang berkesan.' },
        ],
      },
      {
        id: 'required',
        heading: 'Adakah anda wajib memberikannya?',
        paragraphs: [
          'Tempahan memerlukan nama, tarikh, masa, bilangan tetamu dan jenis majlis. Tanpa maklumat ini, kami tidak dapat menyimpan meja untuk anda. E-mel dan nota adalah pilihan.',
          'Kiraan lawatan sentiasa menjadi pilihan anda. Laman web ini berfungsi seperti biasa jika anda tidak bersetuju.',
        ],
      },
      {
        id: 'share',
        heading: 'Pihak lain yang mengendalikannya',
        items: [
          { lead: 'Pasukan kami', text: 'di JOY Dim Sum, untuk menguruskan tempahan, pesanan atau permohonan anda.' },
          { lead: 'WhatsApp', text: 'menghantar mesej anda kepada kami, dan Google mengehos e-mel kami.' },
          { lead: 'GitHub', text: 'mengehos laman web ini, jadi ia melihat alamat IP anda apabila halaman dibuka.' },
          {
            lead: 'Instagram',
            text: 'membekalkan hantaran di halaman utama kami, jadi ia melihat alamat IP dan pelayar anda apabila hantaran dimuatkan. Ia mungkin menetapkan kukinya sendiri.',
          },
          { lead: 'Google dan TikTok', text: 'mengira lawatan, hanya jika anda bersetuju.' },
        ],
        paragraphs: [
          'Sesetengah syarikat ini mengendalikan data di luar Malaysia. Kami juga mungkin menyerahkan data jika dikehendaki oleh undang-undang.',
        ],
      },
      {
        id: 'cookies',
        heading: 'Kuki dan kiraan lawatan',
        paragraphs: [
          'Google Analytics dan TikTok tidak dimuatkan sehingga anda bersetuju. Jika anda bersetuju, mereka menetapkan kuki sendiri untuk membezakan lawatan baharu daripada lawatan berulang dan untuk mengukur iklan kami. Kuki Google bermula dengan _ga atau _gcl, dan kebanyakan kuki TikTok bermula dengan _tt. Ada yang disimpan sehingga dua tahun.',
          'Jika anda tidak bersetuju, kedua-duanya tidak akan dimuatkan. Anda boleh mengubah fikiran pada bila-bila masa. Kami akan bertanya semula selepas setahun.',
          'Pelayar anda juga mengingati beberapa perkara di laman web ini: jawapan anda tentang kiraan lawatan, pesanan yang belum dihantar berserta nama padanya, dan pilihan bahasa di halaman kerjaya. Anda boleh memadamkannya dalam tetapan pelayar.',
        ],
        choices: true,
      },
      {
        id: 'keep',
        heading: 'Tempoh kami menyimpannya',
        paragraphs: [
          'Kami menyimpan mesej selagi diperlukan untuk tempahan, pesanan atau permohonan anda, atau selagi dikehendaki oleh undang-undang. Anda boleh meminta kami memadamkannya lebih awal.',
        ],
      },
      {
        id: 'rights',
        heading: 'Perkara yang boleh anda minta',
        paragraphs: [
          'Anda boleh meminta untuk melihat data peribadi anda yang kami simpan, membetulkannya, mengehadkan penggunaannya, atau menarik balik persetujuan anda. Jika anda menarik balik persetujuan bagi maklumat yang kami perlukan, seperti nama untuk tempahan, kami mungkin tidak dapat meneruskannya.',
        ],
      },
      {
        id: 'contact',
        heading: 'Hubungi kami',
        paragraphs: [
          `WhatsApp ${phone} atau e-mel ${careerEmail}. Anda juga boleh datang ke JOY Dim Sum, ${address}.`,
          'Jika notis ini berubah, versi baharu akan dipaparkan di halaman ini dengan tarikh baharu.',
        ],
      },
    ],
  },
];
