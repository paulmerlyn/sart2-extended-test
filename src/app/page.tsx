"use client";

import { useEffect, useRef, useState } from "react";

type BlockType = "training" | "realtest";
type Screen =
  | "welcome"
  | "trainingInstructions"
  | "countdown"
  | "trial"
  | "trainingFeedback"
  | "realInstructions"
  | "realFeedback"
  | "complete";

type TrialPhase = "digit" | "mask" | "maskGreen" | "wrong" | "missed" | "blank";

type TrialRecord = {
  blockName: BlockType;
  blockNumber: 1 | 2;
  trialType: 0 | 1;
  digit: number;
  digitSize: number;
  status: 0 | 1;
  rt: number;
};

const TRAINING_TRIALS = 18;
const REAL_TRIALS = 387;

function shuffleNoRepeat(values: number[]) {
  const shuffled = [...values];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  for (let i = 1; i < shuffled.length; i += 1) {
    if (shuffled[i] === shuffled[i - 1]) {
      let replacement = i + 1;
      while (replacement < shuffled.length && shuffled[replacement] === shuffled[i]) {
        replacement += 1;
      }
      if (replacement < shuffled.length) {
        [shuffled[i], shuffled[replacement]] = [shuffled[replacement], shuffled[i]];
      }
    }
  }
  return shuffled;
}

function makeDigits(count: number) {
  const repeats = Math.ceil(count / 9);
  const source = Array.from({ length: repeats }, () =>
    Array.from({ length: 9 }, (_, index) => index + 1),
  ).flat();
  return shuffleNoRepeat(source.slice(0, count));
}

function summarize(records: TrialRecord[], blockNumber: 1 | 2) {
  const block = records.filter((record) => record.blockNumber === blockNumber);
  const go = block.filter((record) => record.trialType === 1);
  const noGo = block.filter((record) => record.trialType === 0);
  const goMistakes = go.filter((record) => record.status === 0).length;
  const noGoMistakes = noGo.filter((record) => record.status === 0).length;
  return {
    totalGo: go.length,
    goMistakes,
    goMistakesPercent: go.length ? (goMistakes / go.length) * 100 : 0,
    totalNoGo: noGo.length,
    noGoMistakes,
    noGoMistakesPercent: noGo.length ? (noGoMistakes / noGo.length) * 100 : 0,
  };
}

function getNow() {
  return performance.now();
}

