<!-- Code-editor illustration for projects without a screenshot. Fixed palette: reads the same in both themes. -->
<template>
  <svg
    viewBox="0 0 560 440"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    class="absolute inset-0 size-full"
  >
    <rect width="560" height="440" fill="#1C1916" />
    <circle cx="470" cy="80" r="120" fill="#FF7A1A" opacity=".12" />
    <rect x="70" y="70" width="420" height="300" rx="16" fill="#262220" stroke="#3A3532" />
    <rect x="70" y="70" width="420" height="40" rx="16" fill="#2E2926" />
    <rect x="70" y="94" width="420" height="16" fill="#2E2926" />
    <circle cx="96" cy="90" r="6" fill="#FF7A1A" />
    <circle cx="116" cy="90" r="6" fill="#5A534D" />
    <circle cx="136" cy="90" r="6" fill="#5A534D" />
    <rect x="170" y="82" width="90" height="16" rx="5" fill="#3A3532" />
    <g fill="#5A534D">
      <rect v-for="i in 8" :key="i" x="94" :y="108 + i * 28" width="12" height="8" rx="2" />
    </g>
    <rect x="126" y="134" width="70" height="12" rx="6" fill="#FF7A1A" />
    <rect x="204" y="134" width="120" height="12" rx="6" fill="#D8D2CA" />
    <rect x="146" y="162" width="54" height="12" rx="6" fill="#FFA466" />
    <rect x="208" y="162" width="160" height="12" rx="6" fill="#8A8178" />
    <rect x="166" y="190" width="110" height="12" rx="6" fill="#D8D2CA" />
    <rect x="284" y="190" width="70" height="12" rx="6" fill="#FF7A1A" />
    <rect x="166" y="218" width="190" height="12" rx="6" fill="#8A8178" />
    <rect x="146" y="246" width="24" height="12" rx="6" fill="#D8D2CA" />
    <rect x="146" y="274" width="64" height="12" rx="6" fill="#FFA466" />
    <rect x="218" y="274" width="96" height="12" rx="6" fill="#D8D2CA" />
    <rect x="126" y="302" width="24" height="12" rx="6" fill="#D8D2CA" />
    <rect x="126" y="330" width="8" height="16" fill="#FF7A1A" />
    <circle cx="470" cy="350" r="44" fill="#FF7A1A" />
    <path
      d="M456 336l-14 14 14 14M484 336l14 14-14 14M475 330l-10 40"
      fill="none"
      stroke="#141210"
      stroke-width="5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
