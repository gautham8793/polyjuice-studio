import { Composition, staticFile, type CalculateMetadataFunction } from "remotion";
import { ChannelBanner } from "./brand/ChannelBanner";
import { SetupTest } from "./SetupTest";
import { DOC_SAMPLE_FRAMES, DocSample, docTimeline, VOICE_FILE, type DocSampleProps } from "./templates/documentary/DocSample";
import { FontBoard } from "./templates/documentary/FontBoard";
import { DeskCut } from "./desk/DeskCut";
import { OUT_DURATION as DESK_DURATION } from "./desk/remap-data";
import { FwCover, type FwCoverProps } from "./templates/explainer/fw-cover";
import { BRAND_THUMB_SAMPLE, BrandCover, BrandThumbYT } from "./templates/explainer/brandthumb";
import { FEATURE_REEL_FRAMES, FeatureReel, type FeatureReelProps } from "./templates/feature/FeatureReel";
import { ANIM_COMP_DEFAULTS, AnimStyleCompilation, animSchedule, calculateAnimStyleMetadata } from "./templates/animstyles/AnimStyleCompilation";
import { STYLE_REEL_FRAMES, STYLE_REEL_SAMPLE, StyleReel } from "./templates/animstyles/StyleReel";
import { WEDDING_REEL_FRAMES, WeddingInviteReel } from "./templates/wedding/WeddingInviteReel";
import { KITTEN_REEL_FRAMES, KittenReel } from "./templates/kittens/KittenReel";
import { KITTEN_REAL_FRAMES, KittenRealReel } from "./templates/kittens/KittenRealReel";
import { KITTEN_PHOTO_FRAMES, KittenPhotoReel } from "./templates/kittens/KittenPhotoReel";
import { WEDDING_FILM_FRAMES, WeddingInviteFilm } from "./templates/wedding/WeddingInviteFilm";
import { NEON_GUESS_FRAMES, neonSchedule, NeonGuessReel, type NeonGuessReelProps } from "./templates/neon/NeonGuessReel";
import { lightsSchedule, NEON_LIGHTS_FRAMES, NeonLightsReel, type NeonLightsReelProps } from "./templates/neon/NeonLightsReel";
import { NEON_QUOTE_FRAMES, NeonQuoteReel, quoteSchedule, type NeonQuoteReelProps } from "./templates/neon/NeonQuoteReel";
import { GLOW_FORECAST_FRAMES, NeonGlowForecast } from "./templates/neon/NeonGlowForecast";
import { GLOW_DOCTOR_FRAMES, NeonGlowDoctor } from "./templates/neon/NeonGlowDoctor";
import { GIFT_BOX_FRAMES, NeonGiftBox } from "./templates/neon/NeonGiftBox";
import { DOOM_QUIZ_FRAMES, NeonDoomQuiz } from "./templates/neon/NeonDoomQuiz";
import { NeonTeaser, TEASER_FRAMES, type TeaserProps } from "./templates/neon/NeonTeaser";
import { COMING_SOON_FRAMES, NeonComingSoon, type ComingSoonProps } from "./templates/neon/NeonComingSoon";
import { NEON_POST_FRAMES, NeonPost, POST_H, POST_W, type NeonPostProps } from "./templates/neon/NeonPosts";
import { NeonStory, STORY_FRAMES, type NeonStoryProps } from "./templates/neon/NeonStories";
import { NEON_TREND_FRAMES, NeonTrendReel, trendSchedule, type NeonTrendReelProps } from "./templates/neon/NeonTrendReel";
import { doodleSchedule, NEON_DOODLE_FRAMES, NeonDoodleReel, type NeonDoodleReelProps } from "./templates/neon/NeonDoodleReel";
import { NEON_STORY_FRAMES, NeonStoryReel, storySchedule, type NeonStoryReelProps } from "./templates/neon/NeonStoryReel";
import { NEON_TAGLINE_FRAMES, NeonTaglineReel, taglineSchedule, type NeonTaglineReelProps } from "./templates/neon/NeonTaglineReel";
import { glowSchedule, NEON_GLOW_FRAMES, NeonGlowUpReel, type NeonGlowUpReelProps } from "./templates/neon/NeonGlowUpReel";
import { makingSchedule, NEON_MAKING_FRAMES, NeonMakingReel, type NeonMakingReelProps } from "./templates/neon/NeonMakingReel";
import { calculateVideoMetadata, FPS, SceneVideo, type VideoProps } from "./templates/SceneVideo";
import type { Brand, Project, Timeline } from "./types";

// Studio samples: only the project path is fixed here. The project, its timeline and the brand are
// fetched from the content root when Studio opens the composition, so the code builds without content.
// Real renders pass everything via --props and skip the fetch.
const sample = (slug: string) => ({ projectPath: `projects/${slug}` }) as VideoProps;

