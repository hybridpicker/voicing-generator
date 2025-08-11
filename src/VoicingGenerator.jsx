import React, { useMemo, useState } from "react";

// ===============================
// Voicing Generator — All 12 roots, JavaScript version
// ===============================

// ---------- Music Theory Constants ----------
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const BASE_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// Scale families with mode definitions
const FAMILIES = {
  Major: {
    family: "Major",
    titleSuffix: "(Ionian)",
    modeNames: ["Ionian", "Dorian", "Phrygian", "Lydian", "Mixolydian", "Aeolian", "Locrian"],
    modeSemis: [
      [0,2,4,5,7,9,11], // Ionian
      [0,2,3,5,7,9,10], // Dorian
      [0,1,3,5,7,8,10], // Phrygian
      [0,2,4,6,7,9,11], // Lydian
      [0,2,4,5,7,9,10], // Mixolydian
      [0,2,3,5,7,8,10], // Aeolian
      [0,1,3,5,6,8,10], // Locrian
    ],
  },
  "Melodic Minor": {
    family: "Melodic Minor",
    titleSuffix: "(Jazz)",
    modeNames: [
      "Melodic Minor",
      "Dorian ♭2",
      "Lydian ♯5",
      "Lydian Dominant",
      "Mixolydian ♭6",
      "Locrian ♮2",
      "Altered",
    ],
    modeSemis: [
      [0,2,3,5,7,9,11], // Melodic minor
      [0,1,3,5,7,9,10], // Dorian b2
      [0,2,4,6,8,9,11], // Lydian #5
      [0,2,4,6,7,9,10], // Lydian dominant
      [0,2,4,5,7,8,10], // Mixolydian b6
      [0,2,3,5,6,8,10], // Locrian #2
      [0,1,3,4,6,8,10], // Altered
    ],
  },
  "Harmonic Minor": {
    family: "Harmonic Minor",
    titleSuffix: "",
    modeNames: [
      "Harmonic Minor",
      "Locrian ♮6",
      "Ionian ♯5",
      "Dorian ♯4",
      "Phrygian Dominant",
      "Lydian ♯2",
      "Super-Locrian ♭♭7",
    ],
    modeSemis: [
      [0,2,3,5,7,8,11],  // Harmonic minor
      [0,1,3,5,6,9,10],  // Locrian nat6
      [0,2,4,5,8,9,11],  // Ionian #5
      [0,2,3,6,7,9,10],  // Dorian #4
      [0,1,4,5,7,8,10],  // Phrygian dominant
      [0,3,4,6,7,9,11],  // Lydian #2
      [0,1,3,4,6,8,9],   // Super-Locrian bb7
    ],
  },
  "Harmonic Major": {
    family: "Harmonic Major",
    titleSuffix: "(Ionian ♭6)",
    modeNames: [
      "Harmonic Major (Ionian ♭6)",
      "Dorian ♭5",
      "Phrygian ♭4",
      "Lydian ♭3",
      "Mixolydian ♭2",
      "Lydian ♯2 ♯5",
      "Locrian ♭♭7",
    ],
    modeSemis: [
      [0,2,4,5,7,8,11],  // Harmonic major
      [0,2,3,5,6,9,10],  // Dorian b5
      [0,1,3,4,7,8,10],  // Phrygian b4
      [0,2,3,6,7,9,11],  // Lydian b3
      [0,1,4,5,7,9,10],  // Mixolydian b2
      [0,3,4,6,8,9,11],  // Lydian #2 #5
      [0,1,3,4,6,8,9],   // Locrian bb7
    ],
  },
};

// Associated chord types for each mode
const MODE_CHORDS = {
  Major: ["maj7", "m7", "m7", "maj7(♯11)", "7", "m7", "m7♭5"],
  "Melodic Minor": ["m(maj7)", "m7♭9", "maj7♯5", "7(♯11)", "7(♭13)", "m7♭5", "7alt"],
  "Harmonic Minor": ["m(maj7)", "m7♭5", "maj7♯5", "m7", "7(♭9,♭13)", "maj7", "dim7"],
  "Harmonic Major": ["maj7(♭13)", "m7♭5", "m7♭9", "m(maj7)", "7(♭9)", "maj7♯5", "dim7"],
};