function getRandomFontIndex() {
  return 2 + Math.floor(Math.random() * 5);
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [countdown, setCountdown] = useState(3);
  const [trialPhase, setTrialPhase] = useState<TrialPhase>("blank");
  const [currentDigit, setCurrentDigit] = useState(1);
  const [digitSize, setDigitSize] = useState(72);
  const [records, setRecords] = useState<TrialRecord[]>([]);
  const [trialNumber, setTrialNumber] = useState(0);
  const [activeBlock, setActiveBlock] = useState<BlockType>("training");

  const blockRef = useRef<BlockType>("training");
  const digitsRef = useRef<number[]>([]);
  const trialIndexRef = useRef(0);
  const trialRef = useRef({
    active: false,
    responded: false,
    startTime: 0,
    digit: 1,
    digitSizeIndex: 1,
  });
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];
  };

  const addTimer = (callback: () => void, delay: number) => {
    const timer = window.setTimeout(callback, delay);
    timersRef.current.push(timer);
  };

  useEffect(() => () => clearTimers(), []);

  const recordTrial = (status: 0 | 1, rt: number) => {
    const record: TrialRecord = {
      blockName: blockRef.current,
      blockNumber: blockRef.current === "training" ? 1 : 2,
      trialType: trialRef.current.digit === 3 ? 0 : 1,
      digit: trialRef.current.digit,
      digitSize: trialRef.current.digitSizeIndex,
      status,
      rt: Math.round(rt),
    };
    setRecords((previous) => [...previous, record]);
  };

  const finishBlock = () => {
    clearTimers();
    trialRef.current.active = false;
    if (blockRef.current === "training") {
      setScreen("trainingFeedback");
    } else {
      setScreen("realFeedback");
    }
  };

  const goToNextTrial = () => {
    const trialCount = blockRef.current === "training" ? TRAINING_TRIALS : REAL_TRIALS;
    trialIndexRef.current += 1;
    if (trialIndexRef.current >= trialCount) {
      finishBlock();
      return;
    }
    beginTrial();
  };

  const showMiss = (rt: number) => {
    recordTrial(0, rt);
    setTrialPhase("missed");
    addTimer(() => setTrialPhase("blank"), 3000);
    addTimer(goToNextTrial, 3500);
  };

  const showWrong = (rt: number) => {
    recordTrial(0, rt);
    setTrialPhase("wrong");
    addTimer(() => setTrialPhase("blank"), 3000);
    addTimer(goToNextTrial, 3500);
  };

  const scheduleCorrectGoFinish = () => {
    const elapsed = getNow() - trialRef.current.startTime;
    const remainder = Math.max(0, 1150 - elapsed);
    setTrialPhase("maskGreen");
    addTimer(goToNextTrial, remainder);
  };

  const beginTrial = () => {
    clearTimers();
    const digit = digitsRef.current[trialIndexRef.current];
    const randomFontIndex = getRandomFontIndex();
    const digitSizeIndex = randomFontIndex - 1;
    const sizeMap: Record<number, number> = {
      1: 72,
      2: 94,
      3: 100,
      4: 120,
      5: 120,
    };

    trialRef.current = {
      active: true,
      responded: false,
      startTime: getNow(),
      digit,
      digitSizeIndex,
      };
    setCurrentDigit(digit);
    setDigitSize(sizeMap[digitSizeIndex] ?? 72);
    setTrialPhase("digit");
    setTrialNumber(trialIndexRef.current + 1);

    addTimer(() => {
      if (!trialRef.current.responded) {
        setTrialPhase("mask");
      } else if (trialRef.current.digit !== 3) {
        const elapsed = getNow() - trialRef.current.startTime;
        if (elapsed < 1150) scheduleCorrectGoFinish();
      }
    }, 250);

    addTimer(() => {
      if (!trialRef.current.active || trialRef.current.responded) return;
      if (trialRef.current.digit === 3) {
        trialRef.current.responded = true;
        recordTrial(1, 1150);
        goToNextTrial();
      } else {
        trialRef.current.responded = true;
        showMiss(1150);
      }
    }, 1150);
  };

  const beginBlock = (block: BlockType) => {
    blockRef.current = block;
    setActiveBlock(block);
    trialIndexRef.current = 0;
    digitsRef.current = makeDigits(block === "training" ? TRAINING_TRIALS : REAL_TRIALS);
    setScreen("trial");
    beginTrial();
  };

  const beginCountdown = (block: BlockType) => {
    clearTimers();
    blockRef.current = block;
    setActiveBlock(block);
    setCountdown(3);
    setScreen("countdown");
    addTimer(() => setCountdown(2), 1000);
    addTimer(() => setCountdown(1), 2000);
    addTimer(() => beginBlock(block), 3000);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat) return;
      event.preventDefault();
      if (screen === "trial") {
        if (trialRef.current.active && !trialRef.current.responded) {
          const rt = getNow() - trialRef.current.startTime;
          trialRef.current.responded = true;
          if (trialRef.current.digit === 3) {
            clearTimers();
            showWrong(rt);
          } else {
            recordTrial(1, rt);
            clearTimers();
            if (rt >= 250) scheduleCorrectGoFinish();
            else addTimer(() => scheduleCorrectGoFinish(), 250 - rt);
          }
        }
      } else if (screen === "trainingFeedback" || screen === "realFeedback") {
        if (screen === "trainingFeedback") setScreen("realInstructions");
        else setScreen("complete");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [screen]);

  const trainingSummary = summarize(records, 1);
  const realSummary = summarize(records, 2);

  const exportCsv = () => {
    const header = ["blockname", "blocknumber", "trialtype", "digit", "digitsize", "sartstatus", "RT"];
    const rows = records.map((record) => [
      record.blockName,
      record.blockNumber,
      record.trialType,
      record.digit,
      record.digitSize,
      record.status,
      record.rt,
    ]);
    const csv = [header, ...rows].map((row) => row.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sart2-results.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const restart = () => {
    clearTimers();
    setRecords([]);
    setTrialNumber(0);
    setScreen("welcome");
  };

  if (screen === "trial") {
    const trialTotal = activeBlock === "training" ? TRAINING_TRIALS : REAL_TRIALS;
    return (
      <main className={`trial-stage trial-phase-${trialPhase}`}>
        {trialPhase === "digit" && (
          <div className="sart-digit" style={{ fontSize: `${digitSize}px` }}>
            {currentDigit}
          </div>
        )}
        {trialPhase === "mask" && <div className="mask">X</div>}
        {trialPhase === "maskGreen" && <div className="mask mask-green">X</div>}
        {trialPhase === "wrong" && <div className="feedback-mark wrong-mark">Wrong!</div>}
        {trialPhase === "missed" && <div className="feedback-mark missed-mark">Missed!</div>}
        <div className="trial-counter">
          {activeBlock === "training" ? "Training" : "Test"} · {trialNumber}/{trialTotal}
        </div>
      </main>
    );
  }

  if (screen === "countdown") {
    return (
      <main className="info-stage">
        <div className="countdown" aria-live="assertive">{countdown}</div>
      </main>
    );
  }

  if (screen === "trainingFeedback") {
    return (
      <main className="info-stage feedback-stage">
        <section className="panel results-panel">
          <p className="eyebrow">Training complete</p>
          <h1>Well done</h1>
          <h2>Results in training block</h2>
          <Results summary={trainingSummary} />
          <button className="primary-button" onClick={() => setScreen("realInstructions")}>
            Continue to the test
          </button>
        </section>
      </main>
    );
  }

  if (screen === "realFeedback") {
    return (
      <main className="info-stage feedback-stage">
        <section className="panel results-panel">
          <p className="eyebrow">Test complete</p>
          <h1>Well done</h1>
          <h2>Results in real test block</h2>
          <Results summary={realSummary} />
          <button className="primary-button" onClick={() => setScreen("complete")}>
            Finish
          </button>
        </section>
      </main>
    );
  }

  if (screen === "complete") {
    return (
      <main className="info-stage">
        <section className="panel narrow-panel">
          <p className="eyebrow">SART 2</p>
          <h1>Thank you</h1>
          <p>You have completed the experiment.</p>
          <div className="button-row">
            <button className="primary-button" onClick={exportCsv}>Download CSV</button>
            <button className="secondary-button" onClick={restart}>Start again</button>
          </div>
        </section>
      </main>
    );
  }

  if (screen === "trainingInstructions" || screen === "realInstructions") {
    const real = screen === "realInstructions";
    return (
      <main className="info-stage">
        <section className="panel">
          <p className="eyebrow">{real ? "Real test" : "Training block"}</p>
          <h1>{real ? "Main test instructions" : "SART 2 instructions"}</h1>
          <p>
            A number will appear briefly on the screen, followed by a mask.
          </p>
          <div className="instruction-grid">
            <div><strong>Press the space bar</strong><span>for every number except <b>3</b></span></div>
            <div><strong>Do not press</strong><span>when the number is <b>3</b></span></div>
          </div>
          <p className="muted">Respond as quickly and accurately as possible. You may use the space bar or press the button below.</p>
          <button
            className="primary-button"
            onClick={() => beginCountdown(real ? "realtest" : "training")}
          >
            {real ? "Start 387-trial test" : "Start training"}
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="info-stage">
      <section className="panel narrow-panel">
        <p className="eyebrow">Sustained Attention to Response Task</p>
        <h1>SART 2</h1>
        <p>
          This task measures responses to rapidly presented digits. It includes a short training block followed by the main test.
        </p>
        <button className="primary-button" onClick={() => setScreen("trainingInstructions")}>
          Begin
        </button>
      </section>
    </main>
  );
}

function Results({ summary }: { summary: ReturnType<typeof summarize> }) {
  return (
    <dl className="results-grid">
      <div><dt>Number Go trials</dt><dd>{summary.totalGo}</dd></div>
      <div><dt>Number Go mistakes</dt><dd>{summary.goMistakes}</dd></div>
      <div><dt>Go mistakes</dt><dd>{summary.goMistakesPercent.toFixed(1)}%</dd></div>
      <div><dt>Number No-Go trials</dt><dd>{summary.totalNoGo}</dd></div>
      <div><dt>Number No-Go mistakes</dt><dd>{summary.noGoMistakes}</dd></div>
      <div><dt>No-Go mistakes</dt><dd>{summary.noGoMistakesPercent.toFixed(1)}%</dd></div>
    </dl>
  );
}