const NEON_GUESS_SAMPLE: NeonGuessReelProps = {
  "hookLean": [
    "YOU CALL YOURSELF",
    "AN F1 FAN?"
  ],
  "hookPunch": "PROVE IT.",
  "hook": [
    "GUESS THE DRIVER",
    "BY NUMBER"
  ],
  "sub": "Only real fans get 3/3",
  "hookImage": "projects/2026-12-neon-stack-reels/images/car-16.jpg",
  "hookImagePos": "40% 55%",
  "rounds": [
    {
      "number": "44",
      "clues": [
        "*7* world titles",
        "British",
        "Now in Ferrari red"
      ],
      "answer": "LEWIS HAMILTON",
      "helmet": "projects/2026-12-neon-stack-reels/images/helmet-44.jpg",
      "helmetPos": "45% 45%",
      "racer": "projects/2026-12-neon-stack-reels/images/racer-44a.jpg",
      "racerPos": "50% 40%",
      "team": "Ferrari"
    },
    {
      "number": "16",
      "clues": [
        "Born in Monaco",
        "Ferrari",
        "\"Il Predestinato\""
      ],
      "answer": "CHARLES LECLERC",
      "helmet": "projects/2026-12-neon-stack-reels/images/helmet-16.jpg",
      "helmetPos": "50% 40%",
      "racer": "projects/2026-12-neon-stack-reels/images/racer-16a.jpg",
      "racerPos": "50% 18%",
      "team": "Ferrari"
    },
    {
      "number": "14",
      "clues": [
        "Spanish",
        "Champion *2005* & *2006*",
        "Still racing in his *40s*"
      ],
      "answer": "FERNANDO ALONSO",
      "helmet": "projects/2026-12-neon-stack-reels/images/helmet-14.jpg",
      "helmetPos": "60% 45%",
      "racer": "projects/2026-12-neon-stack-reels/images/racer-14a.jpg",
      "racerPos": "55% 30%",
      "team": "Aston Martin"
    }
  ],
  "scorePrompt": [
    "SCORE OUT OF 3?",
    "Comment below"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "music": "projects/2026-12-neon-stack-reels/audio/unstoppable-force-norm.mp3",
  "musicVolume": 0.5,
  "voiceVolume": 1,
  "vo": {
    "hook": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/h1.wav",
        "dur": 60
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/h2.wav",
        "dur": 20
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/h3.wav",
        "dur": 74
      }
    ],
    "rounds": [
      {
        "n": {
          "src": "projects/2026-12-neon-stack-reels/voice/r1-n.wav",
          "dur": 37
        },
        "clues": [
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r1-c1.wav",
            "dur": 44
          },
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r1-c2.wav",
            "dur": 21
          },
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r1-c3.wav",
            "dur": 55
          }
        ],
        "lock": {
          "src": "projects/2026-12-neon-stack-reels/voice/r1-lock.wav",
          "dur": 26
        },
        "a": {
          "src": "projects/2026-12-neon-stack-reels/voice/r1-a.wav",
          "dur": 39
        }
      },
      {
        "n": {
          "src": "projects/2026-12-neon-stack-reels/voice/r2-n.wav",
          "dur": 37
        },
        "clues": [
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r2-c1.wav",
            "dur": 34
          },
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r2-c2.wav",
            "dur": 42
          },
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r2-c3.wav",
            "dur": 62
          }
        ],
        "lock": {
          "src": "projects/2026-12-neon-stack-reels/voice/r2-lock.wav",
          "dur": 26
        },
        "a": {
          "src": "projects/2026-12-neon-stack-reels/voice/r2-a.wav",
          "dur": 40
        }
      },
      {
        "n": {
          "src": "projects/2026-12-neon-stack-reels/voice/r3-n.wav",
          "dur": 36
        },
        "clues": [
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r3-c1.wav",
            "dur": 24
          },
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r3-c2.wav",
            "dur": 46
          },
          {
            "src": "projects/2026-12-neon-stack-reels/voice/r3-c3.wav",
            "dur": 53
          }
        ],
        "lock": {
          "src": "projects/2026-12-neon-stack-reels/voice/r3-lock.wav",
          "dur": 31
        },
        "a": {
          "src": "projects/2026-12-neon-stack-reels/voice/r3-a.wav",
          "dur": 48
        }
      }
    ],
    "score": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/s1.wav",
        "dur": 95
      }
    ],
    "end": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/e1.wav",
        "dur": 139
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/e2.wav",
        "dur": 80
      }
    ],
    "bonus": {
      "n": {
        "src": "projects/2026-12-neon-stack-reels/voice/b-n.wav",
        "dur": 65
      },
      "clues": [
        {
          "src": "projects/2026-12-neon-stack-reels/voice/b-c1.wav",
          "dur": 19
        },
        {
          "src": "projects/2026-12-neon-stack-reels/voice/b-c2.wav",
          "dur": 40
        },
        {
          "src": "projects/2026-12-neon-stack-reels/voice/b-c3.wav",
          "dur": 55
        }
      ],
      "ask": {
        "src": "projects/2026-12-neon-stack-reels/voice/b-ask.wav",
        "dur": 75
      }
    }
  },
  "bonus": {
    "label": "BONUS ROUND",
    "number": "33",
    "clues": [
      "Dutch",
      "*4* world titles",
      "Red Bull since *2016*"
    ],
    "ask": [
      "WHO IS IT?",
      "Comment your answer 👇"
    ]
  },
  "musicSeconds": 59.5,
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "endKicker": "THE 4TH DRIVER",
  "endNumber": "33",
  "endAsk": [
    "Who is it?",
    "Comment your answer"
  ]
};

const NEON_LIGHTS_SAMPLE: NeonLightsReelProps = {
  "hook": [
    "5 LIGHTS.",
    "5 QUESTIONS."
  ],
  "hookSub": "Can you answer all five before lights out?",
  "pauseHint": "PAUSE & ANSWER",
  "questions": [
    {
      "q": "How many red lights before an F1 start?",
      "a": "Five red lights"
    },
    {
      "q": "Which two drivers share the record of 7 world titles?",
      "a": "Michael Schumacher & Lewis Hamilton",
      "photo": "projects/2026-12-neon-stack-reels/images/r2/schumacher-a.jpg",
      "photoPos": "50% 30%",
      "photo2": "projects/2026-12-neon-stack-reels/images/racer-44a.jpg",
      "photo2Pos": "40% 30%"
    },
    {
      "q": "Who was India's first F1 driver?",
      "a": "Narain Karthikeyan (2005)",
      "photo": "projects/2026-12-neon-stack-reels/images/r2/karthikeyan.jpg",
      "photoPos": "45% 35%"
    },
    {
      "q": "Where was the Indian Grand Prix held?",
      "a": "Buddh International Circuit, Greater Noida",
      "photo": "projects/2026-12-neon-stack-reels/images/r2/buddh.jpg",
      "photoPos": "38% 50%"
    },
    {
      "q": "What does the chequered flag mean?",
      "a": "The race is finished",
      "photo": "projects/2026-12-neon-stack-reels/images/r2/flag-a.jpg",
      "photoPos": "58% 25%"
    }
  ],
  "lightsOut": "LIGHTS OUT",
  "answersTitle": "ANSWER KEY",
  "endKicker": "LIGHTS OUT QUIZ",
  "endBig": "?/5",
  "endAsk": [
    "How many did you get?",
    "Comment your score out of 5"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "musicBuild": "projects/2026-12-neon-stack-reels/audio/buildup-cc0.mp3",
  "musicBuildVolume": 0.9,
  "musicDrop": "projects/2026-12-neon-stack-reels/audio/unstoppable-force-norm.mp3",
  "musicDropVolume": 0.5,
  "musicDropSeconds": 59.5,
  "voiceVolume": 1,
  "vo": {
    "hook": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/h1.wav",
        "dur": 58
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/h2.wav",
        "dur": 70
      }
    ],
    "q": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/q1.wav",
        "dur": 109
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/q2.wav",
        "dur": 144
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/q3.wav",
        "dur": 107
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/q4.wav",
        "dur": 104
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/q5.wav",
        "dur": 93
      }
    ],
    "out": {
      "src": "projects/2026-12-neon-stack-reels/voice/r2/out.wav",
      "dur": 47
    },
    "title": {
      "src": "projects/2026-12-neon-stack-reels/voice/r2/title.wav",
      "dur": 38
    },
    "a": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/a1.wav",
        "dur": 47
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/a2.wav",
        "dur": 77
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/a3.wav",
        "dur": 108
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/a4.wav",
        "dur": 109
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/a5.wav",
        "dur": 48
      }
    ],
    "end": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/e1.wav",
        "dur": 130
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r2/e2.wav",
        "dur": 80
      }
    ]
  }
};