// Avoid intervals per mode (Berklee style)
const AVOID_INTERVALS = {
  Major: [["11"], [], ["♭9", "♭13"], [], ["11"], ["♭13"], ["♭9"]],
  "Melodic Minor": [[], ["♭9"], ["11"], ["11"], ["11"], [], []],
  "Harmonic Minor": [["♭13"], ["♭9"], ["11"], [], ["11"], ["11"], ["♭9"]],
  "Harmonic Major": [["11", "♭13"], ["♭9"], ["♭9"], [], ["11"], ["11"], ["♭9"]],
};

// ---------- Helper Functions ----------
function spellEnglish(letter, acc) {
  if (acc === 0) return letter;
  return acc > 0 ? letter + "#".repeat(acc) : letter + "b".repeat(-acc);
}

function nameForPc(pc, pref) {
  if (pref === "sharp") {
    const map = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    return map[(pc % 12 + 12) % 12];
  } else {
    const map = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
    return map[(pc % 12 + 12) % 12];
  }
}

function resolvePref(pc, pref) {
  if (pref !== "auto") return pref;
  const sharpPcs = new Set([1, 6]);
  const flatPcs = new Set([3, 8, 10]);
  if (sharpPcs.has(pc)) return "sharp";
  if (flatPcs.has(pc)) return "flat";
  return "sharp";
}

function signedDelta(base, target) {
  let d = ((target - base + 12) % 12);
  if (d > 6) d -= 12;
  if (d < -2) d = -2;
  if (d > 2) d = 2;
  return d;
}

function spellScale(tonicLetter, tonicPc, degreeSemis, pref) {
  const letters = LETTERS;
  const startIdx = letters.indexOf(tonicLetter);
  const result = [];
  for (let i = 0; i < degreeSemis.length; i++) {
    const letter = letters[(startIdx + i) % letters.length];
    const basePc = BASE_PC[letter];
    const targetPc = (tonicPc + degreeSemis[i]) % 12;
    const acc = signedDelta(basePc, targetPc);
    result.push(spellEnglish(letter, acc));
  }
  return result;
}

function intervalLabelFromSemis(semi, chordType = "") {
  const s = ((semi % 12) + 12) % 12;
  const isMinorChord = chordType.includes("m") && !chordType.includes("maj7");
  
  switch (s) {
    case 1: return "♭9";
    case 2: return "9";
    case 3: return isMinorChord ? "♭3" : "♯9";
    case 4: return "3";
    case 5: return "11";
    case 6: return "♯11";
    case 7: return "5";
    case 8: return "♭13";
    case 9: return "13";
    case 10: return "♭7";
    case 11: return "maj7";
    case 0:
    default: return "1";
  }
}

function kCombinations(arr, k) {
  const res = [];
  function rec(start, combo) {
    if (combo.length === k) { res.push([...combo]); return; }
    for (let i = start; i < arr.length; i++) rec(i + 1, [...combo, arr[i]]);
  }
  rec(0, []); 
  return res;
}

