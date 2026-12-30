# SART 2 Extended

A modern Next.js implementation of the Sustained Attention to Response Task (SART 2), based on the open-source PsyToolkit implementation by G. Stoet (psytoolkit.org).

## What the test does

SART 2 measures sustained attention and response inhibition. During each trial:

1. A digit from 1 to 9 appears in a randomly selected font size.
2. The digit is shown for 250 ms and is then replaced with a mask.
3. Participants press the **space bar** for every digit except **3**.
4. Participants withhold their response when the digit is **3**.
5. Incorrect and missed responses receive visual feedback, while successful responses use a green mask.

The app runs an 18-trial training block followed by a main test block. It records the block, trial type, digit, digit-size category, accuracy status, and response time for each trial. Results can be downloaded as a CSV file at the end.

## Extension from the original format

The original PsyToolkit main block contains 225 trials and is approximately 4 minutes 19 seconds long. This implementation extends the main block to **387 trials**, producing a target duration of approximately **7 minutes 20 seconds**.

- Training/practice block: **18 trials** (unchanged)
- Original main test block: **225 trials**
- Extended main test block: **387 trials**
- Digits 1–9 are repeated and shuffled for the larger block
- Trial timing and scoring remain based on the original SART 2 procedure

The extended trial count is defined by `REAL_TRIALS` in `src/app/page.tsx`.

## Trial timing

Each trial uses the same broad timing structure as the source implementation:

- Digit display: 250 ms
- Maximum response window: 1150 ms from trial start
- Correct Go response: remaining time is filled with a green mask
- Wrong No-Go response: 3-second mistake feedback
- Missed Go response: 3-second mistake feedback
- 500 ms clearing delay is applied after mistake feedback

## Run locally

Requirements:

- Node.js 20 or newer
- npm

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To create and run a production build:

```bash
npm run build
npm start
```

## Deploy to Vercel

This project can be deployed through Vercel's GitHub integration:

1. Push the repository to GitHub.
2. Import it into Vercel as a Next.js project.
3. Keep the default build settings, with `npm run build` as the build command.
4. Deploy the project.

Vercel will create preview deployments for branches and an updated production deployment for pushes to the configured production branch.

## Main source files

- `src/app/page.tsx` — test flow, trial engine, timing, scoring, and CSV export
- `src/app/globals.css` — application and test-screen styling
- `src/app/layout.tsx` — application metadata and layout
- `instructions.md` — original PsyToolkit source specification and assignment details