const NEON_QUOTE_SAMPLE: NeonQuoteReelProps = {
  "hookSign": "NAME ALL 5|SHOWS",
  "hookSub": "Pause if you need more time",
  "thinkHint": "NAME THE SHOW",
  "quotes": [
    {
      "line": "WINTER IS|COMING",
      "show": "GAME OF THRONES",
      "color": "#E6F6FF",
      "glow": "#8FD3FF",
      "set": "frost",
      "photo": "projects/2026-12-neon-stack-reels/images/r3/winterfell.jpg",
      "photoPos": "50% 40%",
      "place": "Castle Ward, N. Ireland · filmed as Winterfell",
      "music": "projects/2026-12-neon-stack-reels/audio/r3/got-medieval-cut.mp3",
      "icons": "got",
      "logo": "projects/2026-12-neon-stack-reels/brand/shows/got-ondark.svg",
      "logoAspect": 8.135
    },
    {
      "line": "HOW YOU|DOIN'?",
      "show": "FRIENDS",
      "color": "#FF2E88",
      "set": "couch",
      "photo": "projects/2026-12-neon-stack-reels/images/r3/friends.jpg",
      "photoPos": "50% 45%",
      "place": "90 Bedford St, New York · the Friends building",
      "music": "projects/2026-12-neon-stack-reels/audio/r3/friends-jovial-cut.mp3",
      "icons": "friends",
      "logo": "projects/2026-12-neon-stack-reels/brand/shows/friends-ondark.svg",
      "logoAspect": 6.077
    },
    {
      "line": "SAY MY|NAME",
      "show": "BREAKING BAD",
      "color": "#22F0D2",
      "set": "lab",
      "photo": "projects/2026-12-neon-stack-reels/images/r3/walterwhite.jpg",
      "photoPos": "55% 50%",
      "place": "Albuquerque, New Mexico · Walter White's house",
      "music": "projects/2026-12-neon-stack-reels/audio/r3/bb-western-cut.mp3",
      "icons": "bb",
      "logo": "projects/2026-12-neon-stack-reels/brand/shows/bb-ondark.svg",
      "logoAspect": 1.678
    },
    {
      "line": "BAZINGA!",
      "show": "THE BIG BANG THEORY",
      "color": "#7CFF4F",
      "set": "atom",
      "photo": "projects/2026-12-neon-stack-reels/images/r3/caltech.jpg",
      "photoPos": "45% 50%",
      "place": "Caltech, Pasadena · where Sheldon & Leonard work",
      "music": "projects/2026-12-neon-stack-reels/audio/r3/bbt-monkeys-cut.mp3",
      "icons": "bbt",
      "logo": "projects/2026-12-neon-stack-reels/brand/shows/bbt-ondark.svg",
      "logoAspect": 2.779,
      "logoCard": true
    },
    {
      "line": "THAT'S WHAT|SHE SAID",
      "show": "THE OFFICE (US)",
      "color": "#FF2E88",
      "set": "office",
      "photo": "projects/2026-12-neon-stack-reels/images/r3/scranton.jpg",
      "photoPos": "62% 40%",
      "place": "Scranton, PA · the Electric City sign",
      "music": "projects/2026-12-neon-stack-reels/audio/r3/office-corporate-cut.mp3",
      "icons": "office",
      "logo": "projects/2026-12-neon-stack-reels/brand/shows/office-ondark.svg",
      "logoAspect": 5.882
    }
  ],
  "wallTitle": "WHICH ONE GOES|ON YOUR WALL?",
  "wallSub": "We make any quote in neon. DM us.",
  "endKicker": "NAME THE SHOW",
  "endBig": "?/5",
  "endAsk": [
    "How many did you name?",
    "Comment your score & your pick"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "music": "projects/2026-12-neon-stack-reels/audio/thinking-music-norm.mp3",
  "musicVolume": 0.5,
  "musicSeconds": 70,
  "voiceVolume": 1,
  "vo": {
    "hook": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/h1.wav",
        "dur": 113
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/h2.wav",
        "dur": 51
      }
    ],
    "q": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/q1.wav",
        "dur": 36
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/q2.wav",
        "dur": 29
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/q3.wav",
        "dur": 28
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/q4.wav",
        "dur": 26
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/q5.wav",
        "dur": 35
      }
    ],
    "a": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/a1.wav",
        "dur": 152
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/a2.wav",
        "dur": 92
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/a3.wav",
        "dur": 118
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/a4.wav",
        "dur": 105
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/a5.wav",
        "dur": 131
      }
    ],
    "wall": {
      "src": "projects/2026-12-neon-stack-reels/voice/r3/wall.wav",
      "dur": 95
    },
    "end": [
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/e1.wav",
        "dur": 113
      },
      {
        "src": "projects/2026-12-neon-stack-reels/voice/r3/e2.wav",
        "dur": 80
      }
    ]
  },
  "quoteMusicVolume": 0.45
};

const NEON_POST_SAMPLE: NeonPostProps = {
  "post": "c1",
  "slide": 1,
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "data": {
    "title": "WHOSE NUMBER|IS THIS?",
    "sub": "Every F1 driver picks a number. Swipe to test yourself.",
    "drivers": [
      {
        "n": "44",
        "name": "LEWIS HAMILTON",
        "team": "FERRARI",
        "photo": "projects/2026-12-neon-stack-reels/images/racer-44a.jpg",
        "pos": "50% 30%"
      },
      {
        "n": "16",
        "name": "CHARLES LECLERC",
        "team": "FERRARI",
        "photo": "projects/2026-12-neon-stack-reels/images/racer-16a.jpg",
        "pos": "50% 20%"
      },
      {
        "n": "14",
        "name": "FERNANDO ALONSO",
        "team": "ASTON MARTIN",
        "photo": "projects/2026-12-neon-stack-reels/images/racer-14a.jpg",
        "pos": "55% 30%"
      },
      {
        "n": "63",
        "name": "GEORGE RUSSELL",
        "team": "MERCEDES",
        "photo": "projects/2026-12-neon-stack-reels/images/posts/russell.jpg",
        "pos": "45% 60%"
      },
      {
        "n": "81",
        "name": "OSCAR PIASTRI",
        "team": "McLAREN",
        "photo": "projects/2026-12-neon-stack-reels/images/posts/piastri.jpg",
        "pos": "50% 35%"
      }
    ],
    "endTitle": "WHAT'S YOUR|NUMBER?",
    "endSign": "#07",
    "endSub": "Get it in neon. DM us."
  }
} as NeonPostProps;

const NEON_STORY_SAMPLE: NeonStoryProps = {
  "story": "s1",
  "frame": 1,
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "data": {
    "kicker": "F1 TRIVIA",
    "sub": "Who shares this record of 7 world titles with Schumacher? 👇",
    "kicker2": "ANSWER",
    "answer": "HAMILTON",
    "fact": "Lewis Hamilton & Michael Schumacher: 7 world titles each 🏆",
    "link": "Full quiz on our latest reel 👇",
    "photo": "projects/2026-12-neon-stack-reels/images/racer-44a.jpg"
  }
} as NeonStoryProps;