// ---------- Main Component ----------
export default function VoicingGeneratorApp() {
  const [familyKey, setFamilyKey] = useState("Major");
  const [modeIndex, setModeIndex] = useState(0);
  const [requireBothGuides, setRequireBothGuides] = useState(false);
  const [enforceAvoid, setEnforceAvoid] = useState(true);
  const [tonicPc, setTonicPc] = useState(0);
  const [accPref, setAccPref] = useState("auto");

  const family = FAMILIES[familyKey];
  const resolvedPref = resolvePref(tonicPc, accPref);
  const tonicName = nameForPc(tonicPc, resolvedPref);
  const tonicLetter = tonicName[0];

  // Current mode intervals
  const currentModeSemis = useMemo(() => family.modeSemis[modeIndex], [family, modeIndex]);

  // Build spelled notes for the selected mode
  const modeScaleNotes = useMemo(
    () => spellScale(tonicLetter, tonicPc, currentModeSemis, resolvedPref),
    [tonicLetter, tonicPc, currentModeSemis, resolvedPref]
  );

  const modeRootName = modeScaleNotes[0];
  const modeRootSemiAbs = tonicPc;

  // Degree objects with absolute PCs
  const degrees = currentModeSemis.map((s, i) => ({ 
    name: modeScaleNotes[i], 
    absPc: (tonicPc + s) % 12 
  }));

  const degree3 = degrees[2];
  const degree7 = degrees[6];
  
  const modeTonesNoRoot = useMemo(
    () => [degrees[1], degrees[2], degrees[3], degrees[4], degrees[5], degrees[6]],
    [degrees]
  );

  // Generate all unique 3-note combinations
  const allCombos = useMemo(() => kCombinations(modeTonesNoRoot, 3), [modeTonesNoRoot]);

  // Guide-tone predicates
  const has3 = (combo) => combo.some((n) => n.name === degree3.name);
  const has7 = (combo) => combo.some((n) => n.name === degree7.name);

  // Get mode chord and avoid intervals BEFORE using them
  const modeName = family.modeNames[modeIndex];
  const modeChord = MODE_CHORDS[familyKey][modeIndex];
  const fullChordName = `${tonicName}${modeChord}`;
  const avoidLabels = new Set(AVOID_INTERVALS[familyKey][modeIndex] || []);

  const comboHasAvoid = (combo) => {
    if (!enforceAvoid || avoidLabels.size === 0) return false;
    for (const n of combo) {
      const semiDiff = ((n.absPc - modeRootSemiAbs) % 12 + 12) % 12;
      const lab = intervalLabelFromSemis(semiDiff, modeChord);
      if (avoidLabels.has(lab)) return true;
    }
    return false;
  };

  const filteredCombos = allCombos.filter((combo) => {
    const guideOk = requireBothGuides ? has3(combo) && has7(combo) : has3(combo) || has7(combo);
    if (!guideOk) return false;
    if (comboHasAvoid(combo)) return false;
    return true;
  });

  const voicings = filteredCombos.map((combo) => {
    const decorated = combo.map((n) => {
      const degreeIndex = modeScaleNotes.indexOf(n.name) + 1;
      let role = "Chord";
      if (degreeIndex === 3 || degreeIndex === 7) role = "Guide";
      else if (degreeIndex === 2 || degreeIndex === 4 || degreeIndex === 6) role = "Tension";
      const semiDiff = ((n.absPc - modeRootSemiAbs) % 12 + 12) % 12;
      const interval = intervalLabelFromSemis(semiDiff, modeChord);
      return { ...n, degreeIndex, role, interval };
    });
    
    decorated.sort((a, b) => a.degreeIndex - b.degreeIndex);
    const guideNotes = decorated.filter((d) => d.role === "Guide").map((d) => d.name);
    return {
      notes: decorated,
      guideNotes,
      asText: decorated.map((d) => `${d.name} (${d.interval}${d.role === "Guide" ? ", Guide" : ""})`).join(" • "),
    };
  });

  return (
    <div className="app-container">
      <div className="content-wrapper space-y-6 fade-in">
        <header className="app-header">
          <h1 className="app-title">Voicing Generator</h1>
          <p className="app-subtitle">
            Generate sophisticated 3-note voicings <em>without the root</em> for each mode of major scale families. 
            Transposable to <strong>all 12 tonics</strong> with Berklee avoid-note filtering for authentic jazz harmony.
          </p>
        </header>

        <section className="control-grid">
          <div className="space-y-2">
            <label className="form-label">Tonic</label>
            <select
              className="form-select"
              value={tonicPc}
              onChange={(e) => setTonicPc(parseInt(e.target.value, 10))}
            >
              {Array.from({ length: 12 }, (_, pc) => {
                const name = nameForPc(pc, resolvedPref);
                return <option key={pc} value={pc}>{name}</option>;
              })}
            </select>
            <label className="text-xs text-slate-500">
              Spelling preference
              <select
                className="ml-2 px-2 py-1 text-xs border border-slate-200 rounded bg-white"
                value={accPref}
                onChange={(e) => setAccPref(e.target.value)}
              >
                <option value="auto">Auto</option>
                <option value="sharp">Prefer ♯</option>
                <option value="flat">Prefer ♭</option>
              </select>
            </label>
          </div>

          <div className="space-y-2">
            <label className="form-label">Scale Family</label>
            <select
              className="form-select"
              value={familyKey}
              onChange={(e) => { setFamilyKey(e.target.value); setModeIndex(0); }}
            >
              {Object.keys(FAMILIES).map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
            <div className="text-xs text-slate-500">
              Mode scale: <span className="font-medium text-slate-700">{tonicName} {modeName}</span> → {modeScaleNotes.join(" – ")}
            </div>
          </div>

          <div className="space-y-2">
            <label className="form-label">Mode</label>
            <select
              className="form-select"
              value={modeIndex}
              onChange={(e) => setModeIndex(parseInt(e.target.value, 10))}
            >
              {family.modeNames.map((name, idx) => (
                <option key={idx} value={idx}>{idx + 1}. {name}</option>
              ))}
            </select>
            <div className="text-xs text-slate-500">Root: <span className="font-medium text-slate-700">{tonicName}</span></div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="info-panel">
            <h2 className="heading-secondary mb-4">Mode Information</h2>
            <div className="info-grid space-y-4">
              <div className="mode-info-item">
                <div className="mode-info-label">Mode Name</div>
                <div className="mode-info-value">{modeName}</div>
              </div>
              <div className="mode-info-item">
                <div className="mode-info-label">Associated Chord</div>
                <div className="chord-name">{fullChordName}</div>
              </div>
              <div className="mode-info-item">
                <div className="mode-info-label">Available Tones</div>
                <div className="mode-info-value text-mono">
                  {modeTonesNoRoot.map((n) => n.name).join(" – ")}
                </div>
              </div>
              <div className="mode-info-item">
                <div className="mode-info-label">Guide Tones</div>
                <div className="mode-info-value">
                  <span className="note-badge note-badge-guide mr-2">3rd: {degree3.name}</span>
                  <span className="note-badge note-badge-guide">7th: {degree7.name}</span>
                </div>
              </div>
              <div className="mode-info-item">
                <div className="mode-info-label">Avoid Intervals</div>
                <div className="mode-info-value">
                  {[...avoidLabels].length ? [...avoidLabels].join(", ") : "None"}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="heading-secondary">
                Voicings for {fullChordName}
              </h2>
              <p className="text-description mt-1">
                3-note combinations, rootless{requireBothGuides ? ", requires both guide tones" : ", minimum one guide tone"}. 
                Guide tones (3rd/7th), tensions (9th/11th/13th), avoid-notes filtered.
              </p>
            </div>
            <div className="text-sm text-slate-500">
              {voicings.length} voicing{voicings.length !== 1 ? 's' : ''} found
            </div>
          </div>
          
          <div className="card">
            {voicings.length === 0 ? (
              <div className="card-content text-center text-slate-500">
                <div className="text-lg mb-2">No voicings found</div>
                <div className="text-sm">Try adjusting the filter settings</div>
              </div>
            ) : (
              <div className="voicing-list">
                {voicings.map((v, idx) => (
                  <div key={idx} className="voicing-item">
                    <div className="flex-1">
                      <div className="voicing-notes mb-2">
                        <span className="text-mono text-slate-600 mr-3">{idx + 1}.</span>
                        {v.notes.map((d, i) => (
                          <span key={i} className={`note-badge ${
                            d.role === "Guide" ? "note-badge-guide" : 
                            d.role === "Tension" ? "note-badge-tension" : 
                            "note-badge-chord"
                          }`}>
                            {d.name} <span className="text-xs opacity-75">({d.interval})</span>
                          </span>
                        ))}
                      </div>
                      {v.guideNotes.length > 0 && (
                        <div className="voicing-meta">
                          Guide tones: {v.guideNotes.join(", ")}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="option-grid">
          <div className="flex items-center space-x-3">
            <input 
              type="checkbox" 
              id="both-guides"
              className="form-checkbox"
              checked={requireBothGuides} 
              onChange={(e) => setRequireBothGuides(e.target.checked)} 
            />
            <label htmlFor="both-guides" className="text-sm text-slate-700 cursor-pointer">
              Require both guide tones
            </label>
          </div>
          <div className="flex items-center space-x-3">
            <input 
              type="checkbox" 
              id="avoid-notes"
              className="form-checkbox"
              checked={enforceAvoid} 
              onChange={(e) => setEnforceAvoid(e.target.checked)} 
            />
            <label htmlFor="avoid-notes" className="text-sm text-slate-700 cursor-pointer">
              Enforce avoid-note filtering
            </label>
          </div>
        </section>

        <footer className="app-footer">
          <p>
            Voicing Generator uses diatonic letter sequences with intelligent accidental handling. 
            Auto-spelling selects optimal sharp/flat preferences per tonic. 
            Avoid-note definitions follow Berklee Jazz Harmony principles.
          </p>
        </footer>
      </div>
    </div>
  );
}