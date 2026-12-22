// Clickable runs through the real Figma screens. Hotspots: [x, y, w, h, to, label] in % of the screen.
export const PROTO: Record<string, any> = {
 "flame": {
  "kind": "phone",
  "bg": "linear-gradient(180deg,#FFF1EA,#FFDCCD)",
  "screens": [
   {
    "id": "home",
    "name": "Flame AI",
    "src": "/img/play/fa1.webp",
    "hot": [
     [
      3,
      92,
      20,
      7,
      "home",
      "Home"
     ],
     [
      26,
      92,
      22,
      7,
      "launch",
      "Launch"
     ],
     [
      52,
      92,
      20,
      7,
      "fans",
      "Fans"
     ],
     [
      77,
      92,
      20,
      7,
      "stickers",
      "Stickers"
     ],
     [
      21,
      53.5,
      54,
      4,
      "launch",
      "Pick a ticker"
     ],
     [
      82,
      83,
      16,
      5,
      "launch",
      "Send"
     ]
    ]
   },
   {
    "id": "launch",
    "name": "Launch a token",
    "src": "/img/play/fa2.webp",
    "hot": [
     [
      4,
      6.5,
      12,
      5,
      "home",
      "Back"
     ],
     [
      4,
      88.5,
      92,
      4.6,
      "live",
      "Launch $FIRE"
     ]
    ]
   },
   {
    "id": "live",
    "name": "$FIRE is live",
    "src": "/img/play/fa3.webp",
    "hot": [
     [
      3,
      91,
      20,
      8,
      "home",
      "Home"
     ],
     [
      26,
      91,
      22,
      8,
      "launch",
      "Launch"
     ],
     [
      52,
      91,
      20,
      8,
      "fans",
      "Fans"
     ],
     [
      77,
      91,
      20,
      8,
      "stickers",
      "Stickers"
     ],
     [
      4,
      6.3,
      12,
      5,
      "launch",
      "Back"
     ],
     [
      4,
      82,
      75,
      6.6,
      "fans",
      "Reward fans"
     ]
    ]
   },
   {
    "id": "fans",
    "name": "Fan rewards",
    "src": "/img/play/fa4.webp",
    "hot": [
     [
      3,
      91,
      20,
      8,
      "home",
      "Home"
     ],
     [
      26,
      91,
      22,
      8,
      "launch",
      "Launch"
     ],
     [
      52,
      91,
      20,
      8,
      "fans",
      "Fans"
     ],
     [
      77,
      91,
      20,
      8,
      "stickers",
      "Stickers"
     ]
    ]
   },
   {
    "id": "stickers",
    "name": "Stickers",
    "src": "/img/play/fa5.webp",
    "hot": [
     [
      3,
      91,
      20,
      8,
      "home",
      "Home"
     ],
     [
      26,
      91,
      22,
      8,
      "launch",
      "Launch"
     ],
     [
      52,
      91,
      20,
      8,
      "fans",
      "Fans"
     ],
     [
      77,
      91,
      20,
      8,
      "stickers",
      "Stickers"
     ],
     [
      4,
      85,
      92,
      4,
      "home",
      "Add to my chat"
     ]
    ]
   }
  ]
 },
 "goalden": {
  "kind": "phone",
  "bg": "#E9F2EB",
  "screens": [
   {
    "id": "today",
    "name": "Today",
    "src": "/img/play/g-today.webp",
    "hot": [
     [
      6,
      88.5,
      16,
      8,
      "today",
      "Today"
     ],
     [
      23,
      88.5,
      12,
      8,
      "plan",
      "Plan"
     ],
     [
      36,
      88.5,
      15,
      8,
      "focus",
      "Focus"
     ],
     [
      68,
      88.5,
      16,
      8,
      "coach",
      "Coach"
     ],
     [
      5,
      29,
      90,
      21,
      "focus",
      "Next up: Update Portfolio"
     ],
     [
      74,
      53.5,
      22,
      3.5,
      "plan",
      "Edit plans"
     ]
    ]
   },
   {
    "id": "plan",
    "name": "Plan",
    "src": "/img/play/g-plan.webp",
    "hot": [
     [
      6,
      88.5,
      16,
      8,
      "today",
      "Today"
     ],
     [
      23,
      88.5,
      12,
      8,
      "plan",
      "Plan"
     ],
     [
      36,
      88.5,
      15,
      8,
      "focus",
      "Focus"
     ],
     [
      68,
      88.5,
      16,
      8,
      "coach",
      "Coach"
     ],
     [
      68,
      35,
      30,
      4,
      "smart",
      "Smart suggest"
     ]
    ]
   },
   {
    "id": "smart",
    "name": "Smart suggest",
    "src": "/img/play/g-smart.webp",
    "hot": [
     [
      57,
      92,
      41,
      6,
      "plan",
      "Apply selected"
     ],
     [
      4,
      92,
      38,
      6,
      "plan",
      "Edit selected"
     ]
    ]
   },
   {
    "id": "focus",
    "name": "Focus",
    "src": "/img/play/g-focus.webp",
    "hot": [
     [
      6,
      88.5,
      16,
      8,
      "today",
      "Today"
     ],
     [
      23,
      88.5,
      12,
      8,
      "plan",
      "Plan"
     ],
     [
      36,
      88.5,
      15,
      8,
      "focus",
      "Focus"
     ],
     [
      68,
      88.5,
      16,
      8,
      "coach",
      "Coach"
     ],
     [
      8,
      35,
      84,
      7,
      "coach",
      "Slide to start"
     ]
    ]
   },
   {
    "id": "coach",
    "name": "Coach",
    "src": "/img/play/gc1.webp",
    "hot": [
     [
      6,
      88.8,
      16,
      8,
      "today",
      "Today"
     ],
     [
      23,
      88.8,
      12,
      8,
      "plan",
      "Plan"
     ],
     [
      36,
      88.8,
      15,
      8,
      "focus",
      "Focus"
     ],
     [
      68,
      88.8,
      16,
      8,
      "coach",
      "Coach"
     ],
     [
      5,
      19,
      90,
      29,
      "kian",
      "Open Kian"
     ],
     [
      8,
      49,
      41,
      5,
      "check",
      "I’m on it"
     ]
    ]
   },
   {
    "id": "kian",
    "name": "Coach profile",
    "src": "/img/play/gc2.webp",
    "hot": [
     [
      3,
      7,
      14,
      6,
      "coach",
      "Back"
     ],
     [
      3,
      86,
      76,
      6.5,
      "check",
      "Message Kian"
     ]
    ]
   },
   {
    "id": "check",
    "name": "Check-in",
    "src": "/img/play/gc3.webp",
    "hot": [
     [
      4,
      7,
      14,
      6,
      "coach",
      "Close"
     ],
     [
      4,
      65,
      92,
      6,
      "today",
      "Done, crushed it"
     ],
     [
      4,
      71.5,
      92,
      6,
      "coach",
      "Started late, give me 30 min"
     ],
     [
      4,
      78,
      92,
      6,
      "plan",
      "Missed it, move to tomorrow"
     ]
    ]
   }
  ]
 },
 "monora": {
  "kind": "web",
  "url": "Monora Land",
  "bg": "#E9E2FB",
  "screens": [
   {
    "id": "home",
    "name": "Home",
    "src": "/img/play/mo-home.webp",
    "hot": [
     [
      4.86,
      0.34,
      10.42,
      1.25,
      "home",
      "Monora home"
     ],
     [
      36.81,
      0.34,
      4.58,
      1.25,
      "home",
      "Home"
     ],
     [
      42.71,
      0.34,
      6.94,
      1.25,
      "coll",
      "Collection"
     ],
     [
      50.83,
      0.34,
      4.03,
      1.25,
      "mint",
      "Mint"
     ],
     [
      55.97,
      0.34,
      6.53,
      1.25,
      "road",
      "Roadmap"
     ],
     [
      5.4,
      12.4,
      9,
      1.4,
      "mint",
      "Mint now"
     ],
     [
      15,
      12.4,
      12,
      1.4,
      "coll",
      "View collection"
     ],
     [
      89,
      48.8,
      6,
      1.2,
      "coll",
      "See all"
     ],
     [
      5.5,
      69.3,
      87.5,
      9.6,
      "nft",
      "Open a Monora"
     ]
    ]
   },
   {
    "id": "coll",
    "name": "Collection",
    "src": "/img/play/mo-coll.webp",
    "hot": [
     [
      4.86,
      0.8,
      10.42,
      2.93,
      "home",
      "Monora home"
     ],
     [
      36.81,
      0.8,
      4.58,
      2.93,
      "home",
      "Home"
     ],
     [
      42.71,
      0.8,
      6.94,
      2.93,
      "coll",
      "Collection"
     ],
     [
      50.83,
      0.8,
      4.03,
      2.93,
      "mint",
      "Mint"
     ],
     [
      55.97,
      0.8,
      6.53,
      2.93,
      "road",
      "Roadmap"
     ],
     [
      5.5,
      19.7,
      87.5,
      46.4,
      "nft",
      "Open a Monora"
     ]
    ]
   },
   {
    "id": "nft",
    "name": "Bird page",
    "src": "/img/play/mo-nft.webp",
    "hot": [
     [
      4.86,
      0.96,
      10.42,
      3.53,
      "home",
      "Monora home"
     ],
     [
      36.81,
      0.96,
      4.58,
      3.53,
      "home",
      "Home"
     ],
     [
      42.71,
      0.96,
      6.94,
      3.53,
      "coll",
      "Collection"
     ],
     [
      50.83,
      0.96,
      4.03,
      3.53,
      "mint",
      "Mint"
     ],
     [
      55.97,
      0.96,
      6.53,
      3.53,
      "road",
      "Roadmap"
     ],
     [
      5.4,
      7.4,
      6,
      2,
      "coll",
      "Back to collection"
     ],
     [
      53,
      26,
      20,
      3.6,
      "mint",
      "Bid now"
     ]
    ]
   },
   {
    "id": "mint",
    "name": "Mint",
    "src": "/img/play/mo-mint.webp",
    "hot": [
     [
      4.86,
      1.0,
      10.42,
      3.67,
      "home",
      "Monora home"
     ],
     [
      36.81,
      1.0,
      4.58,
      3.67,
      "home",
      "Home"
     ],
     [
      42.71,
      1.0,
      6.94,
      3.67,
      "coll",
      "Collection"
     ],
     [
      50.83,
      1.0,
      4.03,
      3.67,
      "mint",
      "Mint"
     ],
     [
      55.97,
      1.0,
      6.53,
      3.67,
      "road",
      "Roadmap"
     ],
     [
      50,
      38.8,
      30.6,
      3.6,
      "nft",
      "Mint"
     ]
    ]
   },
   {
    "id": "road",
    "name": "Roadmap",
    "src": "/img/play/mo-road.webp",
    "hot": [
     [
      4.86,
      0.79,
      10.42,
      2.89,
      "home",
      "Monora home"
     ],
     [
      36.81,
      0.79,
      4.58,
      2.89,
      "home",
      "Home"
     ],
     [
      42.71,
      0.79,
      6.94,
      2.89,
      "coll",
      "Collection"
     ],
     [
      50.83,
      0.79,
      4.03,
      2.89,
      "mint",
      "Mint"
     ],
     [
      55.97,
      0.79,
      6.53,
      2.89,
      "road",
      "Roadmap"
     ]
    ]
   }
  ]
 }
};