const NEON_TREND_SAMPLE: NeonTrendReelProps = {
  "scrollText": "Agar aap yeh dekh rahe ho…",
  "bigSign": "THIS IS|YOUR SIGN",
  "moments": [
    {
      "sign": "BREW|& BLISS",
      "color": "#03FDBC",
      "line": "…apna café shuru karne ka",
      "vo": "v3",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/cafe.jpg",
      "photoPos": "40% 50%"
    },
    {
      "sign": "DREAM BIG",
      "color": "#FF2E88",
      "line": "…boring room ko badalne ka",
      "vo": "v4",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/bedroom-warm.jpg",
      "photoPos": "60% 55%"
    },
    {
      "sign": "FOREVER|YOURS",
      "color": "#B066FF",
      "line": "…aisa gift dene ka, jiski sab photo lein",
      "vo": "v5",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/gift.jpg",
      "photoPos": "40% 40%"
    },
    {
      "sign": "NOVA|& CO.",
      "color": "#2EC5FF",
      "line": "…apna brand launch karne ka",
      "vo": "v9",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/coworking.jpg",
      "photoPos": "50% 50%"
    },
    {
      "sign": "MR & MRS",
      "color": "#FFF3D6",
      "line": "…apni shaadi ko aur khaas banane ka",
      "vo": "v10",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/wedding.jpg",
      "photoPos": "55% 40%"
    },
    {
      "sign": "NO|EXCUSES",
      "color": "#7CFF4F",
      "line": "…roz gym jaane ka",
      "vo": "v11",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/gym.jpg",
      "photoPos": "50% 45%"
    },
    {
      "sign": "GOOD|VIBES",
      "color": "#FF6FB5",
      "line": "…balcony ko sabse sundar kona banane ka",
      "vo": "v12",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/balcony.jpg",
      "photoPos": "50% 50%"
    },
    {
      "sign": "2027",
      "color": "#FFF3D6",
      "line": "…2027 ko roshan karne ka",
      "vo": "v6",
      "bg": "photo",
      "photo": "projects/2026-12-neon-stack-reels/images/r4/party.jpg",
      "photoPos": "80% 40%"
    }
  ],
  "endKicker": "THIS IS YOUR SIGN",
  "endBig": "?",
  "endAsk": [
    "Aapka sign kya kahega?",
    "Comment karein, hum neon mein banayenge"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "music": "projects/2026-12-neon-stack-reels/audio/r4/bags-of-water-norm.mp3",
  "musicVolume": 0.45,
  "vo": {
    "v1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v1.wav",
      "dur": 41
    },
    "v2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v2.wav",
      "dur": 55
    },
    "v3": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v3.wav",
      "dur": 43
    },
    "v4": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v4.wav",
      "dur": 42
    },
    "v5": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v5.wav",
      "dur": 74
    },
    "v9": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v9.wav",
      "dur": 38
    },
    "rh": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/rh.wav",
      "dur": 64
    },
    "v10": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v10.wav",
      "dur": 64
    },
    "v11": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v11.wav",
      "dur": 30
    },
    "v12": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v12.wav",
      "dur": 73
    },
    "v6": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v6.wav",
      "dur": 63
    },
    "c1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/c1.wav",
      "dur": 21
    },
    "c2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/c2.wav",
      "dur": 94
    },
    "v7": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v7.wav",
      "dur": 94
    },
    "v8": {
      "src": "projects/2026-12-neon-stack-reels/voice/r4/v8.wav",
      "dur": 96
    }
  },
  "rehook": "Ruko… aakhri wala aapke liye hai 👀",
  "rehookAfter": 4,
  "comment": {
    "user": "@riya.makes",
    "text": "Mera sign hoga: CHAI > COFFEE ☕",
    "sign": "CHAI >|COFFEE",
    "color": "#FF9A3D",
    "label": "AAPKA COMMENT → AAPKA SIGN"
  }
} as NeonTrendReelProps;

const NEON_DOODLE_SAMPLE: NeonDoodleReelProps = {
  "kicker": "NEON PICTIONARY · INDIAN TV",
  "title": "GUESS THE|INDIAN TV SHOW",
  "sub": "Picture dekho, hint suno, guess karo!",
  "thinkLabel": "Socho… socho…",
  "timeUp": "TIME UP!",
  "rounds": [
    {
      "icons": [
        "chakra"
      ],
      "answer": "SHAKTIMAAN",
      "color": "#FFD34D",
      "spin": true,
      "hint": "90s ka sabse famous Indian superhero",
      "photo": "projects/2026-12-neon-stack-reels/images/r5/tv.jpg",
      "photoPos": "50% 45%"
    },
    {
      "icons": [
        "crackedDoor"
      ],
      "answer": "CID",
      "color": "#2EC5FF",
      "shake": true,
      "extra": "\"Daya, darwaza tod do!\"",
      "hint": "Ek detective team, aur hamesha toota hua darwaza",
      "photo": "projects/2026-12-neon-stack-reels/images/r5/door.jpg",
      "photoPos": "50% 50%"
    },
    {
      "icons": [
        "waterTank",
        "villageBoard"
      ],
      "answer": "PANCHAYAT",
      "color": "#7CFF4F",
      "extra": "Phulera ki paani ki tanki",
      "hint": "Ek gaon, ek sachiv ji, aur ek famous paani ki tanki",
      "photo": "projects/2026-12-neon-stack-reels/images/r5/tank.jpg",
      "photoPos": "50% 40%"
    },
    {
      "icons": [
        "roundGlasses",
        "societyGate"
      ],
      "answer": "TAARAK MEHTA KA|OOLTAH CHASHMAH",
      "color": "#FF9A3D",
      "hint": "Ek society, aur saalon se chal raha comedy show",
      "photo": "projects/2026-12-neon-stack-reels/images/r5/society.jpg",
      "photoPos": "50% 50%"
    },
    {
      "icons": [
        "cooker"
      ],
      "answer": "SAATH NIBHAANA|SAATHIYA",
      "color": "#FF2E88",
      "extra": "\"Rasode mein kaun tha?\"",
      "hint": "Ek kitchen, ek khaali cooker, aur ek famous sawaal",
      "photo": "projects/2026-12-neon-stack-reels/images/r5/cooker.jpg",
      "photoPos": "45% 50%"
    },
    {
      "icons": [
        "eye"
      ],
      "answer": "",
      "color": "#B066FF",
      "bonus": true,
      "ask": "Comment mein batao 👇",
      "photo": "projects/2026-12-neon-stack-reels/images/r5/studio.jpg",
      "photoPos": "50% 40%"
    }
  ],
  "rehook": "Aakhri wala sabse funny hai. End tak dekhna!",
  "rehookAfter": 3,
  "bonusKicker": "BONUS ROUND",
  "endKicker": "NEON PICTIONARY",
  "endBig": "?/5",
  "endAsk": [
    "Kitne sahi hue?",
    "Score comment karo + dost ko tag karo"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "music": "projects/2026-12-neon-stack-reels/audio/r5/more-indian-beats-cut.mp3",
  "musicVolume": 0.45,
  "vo": {
    "h1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/h1.wav",
      "dur": 176
    },
    "q1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/q1.wav",
      "dur": 109
    },
    "q2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/q2.wav",
      "dur": 104
    },
    "q3": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/q3.wav",
      "dur": 136
    },
    "rh": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/rh.wav",
      "dur": 81
    },
    "q4": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/q4.wav",
      "dur": 91
    },
    "q5": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/q5.wav",
      "dur": 110
    },
    "b1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/b1.wav",
      "dur": 95
    },
    "b2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/b2.wav",
      "dur": 38
    },
    "k0": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/k0.wav",
      "dur": 38
    },
    "k1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/k1.wav",
      "dur": 54
    },
    "k2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/k2.wav",
      "dur": 44
    },
    "k3": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/k3.wav",
      "dur": 53
    },
    "k4": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/k4.wav",
      "dur": 78
    },
    "k5": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/k5.wav",
      "dur": 122
    },
    "e1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/e1.wav",
      "dur": 161
    },
    "e2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r5/e2.wav",
      "dur": 90
    }
  },
  "scoreLabel": "Apna score gino 👇",
  "hintLabel": "HINT",
  "answersTitle": "ANSWERS",
  "hookPhoto": "projects/2026-12-neon-stack-reels/images/r5/tv.jpg",
  "keyPhoto": "projects/2026-12-neon-stack-reels/images/r5/tv.jpg"
} as NeonDoodleReelProps;

