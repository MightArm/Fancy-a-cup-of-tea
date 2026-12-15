export function TeaIllustration() {
  return (
    <svg
      viewBox="0 0 560 620"
      role="img"
      aria-labelledby="hero-art-title"
      className="h-auto w-full overflow-visible"
    >
      <title id="hero-art-title">یک فنجان چای بخاردار کنار یک کتاب باز، زیر طاقی گرم</title>
      <defs>
        <clipPath id="hero-arch">
          <path d="M64 596V258C64 154 140 88 280 52c140 36 216 102 216 206v338Z" />
        </clipPath>
        <linearGradient id="hero-table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8DCCB" />
          <stop offset="1" stopColor="#DED0BB" />
        </linearGradient>
        <linearGradient id="hero-cup" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDF8" />
          <stop offset="1" stopColor="#F1E7D8" />
        </linearGradient>
        <linearGradient id="hero-tea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B77B4D" />
          <stop offset="1" stopColor="#8F5732" />
        </linearGradient>
        <clipPath id="hero-cup-clip">
          <path d="M350 360C375 348 417 348 442 360l-10 72c-3 17-16 29-33 29h-6c-17 0-30-12-33-29Z" />
          {/* <path d="M350 350H442L432 432c-3 17-16 29-33 29h-6c-17 0-30-12-33-29H350Z"
          /> */}
          {/* <path d="M350 360h92l-10 72c-3 17-16 29-33 29h-6c-17 0-30-12-33-29Z"
          /> */}
        </clipPath>
      </defs>

      {/* Arch panel */}
      <path
        d="M64 596V258C64 154 140 88 280 52c140 36 216 102 216 206v338Z"
        fill="#EEE5D8"
      />
      <path
        d="M78 596V260C78 164 150 100 280 66c130 34 202 98 202 194v336"
        fill="none"
        stroke="#DED3C4"
        strokeWidth="1.4"
      />
      <path
        d="M64 596V258C64 154 140 88 280 52c140 36 216 102 216 206v338Z"
        fill="none"
        stroke="#D5C6B3"
        strokeWidth="1.6"
      />

      <g clipPath="url(#hero-arch)">
        {/* Warm light behind the table */}
        <circle cx="280" cy="206" r="94" fill="#E6D9C7" opacity="0.95" />
        <circle
          cx="280"
          cy="206"
          r="63"
          fill="none"
          stroke="#A66D43"
          strokeOpacity="0.2"
          strokeWidth="1.2"
        />
        <path
          d="M280 112v36M280 264v36M186 206h36M338 206h36"
          stroke="#A66D43"
          strokeOpacity="0.16"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Kettle — appears only during the scroll sequence */}
        <g className="hero-kettle">
          <path
            d="M407 249c0-22 18-38 42-38s42 16 42 38v17c0 22-18 36-42 36s-42-14-42-36Z"
            // d="M398 249c0-22 18-38 42-38s42 16 42 38v17c0 22-18 36-42 36s-42-14-42-36Z"
            fill="#87917A"
            stroke="#7C4A2A"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Body highlight */}
          <path
            d="M417 248c10-14 25-21 32-21s22 7 32 21"
            // d="M408 248c10-14 25-21 32-21s22 7 32 21"
            fill="none"
            stroke="#A9B09C"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Lid */}
          <ellipse
            cx="449"
            cy="211"
            rx="22"
            ry="4.2"
            fill="#A9B09C"
            stroke="#7C4A2A"
            strokeWidth="1.5"
          />
          {/* //handle */}
          <circle cx="449" cy="203" r="3" fill="#7C4A2A" />
          {/* <circle cx="440" cy="203" r="3" fill="#7C4A2A" /> */}
          <path 
          // handle
            d="M483 240c14-2 22 11 17 23-4 7-10 11-17 11"
            // d="M474 240c14-2 22 11 17 23-4 7-10 11-17 11"
            fill="none"
            stroke="#7C4A2A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M413 249 393 225 389 230 413 260Z"
            // idk - top right - bottom left - bottm right
            // d="M404 249 384 297 391 301 414 256Z"
            // d="M404 249 C398 262 391 283 386 297 L392 300 C398 280 408 260 414 255 Z"
            // d="M408.6 250.4 L381.5 294.3 L386.7 299.3 L417.2 259 Z"
            fill="#87917A"
            stroke="#7C4A2A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* <path
            d="M407 254 390 294"
            // d="M407 254 390 294"
            fill="none"
            stroke="#A9B09C"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.6"
          /> */}
        </g>
        <path
          className="hero-pour"
          d="M377 232 375 654"
          // d="M388 300 394 654"
          fill="none"
          stroke="#A66D43"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Table */}
        <path d="M36 492h488v104H36Z" fill="url(#hero-table)" />
        <path d="M36 492h488" stroke="#A66D43" strokeWidth="1.5" strokeOpacity="0.55" />
        <path
          d="M86 520h104M382 536h94M122 558h70"
          stroke="#A66D43"
          strokeOpacity="0.13"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* A soft shadow under the book and cup */}
        <ellipse cx="280" cy="565" rx="195" ry="17" fill="#7C4A2A" opacity="0.08" />
        <ellipse cx="398" cy="486" rx="85" ry="12" fill="#7C4A2A" opacity="0.08" />

        {/* Saucer */}
        <ellipse
          cx="397"
          cy="469"
          rx="73"
          ry="14"
          fill="#FFFDF8"
          stroke="#7C4A2A"
          strokeWidth="1.6"
        />
        <ellipse
          cx="397"
          cy="468"
          rx="52"
          ry="8.5"
          fill="none"
          stroke="#C8B49C"
          strokeWidth="1.2"
        />

        {/* Cup — glass body so the tea level is visible */}
        <g clipPath="url(#hero-cup-clip)">
          <g className="hero-tea">
            <rect x="342" y="360" width="108" height="116" fill="url(#hero-tea)" />
            <ellipse cx="396" cy="360" rx="43" ry="8.8" fill="#9C6238" />
            <ellipse cx="396" cy="360" rx="36.5" ry="6.2" fill="#83502E" />
            <path
              d="M372 358c12-4 36-4 48 0"
              fill="none"
              stroke="#D6A276"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeOpacity="0.8"
            />
          </g>
        </g>
        <path
          d="M442 360l-10 72c-3 17-16 29-33 29h-6c-17 0-30-12-33-29L350 360"
          // d="M350 360h92l-10 72c-3 17-16 29-33 29h-6c-17 0-30-12-33-29Z"
          fill="url(#hero-cup)"
          fillOpacity="0.1"
          stroke="#7C4A2A"
          strokeWidth="1.8"
        />
        {/* why */}
        <path
          transform="rotate(10 440 378)"
          d="M440 378c32-5 33 36 2 39"
          fill="none"
          stroke="#7C4A2A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M355 407c25 8 59 8 84 0"
          fill="none"
          stroke="#87917A"
          strokeWidth="1.3"
          strokeOpacity="0.8"
          strokeLinecap="round"
        />
        <path
          d="M360 374c-2 22 3 42 11 55"
          fill="none"
          stroke="#FFFDF8"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.45"
        />
        <ellipse
          cx="396"
          cy="360"
          rx="46"
          ry="9.5"
          fill="#F4E9D9"
          fillOpacity="0"
          stroke="#7C4A2A"
          strokeWidth="1.8"
        />
        <ellipse
          cx="396"
          cy="360"
          rx="41.5"
          ry="8"
          fill="none"
          stroke="#C8B49C"
          strokeWidth="1"
          opacity="0.7"
        />
        <g clipPath="url(#hero-cup-clip)">
          <ellipse
            className="hero-pour-splash"
            cx="396"
            cy="360"
            rx="15"
            ry="2.7"
            fill="none"
            stroke="#C58D5F"
            strokeWidth="1.1"
          />
        </g>

        {/* Steam */}
        <g className="hero-steam" fill="none" stroke="#A66D43" strokeWidth="2.2" strokeLinecap="round">
          <path className="steam-path" d="M370 344c-12-22 12-34 0-60" opacity="0.5" />
          <path className="steam-path" d="M396 344c-12-26 12-38 0-66" opacity="0.4" />
          <path className="steam-path" d="M422 344c-12-22 12-34 0-56" opacity="0.35" />
        </g>

        {/* Book, slightly in front of the saucer */}
        <path
          d="M110 498c57-30 126-30 170-8v68c-44-22-113-22-170 8Z"
          fill="#EFE4D3"
          stroke="#7C4A2A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M450 498c-57-30-126-30-170-8v68c44-22 113-22 170 8Z"
          fill="#EFE4D3"
          stroke="#7C4A2A"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M112 492c58-30 126-30 168-8v68c-42-22-110-22-168 8Z"
          fill="#FFFDF8"
          stroke="#7C4A2A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M448 492c-58-30-126-30-168-8v68c42-22 110-22 168 8Z"
          fill="#FFFDF8"
          stroke="#7C4A2A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M280 484v68" stroke="#7C4A2A" strokeWidth="2" strokeLinecap="round" />

        <g fill="none" stroke="#CDBBA6" strokeWidth="1.2" strokeLinecap="round">
          <path d="M136 505c34-13 72-16 108-9" />
          <path d="M136 521c34-13 72-16 108-9" />
          <path d="M136 537c34-13 72-16 108-9" />
          <path d="M424 505c-34-13-72-16-108-9" />
          <path d="M424 521c-34-13-72-16-108-9" />
          <path d="M424 537c-34-13-72-16-108-9" />
        </g>

        {/* Bookmark */}
        <path d="M304 478v44l-10-8-10 8v-43" fill="#A66D43" opacity="0.9" />
      </g>

      {/* A few tiny paper fibres, kept close to the frame */}
      <g fill="#A66D43" opacity="0.18">
        <circle cx="96" cy="330" r="1.4" />
        <circle cx="466" cy="286" r="1.1" />
        <circle cx="438" cy="554" r="1.3" />
      </g>
    </svg>
  );
}
