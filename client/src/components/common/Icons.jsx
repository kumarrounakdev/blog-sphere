const S = ({ size = '1em', children, filled = false, ...rest }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    {...rest}
  >
    {children}
  </svg>
);

export const IconEye = (p) => (
  <S {...p}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </S>
);

export const IconHeart = (p) => (
  <S {...p}>
    <path d="M12 20.3 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9A4.6 4.6 0 0 1 19.4 13Z" />
  </S>
);

export const IconHeartFilled = (p) => (
  <S {...p} filled>
    <path d="M12 20.3 4.6 13a4.6 4.6 0 0 1 6.5-6.5l.9.9.9-.9A4.6 4.6 0 0 1 19.4 13Z" />
  </S>
);

export const IconBookmark = (p) => (
  <S {...p}>
    <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.4L5 21V4.5a1 1 0 0 1 1-1Z" />
  </S>
);

export const IconBookmarkFilled = (p) => (
  <S {...p} filled>
    <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.4L5 21V4.5a1 1 0 0 1 1-1Z" />
  </S>
);

export const IconSearch = (p) => (
  <S {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.6-3.6" />
  </S>
);

export const IconPen = (p) => (
  <S {...p}>
    <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17Z" />
    <path d="m14.5 5.5 4 4" />
  </S>
);

export const IconArrowRight = (p) => (
  <S {...p}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </S>
);

export const IconArrowLeft = (p) => (
  <S {...p}>
    <path d="M20 12H5" />
    <path d="m11 18-6-6 6-6" />
  </S>
);

export const IconSun = (p) => (
  <S {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
  </S>
);

export const IconMoon = (p) => (
  <S {...p}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </S>
);

export const IconMenu = (p) => (
  <S {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </S>
);

export const IconClose = (p) => (
  <S {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </S>
);

export const IconMail = (p) => (
  <S {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 6.5 8.5 6 8.5-6" />
  </S>
);

export const IconUsers = (p) => (
  <S {...p}>
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20a6 6 0 0 1 12 0" />
    <path d="M16.5 5.4a3.2 3.2 0 0 1 0 5.6M17.5 14.2A6 6 0 0 1 21 20" />
  </S>
);

export const IconComment = (p) => (
  <S {...p}>
    <path d="M20 15.5a2.5 2.5 0 0 1-2.5 2.5H8l-4 3V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5Z" />
  </S>
);

export const IconChart = (p) => (
  <S {...p}>
    <path d="M4 20V4" />
    <path d="M4 20h16" />
    <path d="M8 16v-5M12.5 16V7M17 16v-8" />
  </S>
);

export const IconFile = (p) => (
  <S {...p}>
    <path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7Z" />
    <path d="M14 3v4h4" />
    <path d="M9 13h6M9 17h4" />
  </S>
);

export const IconTag = (p) => (
  <S {...p}>
    <path d="M3.5 12.3V5a1.5 1.5 0 0 1 1.5-1.5h7.3a1.5 1.5 0 0 1 1 .4l7 7a1.5 1.5 0 0 1 0 2.2l-6.2 6.2a1.5 1.5 0 0 1-2.2 0l-7-7a1.5 1.5 0 0 1-.4-1Z" />
    <circle cx="8" cy="8" r="1.4" />
  </S>
);

export const IconFlag = (p) => (
  <S {...p}>
    <path d="M5 21V4" />
    <path d="M5 4.5h9.5l-1.2 3 1.2 3H5" />
  </S>
);

export const IconShield = (p) => (
  <S {...p}>
    <path d="M12 3 5 5.8v5.4c0 4.3 2.9 7.6 7 9.8 4.1-2.2 7-5.5 7-9.8V5.8Z" />
    <path d="m9 12 2 2 4-4" />
  </S>
);

export const IconAlert = (p) => (
  <S {...p}>
    <path d="M12 3.5 21 19H3Z" />
    <path d="M12 9.5v4" />
    <circle cx="12" cy="16.4" r="0.6" fill="currentColor" stroke="none" />
  </S>
);

export const IconCheck = (p) => (
  <S {...p}>
    <path d="m4 12.5 5 5L20 6.5" />
  </S>
);

export const IconInbox = (p) => (
  <S {...p}>
    <path d="M3.5 13.5 6 5h12l2.5 8.5V18a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1Z" />
    <path d="M3.5 13.5H8l1 2h6l1-2h4.5" />
  </S>
);

export const IconUpload = (p) => (
  <S {...p}>
    <path d="M12 16V4" />
    <path d="m7.5 8.5 4.5-4.5 4.5 4.5" />
    <path d="M4 16v2.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16" />
  </S>
);

export const IconLink = (p) => (
  <S {...p}>
    <path d="M10 13.5a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1.2 1.2" />
    <path d="M14 10.5a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1.2-1.2" />
  </S>
);

export const IconUser = (p) => (
  <S {...p}>
    <circle cx="12" cy="8.5" r="3.6" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </S>
);

export const IconGrid = (p) => (
  <S {...p}>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.2" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" />
  </S>
);

export const IconBook = (p) => (
  <S {...p}>
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H19v16H5.5A1.5 1.5 0 0 0 4 21.5Z" />
    <path d="M4 18.5A1.5 1.5 0 0 1 5.5 17H19" />
  </S>
);

export const IconSpark = (p) => (
  <S {...p}>
    <path d="M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18l-1.8-5.4L4.7 10.8 10.2 9Z" />
  </S>
);

export const IconPlus = (p) => (
  <S {...p}>
    <path d="M12 5v14M5 12h14" />
  </S>
);

export const IconTrash = (p) => (
  <S {...p}>
    <path d="M4 7h16" />
    <path d="M9 7V5h6v2" />
    <path d="M6 7l1 13h10l1-13" />
  </S>
);

export const IconExternal = (p) => (
  <S {...p}>
    <path d="M14 4h6v6" />
    <path d="M20 4 11 13" />
    <path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" />
  </S>
);