const NEON_MAKING_SAMPLE: NeonMakingReelProps = {
  "hook": "SWITCH-ON TAK|DEKHTE RAHO",
  "signText": "Chai & Chill",
  "signColor": "#FF2E88",
  "dm": {
    "from": "@ananya.cafe",
    "msg": "Hi! Kya aap mere café ke liye pink mein \"Chai & Chill\" bana sakte ho? ☕",
    "reply": "Bilkul! ✨ Sketch aaj raat tak."
  },
  "steps": [
    {
      "kind": "dm",
      "title": "IDEA",
      "line": "Sab kuch shuru hota hai aapke shabdon se, ek DM mein.",
      "vo": "m1"
    },
    {
      "kind": "sketch",
      "title": "SKETCH",
      "line": "Har design exact size mein sketch hota hai.",
      "vo": "m2"
    },
    {
      "kind": "colour",
      "title": "RANG",
      "line": "Rang ko asli roshni mein test karte hain.",
      "vo": "m3"
    },
    {
      "kind": "bend",
      "title": "CUT & BEND",
      "line": "Neon flex ko kaat kar, har letter par moda jaata hai.",
      "vo": "m4"
    },
    {
      "kind": "mount",
      "title": "MOUNT & WIRING",
      "line": "Clear acrylic par lagakar, haath se wiring.",
      "vo": "m5"
    },
    {
      "kind": "test",
      "title": "24-GHANTE TEST",
      "line": "Har sign ship hone se pehle 24 ghante jalta hai.",
      "vo": "m6"
    },
    {
      "kind": "pack",
      "title": "PACKING",
      "line": "Dhyan se pack karke, seedha aapke paas.",
      "vo": "m7"
    }
  ],
  "revealLine": "Haath se bana. Ek café ke liye.",
  "endKicker": "HAATH SE BANA",
  "endBig": "?",
  "endAsk": [
    "Aapka sign kya kahega?",
    "Apne shabd comment karein"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "music": "projects/2026-12-neon-stack-reels/audio/r6/chillhop-norm.mp3",
  "musicVolume": 0.45,
  "vo": {
    "h1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/h1.wav",
      "dur": 116
    },
    "m1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/m1.wav",
      "dur": 104
    },
    "m2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/m2.wav",
      "dur": 81
    },
    "m3": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/m3.wav",
      "dur": 80
    },
    "m4": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/m4.wav",
      "dur": 105
    },
    "m5": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/m5.wav",
      "dur": 112
    },
    "m6": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/m6.wav",
      "dur": 118
    },
    "m7": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/m7.wav",
      "dur": 64
    },
    "s1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/s1.wav",
      "dur": 9
    },
    "s2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/s2.wav",
      "dur": 72
    },
    "e1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/e1.wav",
      "dur": 132
    },
    "e2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r6/e2.wav",
      "dur": 105
    }
  }
} as NeonMakingReelProps;

const NEON_GLOW_SAMPLE: NeonGlowUpReelProps = {
  "hook": "SAME ROOM.|ONE SIGN.",
  "hookSub": "Wahi kamra. Bas ek sign.",
  "hookPhoto": "projects/2026-12-neon-stack-reels/images/r7/hook2.jpg",
  "rooms": [
    {
      "photo": "projects/2026-12-neon-stack-reels/images/r7/bedroom2.jpg",
      "sign": "GOOD VIBES|ONLY",
      "color": "#FF2E88",
      "name": "Bedroom",
      "before": "Ek simple sa bedroom",
      "after": "Ab: Good Vibes Only"
    },
    {
      "photo": "projects/2026-12-neon-stack-reels/images/r7/cafe2.jpg",
      "sign": "THE CHAI|ROOM",
      "color": "#FF9F2E",
      "name": "Café",
      "before": "Ek aam sa café counter",
      "after": "Ab: The Chai Room"
    },
    {
      "photo": "projects/2026-12-neon-stack-reels/images/r7/gaming2.jpg",
      "sign": "PIXEL_KING",
      "color": "#9B5CFF",
      "name": "Gaming desk",
      "before": "Ek gaming desk",
      "after": "Ab: Pixel King ka setup",
      "brighten": 1.8
    },
    {
      "photo": "projects/2026-12-neon-stack-reels/images/r7/living2.jpg",
      "sign": "HOME SWEET|HOME",
      "color": "#FFE7B0",
      "name": "Living room",
      "before": "Ek saada sa living room",
      "after": "Ab: Home Sweet Home"
    }
  ],
  "beforeLabel": "BEFORE",
  "afterLabel": "AFTER",
  "rehook": "Agla wala sabse shaandaar hai",
  "rehookAfter": 2,
  "voteTitle": "KAUNSA BEST?",
  "voteSub": "Comment mein number likhein: 1, 2, 3 ya 4",
  "endKicker": "SAME ROOM. ONE SIGN.",
  "endBig": "?",
  "endAsk": [
    "Apne kamre ki photo DM karein",
    "Free mock-up paayein"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "music": "projects/2026-12-neon-stack-reels/audio/r7/future-bass-norm.mp3",
  "musicVolume": 0.42,
  "vo": {
    "h1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/h1.wav",
      "dur": 92
    },
    "r1b": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r1b.wav",
      "dur": 39
    },
    "r1a": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r1a.wav",
      "dur": 51
    },
    "r2b": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r2b.wav",
      "dur": 44
    },
    "r2a": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r2a.wav",
      "dur": 58
    },
    "rh": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/rh.wav",
      "dur": 77
    },
    "r3b": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r3b.wav",
      "dur": 33
    },
    "r3a": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r3a.wav",
      "dur": 57
    },
    "r4b": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r4b.wav",
      "dur": 54
    },
    "r4a": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/r4a.wav",
      "dur": 59
    },
    "v1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/v1.wav",
      "dur": 164
    },
    "e1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/e1.wav",
      "dur": 95
    },
    "e2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r7/e2.wav",
      "dur": 104
    }
  }
} as NeonGlowUpReelProps;

const NEON_TAGLINE_SAMPLE: NeonTaglineReelProps = {
  "hook": "TAGLINE SUNO,|BRAND BATAO",
  "hookSub": "5 famous food brands. Aapke kitne sahi?",
  "hookPhoto": "projects/2026-12-neon-stack-reels/images/r9/chai2.jpg",
  "roundLabel": "ROUND",
  "hintLabel": "HINT",
  "think": "Comment mein likhiye",
  "rounds": [
    {
      "tagline": "THE TASTE|OF INDIA",
      "color": "#2EC5FF",
      "hint": "Doodh, butter aur cheese ke liye famous",
      "answer": "Amul",
      "photo": "projects/2026-12-neon-stack-reels/images/r9/butter.jpg"
    },
    {
      "tagline": "BAS 2|MINUTE",
      "color": "#FFD23F",
      "hint": "Hostel ki raat ka dost, ek yellow packet",
      "answer": "Maggi",
      "photo": "projects/2026-12-neon-stack-reels/images/r9/noodles.jpg"
    },
    {
      "tagline": "G MAANE|GENIUS",
      "color": "#FF9F2E",
      "hint": "Chai mein dip karne wala famous biscuit",
      "answer": "Parle-G",
      "photo": "projects/2026-12-neon-stack-reels/images/r9/chai2.jpg"
    },
    {
      "tagline": "KUCH MEETHA|HO JAAYE",
      "color": "#9B5CFF",
      "hint": "Purple wrapper wali chocolate",
      "answer": "Cadbury Dairy Milk",
      "photo": "projects/2026-12-neon-stack-reels/images/r9/choc.jpg"
    },
    {
      "tagline": "I'M LOVIN'|IT",
      "color": "#FF2E88",
      "hint": "Golden arches wala burger brand",
      "answer": "McDonald's",
      "photo": "projects/2026-12-neon-stack-reels/images/r9/burger.jpg"
    }
  ],
  "rehook": "Kitne sahi hue? Answers end mein!",
  "rehookAfter": 3,
  "keyTitle": "ANSWERS",
  "scoreTitle": "AAPKA SCORE?",
  "scores": [
    {
      "range": "5/5",
      "text": "Asli foodie!",
      "color": "#7CFF4F"
    },
    {
      "range": "3-4",
      "text": "Bahut badhiya",
      "color": "#2EC5FF"
    },
    {
      "range": "0-2",
      "text": "Phir se dekhiye",
      "color": "#FF2E88"
    }
  ],
  "endKicker": "APNA SCORE BATAIYE",
  "endBig": "?/5",
  "endAsk": [
    "Score comment karein",
    "Apne café ki tagline? DM"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "music": "projects/2026-12-neon-stack-reels/audio/r9/tablas-sitars-cut.mp3",
  "musicVolume": 0.4,
  "vo": {
    "h1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/h1.wav",
      "dur": 169
    },
    "t1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/t1.wav",
      "dur": 172
    },
    "t2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/t2.wav",
      "dur": 164
    },
    "t3": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/t3.wav",
      "dur": 204
    },
    "rh": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/rh.wav",
      "dur": 89
    },
    "t4": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/t4.wav",
      "dur": 117
    },
    "t5": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/t5.wav",
      "dur": 132
    },
    "k0": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/k0.wav",
      "dur": 30
    },
    "k1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/k1.wav",
      "dur": 46
    },
    "k2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/k2.wav",
      "dur": 36
    },
    "k3": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/k3.wav",
      "dur": 45
    },
    "k4": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/k4.wav",
      "dur": 76
    },
    "k5": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/k5.wav",
      "dur": 56
    },
    "s1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/s1.wav",
      "dur": 98
    },
    "e1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/e1.wav",
      "dur": 145
    },
    "e2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r9/e2.wav",
      "dur": 99
    }
  }
} as NeonTaglineReelProps;

const NEON_BRANDSTORY_SAMPLE: NeonStoryReelProps = {
  "hook": "$500 SE|SHURU",
  "hookSub": "Ek gaadi ki dikki se, duniya ke sabse bade sportswear brand tak",
  "hookPhoto": "projects/2026-12-neon-stack-reels/images/r8/car.jpg",
  "quizQ": "Nike ka logo kitne mein bana tha?",
  "quizOptions": [
    "$35",
    "$3,500",
    "$35,000"
  ],
  "quizAnswer": 0,
  "quizThink": "Comment mein guess kijiye",
  "chapters": [
    {
      "year": "1964",
      "title": "BLUE RIBBON SPORTS",
      "color": "#2EC5FF",
      "photo": "projects/2026-12-neon-stack-reels/images/r8/track.jpg",
      "cues": [
        "c1",
        "c1b"
      ],
      "captions": [
        "Phil Knight + coach Bill Bowerman: $500-$500",
        "Japan se joote, gaadi ki dikki se bikri"
      ]
    },
    {
      "year": "1971",
      "title": "EK SIMPLE SA LOGO",
      "color": "#FF2E88",
      "visual": "swoosh",
      "price": "$35",
      "answerCue": "c2b",
      "cues": [
        "c2",
        "c2b",
        "c2c"
      ],
      "captions": [
        "Student Carolyn Davidson ne logo banaya",
        "Fees: sirf $35. Sahi jawab: A",
        "Naam: Nike, jeet ki Greek devi"
      ]
    },
    {
      "year": "1971",
      "title": "WAFFLE IRON SOLE",
      "color": "#FFE7B0",
      "photo": "projects/2026-12-neon-stack-reels/images/r8/waffle.jpg",
      "cues": [
        "c3"
      ],
      "captions": [
        "Ghar ke waffle iron se naya sole"
      ]
    },
    {
      "year": "1988",
      "title": "JUST DO IT",
      "color": "#7CFF4F",
      "photo": "projects/2026-12-neon-stack-reels/images/r8/runners.jpg",
      "cues": [
        "c4"
      ],
      "captions": [
        "Teen shabd jo har athlete ko yaad hain"
      ]
    },
    {
      "year": "AAJ",
      "title": "THEN VS NOW",
      "color": "#03FDBC",
      "photo": "projects/2026-12-neon-stack-reels/images/r8/store.jpg",
      "visual": "split",
      "cues": [
        "c5",
        "c5b"
      ],
      "captions": [
        "Saalana kamaai: $40 billion se zyada",
        "Bonus: Davidson ko mile shares + sone ki angoothi"
      ]
    }
  ],
  "rehook": "Asli kahani abhi baaki hai",
  "rehookAfter": 3,
  "split": {
    "thenLabel": "1964",
    "thenText": "$500 + ek gaadi",
    "thenPhoto": "projects/2026-12-neon-stack-reels/images/r8/car.jpg",
    "nowLabel": "AAJ",
    "nowText": "$40B+ har saal",
    "nowPhoto": "projects/2026-12-neon-stack-reels/images/r8/store.jpg"
  },
  "endKicker": "NIKE LOVER KO TAG",
  "endBig": "?",
  "endAsk": [
    "Apne Nike shoes dikhaiye",
    "Photo comment karein"
  ],
  "tagline": "Your words. In neon.",
  "handle": "",
  "logoWordmark": "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png",
  "logoMark": "projects/2026-12-neon-stack-reels/brand/logo-mark.png",
  "music": "projects/2026-12-neon-stack-reels/audio/r8/inspiring-teaser-norm.mp3",
  "musicVolume": 0.4,
  "vo": {
    "h1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/h1.wav",
      "dur": 199
    },
    "q1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/q1.wav",
      "dur": 137
    },
    "c1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c1.wav",
      "dur": 253
    },
    "c1b": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c1b.wav",
      "dur": 91
    },
    "c2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c2.wav",
      "dur": 153
    },
    "c2b": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c2b.wav",
      "dur": 120
    },
    "c2c": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c2c.wav",
      "dur": 113
    },
    "c3": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c3.wav",
      "dur": 158
    },
    "rh": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/rh.wav",
      "dur": 49
    },
    "c4": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c4.wav",
      "dur": 150
    },
    "c5": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c5.wav",
      "dur": 132
    },
    "c5b": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/c5b.wav",
      "dur": 138
    },
    "rm": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/rm.wav",
      "dur": 107
    },
    "e1": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/e1.wav",
      "dur": 130
    },
    "e2": {
      "src": "projects/2026-12-neon-stack-reels/voice/r8/e2.wav",
      "dur": 93
    }
  },
  "roadmapTitle": "NIKE KA ROADMAP"
} as NeonStoryReelProps;

const FEATURE_REEL_SAMPLE: FeatureReelProps = {
  accent: "#1A88D9",
  accent2: "#32CEAD",
  kicker: "NEW TOOL UNLOCKED",
  hook: ["We just added", "14 new tools"],
  highlight: "14",
  emoji: "🤯",
  beats: [
    { title: "3D scenes", sub: "Blender + Three.js" },
    { title: "Code-built films", sub: "Five motion engines" },
    { title: "Local AI images", sub: "ComfyUI on our own machine" },
  ],
  images: ["projects/2026-11-29-toolkit-reels/images/toolkit-1.jpg", "projects/2026-11-29-toolkit-reels/images/toolkit-2.jpg", "projects/2026-11-29-toolkit-reels/images/toolkit-3.jpg"],
  name: "Motion Toolkit",
  tagline: "Every engine on one page",
  licence: "Built into our dashboard",
  music: "library/music/feature-reel-120.mp3",
  logo: "brand/logo/ads-easy-media-icon-round.png",
  handle: "@AdsEasyMedia",
};

const loadJson =(file: string) => fetch(staticFile(file)).then((r) => r.json());

const withSample: CalculateMetadataFunction<VideoProps> = async (args) => {
  let props = args.props;
  if (!props.project) {
    const [project, timeline, brand] = await Promise.all([
      loadJson(`${props.projectPath}/project.json`) as Promise<Project>,
      loadJson(`${props.projectPath}/timeline.json`) as Promise<Timeline>,
      loadJson("brand/brand.json") as Promise<Brand>,
    ]);
    props = { ...props, project, timeline, brand };
  }
  return { ...(await calculateVideoMetadata({ ...args, props })), props };
};

// Documentary sample: load the sample voice (if generated) and size the composition to it.
const withDocVoice: CalculateMetadataFunction<DocSampleProps> = async ({ props }) => {
  const voice = props.voice ?? (await fetch(staticFile(VOICE_FILE)).then((r) => (r.ok ? r.json() : undefined)).catch(() => undefined));
  return { durationInFrames: docTimeline(voice).total, props: { ...props, voice } };
};

// Shorts / Reels: 1080x1920 @ 30fps. Both templates share one engine; the default props are
// samples for Studio — real renders pass a project via --props.
export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="Listicle"
        component={SceneVideo}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={300}
        defaultProps={sample("2026-11-types-of-whales")}
        calculateMetadata={withSample}
      />
      <Composition
        id="Analogy"
        component={SceneVideo}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={300}
        defaultProps={sample("2026-11-body-security-guards")}
        calculateMetadata={withSample}
      />
      <Composition
        id="Explainer"
        component={SceneVideo}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={300}
        defaultProps={sample("2026-11-election-1-big-picture")}
        calculateMetadata={withSample}
      />
      <Composition
        id="Newsroom"
        component={SceneVideo}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={300}
        defaultProps={sample("2026-11-election-1-big-picture")}
        calculateMetadata={withSample}
      />
      {/* Cinematic: 16:9 long-form (YouTube), 1920x1080 — and the same shots laid out for Shorts, 1080x1920 */}
      <Composition
        id="Cinematic"
        component={SceneVideo}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={300}
        defaultProps={sample("2026-11-car-t-cells")}
        calculateMetadata={withSample}
      />
      <Composition
        id="CinematicVertical"
        component={SceneVideo}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={300}
        defaultProps={sample("2026-11-car-t-cells")}
        calculateMetadata={withSample}
      />
      {/* Documentary: paper-collage long-form (16:9) and its Shorts (9:16), project-driven */}
      <Composition id="Documentary" component={SceneVideo} width={1920} height={1080} fps={FPS} durationInFrames={300} defaultProps={sample("library/doc-template/sample-project")} calculateMetadata={withSample} />
      <Composition id="DocumentaryVertical" component={SceneVideo} width={1080} height={1920} fps={FPS} durationInFrames={300} defaultProps={sample("library/doc-template/sample-project")} calculateMetadata={withSample} />
      {/* Documentary template — look-development sample (M-Pesa beat), 16:9 and 9:16 */}
      <Composition id="DocSample" component={DocSample} width={1920} height={1080} fps={30} durationInFrames={DOC_SAMPLE_FRAMES} defaultProps={{}} calculateMetadata={withDocVoice} />
      <Composition id="DocFontBoard" component={FontBoard} width={1920} height={1080} fps={30} durationInFrames={1} />
      <Composition id="DocSampleVertical" component={DocSample} width={1080} height={1920} fps={30} durationInFrames={DOC_SAMPLE_FRAMES} defaultProps={{}} calculateMetadata={withDocVoice} />
      {/* One-camera desk cut (project.cut = "desk"): hand-built world, voice + score + SFX pre-mixed in soundtrack.flac */}
      <Composition
        id="DeskCut"
        component={DeskCut}
        width={1920}
        height={1080}
        fps={FPS}
        durationInFrames={Math.round(DESK_DURATION * FPS)}
        defaultProps={sample("2026-11-ai-week-three-headlines-continuous")}
      />
      {/* Animated wedding invitation reel (#Praharsh): assets in workspace/wedding-invite/reel */}
      <Composition
        id="WeddingInviteReel"
        component={WeddingInviteReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={WEDDING_REEL_FRAMES}
      />
      {/* Snowy & Ginger: code-drawn newborn kittens, lip-synced dialogue (workspace/kitten-reel) */}
      <Composition
        id="KittenReel"
        component={KittenReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={KITTEN_REEL_FRAMES}
      />
      {/* Same reel cut from realistic AI clips: workspace/kitten-reel/real/clips/<shot>.mp4 (see real/PROMPTS.md) */}
      <Composition
        id="KittenRealReel"
        component={KittenRealReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={KITTEN_REAL_FRAMES}
      />
      {/* Same reel with real CC0 kitten photos (workspace/kitten-reel/photo), talking via jaw-drop masks */}
      <Composition
        id="KittenPhotoReel"
        component={KittenPhotoReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={KITTEN_PHOTO_FRAMES}
      />
      {/* Long-form 16:9 parallax invitation film (#Praharsh), 20 scenes; score in workspace/wedding-invite/film */}
      <Composition
        id="WeddingInviteFilm"
        component={WeddingInviteFilm}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={WEDDING_FILM_FRAMES}
      />
      {/* 10-second no-voice feature reel (props: projects/2026-11-29-toolkit-reels/reels/*.json) */}
      <Composition
        id="FeatureReel"
        component={FeatureReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={FEATURE_REEL_FRAMES}
        defaultProps={FEATURE_REEL_SAMPLE}
      />
      {/* Meta cover (Reels) for an fw framework reel: one 1080x1920 frame */}
      <Composition
        id="FwCover"
        component={FwCover}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={{ projectPath: "projects/2026-12-4p-framework-premium" } as FwCoverProps}
        calculateMetadata={async ({ props }) => {
          if (props.project) return { props };
          const [project, brand] = await Promise.all([loadJson(`${props.projectPath}/project.json`), loadJson("brand/brand.json")]);
          return { props: { ...props, project, brand } };
        }}
      />
      <Composition
        id="ChannelBanner"
        component={ChannelBanner}
        width={2048}
        height={1152}
        fps={30}
        durationInFrames={1}
        defaultProps={{ showSafeArea: false }}
      />
      <Composition
        id="SetupTest"
        component={SetupTest}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={60}
      />
      {/* "10 Claude Animation styles" compilation: clips from library/animation-styles/clips/<id>.mp4, placeholders if missing */}
      <Composition
        id="AnimStyleCompilation"
        component={AnimStyleCompilation}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={animSchedule(ANIM_COMP_DEFAULTS).total}
        defaultProps={ANIM_COMP_DEFAULTS}
        calculateMetadata={calculateAnimStyleMetadata}
      />
      {/* One 30 s reel per animation style (props: projects/2026-12-animation-style-reels/props/*.json) */}
      <Composition
        id="StyleReel"
        component={StyleReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={STYLE_REEL_FRAMES}
        defaultProps={STYLE_REEL_SAMPLE}
      />
      {/* The Neon Stack: "guess by number" neon quiz reel (client brand, music only) */}
      <Composition
        id="NeonGuessReel"
        component={NeonGuessReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={NEON_GUESS_FRAMES}
        defaultProps={NEON_GUESS_SAMPLE}
        calculateMetadata={({ props }) => ({ durationInFrames: neonSchedule(props).total })}
      />
      {/* The Neon Stack reel 2: Lights Out quiz (five start lights, voice-driven length) */}
      <Composition
        id="NeonLightsReel"
        component={NeonLightsReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={NEON_LIGHTS_FRAMES}
        defaultProps={NEON_LIGHTS_SAMPLE}
        calculateMetadata={({ props }) => ({ durationInFrames: lightsSchedule(props).total })}
      />
      {/* The Neon Stack reel 3: name the show from one neon line (staged sets, voice-driven length) */}
      <Composition
        id="NeonQuoteReel"
        component={NeonQuoteReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={NEON_QUOTE_FRAMES}
        defaultProps={NEON_QUOTE_SAMPLE}
        calculateMetadata={({ props }) => ({ durationInFrames: quoteSchedule(props).total })}
      />
      {/* The Neon Stack: "100% Chance of Glow" retro weather-report teaser (client script, 23 s) */}
      <Composition id="NeonGlowForecast" component={NeonGlowForecast} width={1080} height={1920} fps={30} durationInFrames={GLOW_FORECAST_FRAMES} defaultProps={{ logoWordmark: "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png", logoMark: "projects/2026-12-neon-stack-reels/brand/logo-mark.png" }} />
      <Composition id="NeonGlowDoctor" component={NeonGlowDoctor} width={1080} height={1920} fps={30} durationInFrames={GLOW_DOCTOR_FRAMES} defaultProps={{ logoWordmark: "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png", logoMark: "projects/2026-12-neon-stack-reels/brand/logo-mark.png" }} />
      <Composition id="NeonGiftBox" component={NeonGiftBox} width={1080} height={1920} fps={30} durationInFrames={GIFT_BOX_FRAMES} defaultProps={{ logoWordmark: "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png", logoMark: "projects/2026-12-neon-stack-reels/brand/logo-mark.png" }} />
      {/* The Neon Stack reel 13: Avengers: Doomsday, guess 5 characters (length follows the voice: props.total) */}
      <Composition id="NeonDoomQuiz" component={NeonDoomQuiz} width={1080} height={1920} fps={30} durationInFrames={DOOM_QUIZ_FRAMES} defaultProps={{ logoWordmark: "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png", logoMark: "projects/2026-12-neon-stack-reels/brand/logo-mark.png" }} calculateMetadata={({ props }) => ({ durationInFrames: props.total ?? DOOM_QUIZ_FRAMES })} />
      {/* The Neon Stack teasers v2 (Reel.pdf reels 2/4/5/6): hook + reel + like/comment/share/follow end slide (props.total) */}
      <Composition id="NeonTeaser" component={NeonTeaser} width={1080} height={1920} fps={30} durationInFrames={TEASER_FRAMES} defaultProps={{ logoWordmark: "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png", logoMark: "projects/2026-12-neon-stack-reels/brand/logo-mark.png", kind: "fire", hookLen: 148, bodyLen: 565, endStart: 705, total: 1067, vo: [], bodyVo: [] } as TeaserProps} calculateMetadata={({ props }) => ({ durationInFrames: props.total ?? TEASER_FRAMES })} />
      {/* The Neon Stack coming-soon engagement reels 15-17 (word / guess / tag), voice-driven (props.total) */}
      <Composition id="NeonComingSoon" component={NeonComingSoon} width={1080} height={1920} fps={30} durationInFrames={COMING_SOON_FRAMES} defaultProps={{ logoWordmark: "projects/2026-12-neon-stack-reels/brand/logo-wordmark.png", logoMark: "projects/2026-12-neon-stack-reels/brand/logo-mark.png", total: COMING_SOON_FRAMES, vo: [], scenes: [] } as ComingSoonProps} calculateMetadata={({ props }) => ({ durationInFrames: props.total ?? COMING_SOON_FRAMES })} />
      {/* The Neon Stack feed posts: carousels + statics (1080x1350), rendered as stills */}
      <Composition id="NeonPost" component={NeonPost} width={POST_W} height={POST_H} fps={30} durationInFrames={NEON_POST_FRAMES} defaultProps={NEON_POST_SAMPLE} />
      {/* The Neon Stack stories (1080x1920, 6 s loops, sticker zone left clear) */}
      {/* The Neon Stack reel 4: "This is your sign" trend */}
      <Composition id="NeonTrendReel" component={NeonTrendReel} width={1080} height={1920} fps={30} durationInFrames={NEON_TREND_FRAMES} defaultProps={NEON_TREND_SAMPLE} calculateMetadata={({ props }) => ({ durationInFrames: trendSchedule(props).total })} />
      {/* The Neon Stack reel 5: Neon Pictionary, desi TV (Hinglish) */}
      <Composition id="NeonDoodleReel" component={NeonDoodleReel} width={1080} height={1920} fps={30} durationInFrames={NEON_DOODLE_FRAMES} defaultProps={NEON_DOODLE_SAMPLE} calculateMetadata={({ props }) => ({ durationInFrames: doodleSchedule(props).total })} />
      {/* The Neon Stack reel 6: how a neon sign is made (animated stand-in) */}
      <Composition id="NeonMakingReel" component={NeonMakingReel} width={1080} height={1920} fps={30} durationInFrames={NEON_MAKING_FRAMES} defaultProps={NEON_MAKING_SAMPLE} calculateMetadata={({ props }) => ({ durationInFrames: makingSchedule(props).total })} />
      <Composition id="NeonGlowUpReel" component={NeonGlowUpReel} width={1080} height={1920} fps={30} durationInFrames={NEON_GLOW_FRAMES} defaultProps={NEON_GLOW_SAMPLE} calculateMetadata={({ props }) => ({ durationInFrames: glowSchedule(props).total })} />
      <Composition id="NeonTaglineReel" component={NeonTaglineReel} width={1080} height={1920} fps={30} durationInFrames={NEON_TAGLINE_FRAMES} defaultProps={NEON_TAGLINE_SAMPLE} calculateMetadata={({ props }) => ({ durationInFrames: taglineSchedule(props).total })} />
      <Composition id="NeonStoryReel" component={NeonStoryReel} width={1080} height={1920} fps={30} durationInFrames={NEON_STORY_FRAMES} defaultProps={NEON_BRANDSTORY_SAMPLE} calculateMetadata={({ props }) => ({ durationInFrames: storySchedule(props).total })} />
      <Composition id="NeonStory" component={NeonStory} width={1080} height={1920} fps={30} durationInFrames={STORY_FRAMES} defaultProps={NEON_STORY_SAMPLE} />
      {/* 30 Din, 30 Brand Kahaniyan thumbnails (stills) */}
      <Composition id="BrandCover" component={BrandCover} width={1080} height={1920} fps={30} durationInFrames={1} defaultProps={BRAND_THUMB_SAMPLE} />
      <Composition id="BrandThumbYT" component={BrandThumbYT} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={BRAND_THUMB_SAMPLE} />
    </>
  );
};
