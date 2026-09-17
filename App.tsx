import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Section from './components/Section';
import './presentation.css';

const BASE = import.meta.env.BASE_URL;

// ── Static data ────────────────────────────────────────────────────────────

const BIBTEX = `@article{liu2026taco,
     title={TACO: TActile World Model as a Self-COrrector for Scalable Robot Policy Post-Training},
     author={Liu, Shengbang and Jia, Yueru and Yan, Yuyang and Liu, Jiaming and Zhang, Xinran and Feng, Qiuxuan and Guo, Yandong and Zhou, Shiji and Shi, Boxin and Zhang, Shanghang},
     journal={arXiv preprint arXiv:2607.02840},
     year={2026},
     url={https://arxiv.org/abs/2607.02840v2}
   }`;

const CONTRIBUTIONS = [
  {
    title: 'Compositional Tactile World Model',
    desc: 'A visuo-tactile generation model jointly denoises video and force sequences, while an inverse dynamics and value model infers actions and signed task progress.',
    icon: 'fas fa-hand-paper',
  },
  {
    title: 'Recognize–Imagine–Label Loop',
    desc: 'TACO generates local corrections from failure-adjacent states, filters them for kinematic feasibility and tactile plausibility, and selects them by predicted progress gain.',
    icon: 'fas fa-sync-alt',
  },
  {
    title: 'Knowledge-Insulated Post-Training',
    desc: 'Knowledge-insulated tactile adaptation and CFG-RL learn from real experience and imagined corrections using binary advantage labels while keeping the pretrained VLM backbone fixed.',
    icon: 'fas fa-shield-alt',
  },
];

const METHOD_STEPS = [
  {
    num: '01',
    title: 'Recognize',
    main: 'Find the moment where contact starts to go wrong.',
    caption: 'The inverse dynamics and value model (IDVM) estimates signed progress from RGB and tactile inputs to find nonterminal states in failed rollouts where progress stalls or decreases.',
  },
  {
    num: '02',
    title: 'Imagine',
    main: 'The visuo-tactile generation model jointly denoises video and 12D left/right force-torque sequences, conditioned on the anchor observation and task instruction.',
    caption: 'Sample 32 candidates per anchor, each with 49 frames including the anchor.',
  },
  {
    num: '03',
    title: 'Label',
    main: 'The IDVM labels each imagined segment with corrective actions and signed progress scores.',
    caption: 'Action predictions support kinematic checks; progress estimates support candidate ranking.',
  },
  {
    num: '04',
    title: 'Filter & Select',
    main: 'Check kinematic feasibility and tactile plausibility, then retain up to 8 valid corrections with the highest predicted progress gains above the selection threshold.',
    caption: 'Selected corrections receive the positive advantage label.',
  },
  {
    num: '05',
    title: 'Post-Train',
    main: 'Aggregate demonstrations, real rollouts, and selected corrections for CFG-RL policy updates. Freeze the VLM and train the tactile encoder, adaptation layers, and action expert.',
    caption: 'Binary advantage labels condition the action expert through adaRMSNorm. Label dropout enables positive/null-label classifier-free guidance at inference.',
  },
];

const SUCCESS_ROLLOUTS = [
  { file: 'success_flower.mp4', title: 'Insert Flower' },
  { file: 'success_whiteboard.mp4', title: 'Wipe Whiteboard' },
  { file: 'success_bottle.mp4', title: 'Twist Bottle Cap' },
  { file: 'success_xylophone.mp4', title: 'Play Xylophone' },
  { file: 'success_bread.mp4', title: 'Toast Bread' },
  { file: 'success_hanoi.mp4', title: 'Move Hanoi Rings' },
];

const OOD_FLOWER = [
  { file: 'flower_flash.mp4', label: 'Unseen Background' },
  { file: 'flower_yellow.mp4', label: 'Unseen Object' },
  { file: 'flower_pink.mp4', label: 'Unseen Position' },
];

const OOD_WHITEBOARD = [
  { file: 'whiteboard_flash.mp4', label: 'Unseen Background' },
  { file: 'whiteboard.mp4', label: 'Unseen Object' },
  { file: 'whiteboard_position.mp4', label: 'Unseen Position' },
];

const TABLE_COLS = [
  'Insert Flower',
  'Wipe Whiteboard',
  'Twist Bottle Cap',
  'Play Xylophone',
  'Toast Bread',
  'Move Hanoi Rings',
  'Ave',
];

type TableRow =
  | { type: 'group'; label: string }
  | {
      type: 'data';
      method: string;
      taco: boolean;
      values: [number, number][];
      boldFlags?: boolean[][];
    };

const TABLE_ROWS: TableRow[] = [
  {
    type: 'data',
    method: 'Base Policy',
    taco: false,
    values: [[0.500,250],[0.500,151],[0.425,131],[0.450,132],[0.300,183],[0.075,266],[0.375,185.5]],
  },
  { type: 'group', label: 'Iteration 1' },
  {
    type: 'data',
    method: 'RFT',
    taco: false,
    values: [[0.550,274],[0.525,120],[0.500,62],[0.475,128],[0.300,189],[0.050,194],[0.400,161.2]],
  },
  {
    type: 'data',
    method: 'DreamGen',
    taco: false,
    values: [[0.650,232],[0.550,106],[0.450,70],[0.600,130],[0.450,200],[0.150,140],[0.475,146.3]],
  },
  {
    type: 'data',
    method: 'TACO',
    taco: true,
    values: [[0.700,207],[0.550,95],[0.850,56],[0.625,115],[0.675,184],[0.500,130],[0.650,131.2]],
  },
  { type: 'group', label: 'Iteration 2' },
  {
    type: 'data',
    method: 'RFT',
    taco: false,
    values: [[0.525,289],[0.575,133],[0.475,79],[0.525,125],[0.350,177],[0.100,184],[0.425,164.5]],
  },
  {
    type: 'data',
    method: 'DreamGen',
    taco: false,
    values: [[0.650,210],[0.600,111],[0.550,67],[0.800,104],[0.500,185],[0.200,113],[0.550,131.7]],
    boldFlags: [[false,false],[false,false],[false,false],[true,false],[false,false],[false,true],[false,false]],
  },
  {
    type: 'data',
    method: 'TACO',
    taco: true,
    values: [[0.925,169],[0.675,87],[0.975,52],[0.775,97],[0.825,177],[0.775,120],[0.825,117.0]],
    boldFlags: [[true,true],[true,true],[true,true],[false,true],[true,true],[true,false],[true,true]],
  },
];

// ── Taco particle spawner ──────────────────────────────────────────────────

type TacoParticle = { id: number; x: number; y: number; src: string };

const TACO_IMGS = [
  `${BASE}assets/design/flash_taco.png`,
  `${BASE}assets/design/pink_taco.png`,
  `${BASE}assets/design/taco_whiteBG.png`,
];

const TacoSpawner: React.FC = () => {
  const [tacos, setTacos] = React.useState<TacoParticle[]>([]);
  const counter = React.useRef(0);

  React.useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (target.closest('a, button, input, textarea, video, iframe, select, [role="button"]')) return;
      const id = ++counter.current;
      const src = TACO_IMGS[Math.floor(Math.random() * TACO_IMGS.length)];
      setTacos(prev => [...prev, { id, x: e.clientX, y: e.clientY, src }]);
      setTimeout(() => setTacos(prev => prev.filter(t => t.id !== id)), 800);
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <>
      {tacos.map(t => (
        <img
          key={t.id}
          src={t.src}
          className="taco-pop"
          style={{ left: t.x, top: t.y }}
          alt=""
          draggable={false}
        />
      ))}
    </>
  );
};

// ── Sub-components ─────────────────────────────────────────────────────────

const GlowArrow: React.FC<{ delayMs?: number }> = ({ delayMs = 0 }) => (
  <div
    className="flex justify-center py-1"
    style={{
      animation: 'arrowPulse 2s ease-in-out infinite',
      animationDelay: `${delayMs}ms`,
    }}
  >
    <svg width="28" height="42" viewBox="0 0 28 42" fill="none">
      <path
        d="M14 3 L14 36 M7 27 L14 39 L21 27"
        stroke="#8b5cf6"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

const AutoPlayVideo: React.FC<{ src: string; className?: string }> = ({ src, className = '' }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      muted
      playsInline
      controls
      className={`w-full rounded-lg bg-black ${className}`}
      src={src}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
};

const VideoCard: React.FC<{ src: string; title: string; small?: boolean }> = ({ src, title, small }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="video-card rounded-lg overflow-hidden shadow-sm" style={{background:'rgba(255,255,255,0.24)',border:'1px solid rgba(255,255,255,0.55)'}}>
      <div className="relative">
        <video
          ref={videoRef}
          controls
          muted
          playsInline
          loop
          className={`w-full aspect-video object-cover bg-black`}
          src={src}
        >
          <source src={src} type="video/mp4" />
        </video>
        <span className="absolute bottom-2 right-2 text-xs font-semibold text-white px-1.5 py-0.5 rounded pointer-events-none" style={{background:'rgba(0,0,0,0.55)'}}>2× speed</span>
      </div>
      <p className={`px-3 py-2 text-center font-medium text-gray-700 ${small ? 'text-xs' : 'text-sm'}`}>{title}</p>
    </div>
  );
};

// ── Main App ───────────────────────────────────────────────────────────────

const App: React.FC = () => {
  return (
    <div className="min-h-screen font-sans text-gray-900">
      <TacoSpawner />
      <Navbar />

      <main>
        {/* ── 1. Hero ── */}
        <Hero />

        {/* ── 2. Main Video ── */}
        <Section id="video" fullWidth>
          <div className="aspect-video w-full rounded-lg overflow-hidden shadow-md">
            <iframe
              src="https://www.youtube.com/embed/bVZEjTBP0Rk?autoplay=1&mute=1&loop=1&playlist=bVZEjTBP0Rk"
              title="TACO Project Video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </Section>

        {/* ── 3. Abstract ── */}
        <Section id="abstract" title="Abstract">
          <p className="text-justify leading-relaxed text-gray-700 text-base md:text-lg">
            Vision-Language-Action models and World Action Models have shown promising generalization
            in robotic manipulation but remain fragile in contact-rich tasks, where contact perturbations
            can cause failures that are difficult to detect from vision alone. Corrective post-training
            with tactile feedback can improve recovery, but scaling such supervision through human
            intervention is costly. World models can synthesize additional training data, yet vision-only
            generation may produce visually plausible but contact-inconsistent trajectories. We therefore
            introduce <strong>TACO</strong>, a scalable robot policy post-training framework built on a{' '}
            <strong>compositional tactile world model</strong>. Given real rollouts, TACO follows a{' '}
            <strong>Recognize&ndash;Imagine&ndash;Label</strong> loop: an inverse dynamics and value model
            identifies failure-adjacent states using progress estimates, a visuo-tactile generation model
            imagines local corrections by jointly generating video and tactile sequences, and the inverse
            dynamics and value model labels them with corrective actions and progress scores. Candidates
            are filtered for kinematic feasibility and tactile plausibility, then selected by predicted
            progress gain. TACO aggregates demonstrations, real rollouts, and selected corrections for
            iterative post-training. It combines <strong>knowledge-insulated tactile adaptation</strong>{' '}
            with <strong>CFG-RL</strong> using binary advantage labels while keeping the pretrained VLM
            backbone fixed. Experiments on real-world tasks show that TACO improves the average task
            score from <strong>0.375 to 0.825</strong> after two post-training iterations.
          </p>
          <figure className="mt-8">
            <img src={`${BASE}assets/img/paper_img/overview.png`} alt="TACO compositional tactile world model and real-world task score and completion-step results" className="w-full h-auto" />
            <figcaption className="mt-3 text-sm text-gray-600 text-center">TACO turns real rollout failures into local visuo-tactile corrections for scalable robot policy post-training.</figcaption>
          </figure>
        </Section>

        {/* ── 4. Key Contributions ── */}
        <Section id="contributions" title="Key Contributions" kicker="What TACO adds" fullWidth>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CONTRIBUTIONS.map((c, i) => (
              <div key={c.title} className="contribution-card relative flex flex-col p-6 rounded-2xl shadow-sm overflow-hidden" style={{background:'rgba(255,255,255,0.16)',backdropFilter:'blur(12px)',WebkitBackdropFilter:'blur(12px)',border:'1px solid rgba(255,255,255,0.48)'}}>
                <div className="flex items-center justify-between mb-5">
                  <span className="text-4xl font-black text-violet-200/80 leading-none">0{i + 1}</span>
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-purple to-brand-cyan flex items-center justify-center text-white text-lg shadow-sm">
                    <i className={c.icon}></i>
                  </div>
                </div>
                <h3 className="font-bold text-gray-900 text-lg mb-2">{c.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{c.desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── 5. Method ── */}
        <Section id="method" title="Method" kicker="Recognize · Imagine · Label · Update" fullWidth>
          {/* Pipeline figure */}
          <div className="text-center mb-10">
            <img
              src={`${BASE}assets/img/paper_img/pipeline.png`}
              alt="TACO Pipeline"
              className="w-full max-w-5xl mx-auto rounded-lg"
            />
          </div>

          {/* Iterative correction and policy update */}
          <div className="method-timeline">
            {METHOD_STEPS.map((step, i) => (
              <React.Fragment key={step.num}>
                <div className={`method-step method-step-${i + 1}`}>
                  <div className="flex items-start gap-4">
                    <div className="method-number flex-shrink-0 w-11 h-11 rounded-lg flex items-center justify-center font-bold text-sm">
                      {step.num}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-base mb-1">{step.title}</h3>
                      <p className="text-sm text-gray-700 leading-relaxed">{step.main}</p>
                      {step.caption && (
                        <p className="mt-2 text-sm text-gray-600 leading-relaxed">{step.caption}</p>
                      )}
                    </div>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
          <figure className="mt-10">
            <img src={`${BASE}assets/img/paper_img/model_architecture.png`} alt="Visuo-tactile generation, inverse dynamics and value model, and temporal RoPE alignment" className="w-full h-auto" />
            <figcaption className="mt-4 text-sm text-gray-700 leading-relaxed">
              The Wan2.2-TI2V-5B generation model jointly processes video and tactile tokens in DiT self-attention.
              Temporal RoPE follows VAE compression: the initial tactile token aligns with video latent position zero,
              and each subsequent group of four tactile tokens aligns with the next latent position. The first tactile
              reading remains a clean anchor. The IDVM fuses DINOv2 visual features with tactile MLP features to predict
              7D actions and signed progress scores.
            </figcaption>
          </figure>
        </Section>

        {/* ── 6. Results ── */}
        <Section id="results" title="Results" kicker="Real-world evaluation · 6 contact-rich tasks" fullWidth>

          {/* Key stats — bubble layout */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-10">
            <div className="metric-pill rounded-2xl flex flex-col items-center justify-center text-center p-4 shadow-sm" style={{background:'rgba(255,255,255,0.16)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.48)'}}>
              <div className="text-3xl font-bold text-gray-700">6</div>
              <div className="text-xs text-gray-500 leading-tight mt-1">Real-world tasks</div>
            </div>
            <div className="metric-pill rounded-2xl flex flex-col items-center justify-center text-center p-4 shadow-md" style={{background:'rgba(255,228,240,0.28)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)',border:'1px solid rgba(255,150,200,0.42)'}}>
              <div className="text-3xl font-bold text-pink-500">+0.275</div>
              <div className="text-xs text-gray-500 leading-tight mt-1">Task score vs DreamGen</div>
            </div>
            <div className="metric-pill rounded-2xl flex flex-col items-center justify-center text-center p-4 shadow-md" style={{background:'rgba(224,246,255,0.30)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)',border:'1px solid rgba(103,210,255,0.40)'}}>
              <div className="text-4xl font-bold text-brand-cyan">0.825</div>
              <div className="text-xs text-gray-500 leading-tight mt-1">Avg. task score (Iter 2)</div>
            </div>
            <div className="metric-pill rounded-2xl flex flex-col items-center justify-center text-center p-4 shadow-md" style={{background:'rgba(237,226,255,0.30)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)',border:'1px solid rgba(167,139,250,0.40)'}}>
              <div className="text-3xl font-bold text-brand-purple">+0.450</div>
              <div className="text-xs text-gray-500 leading-tight mt-1">Task score vs base policy</div>
            </div>
            <div className="metric-pill rounded-2xl flex flex-col items-center justify-center text-center p-4 shadow-sm" style={{background:'rgba(255,255,255,0.16)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)',border:'1px solid rgba(255,255,255,0.48)'}}>
              <div className="text-xl font-bold text-gray-700">117.0</div>
              <div className="text-xs text-gray-500 leading-tight mt-1">vs 185.5 avg. steps</div>
            </div>
          </div>

          {/* Successful Rollouts */}
          <div className="mb-10">
            <h3 className="text-2xl font-bold text-gray-800 mb-5 text-center">Successful Rollouts</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {SUCCESS_ROLLOUTS.map((v) => (
                <VideoCard
                  key={v.file}
                  src={`${BASE}assets/img/experiment_process/success_rollout/${v.file}`}
                  title={v.title}
                />
              ))}
            </div>
          </div>

          {/* Generalization */}
          <div className="mb-10">
            <h3 className="text-2xl font-bold text-gray-800 mb-5 text-center">Generalization Performance</h3>

            <div className="mb-5">
              <p className="text-sm font-medium text-gray-600 mb-3">Insert Flower</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {OOD_FLOWER.map((v) => (
                  <VideoCard
                    key={v.file}
                    small
                    src={`${BASE}assets/img/experiment_process/ood/${v.file}`}
                    title={v.label}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-600 mb-3">Wipe Whiteboard</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {OOD_WHITEBOARD.map((v) => (
                  <VideoCard
                    key={v.file}
                    small
                    src={`${BASE}assets/img/experiment_process/ood/${v.file}`}
                    title={v.label}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Quantitative Table */}
          <div className="quantitative-results">
            <h3 className="text-2xl font-bold text-gray-800 mb-3 text-center">Quantitative Results</h3>
            <p id="results-table-note" className="table-note">Table I. Task score (TS) and completion steps (CS) across six contact-rich tasks. Each method is evaluated over 40 episodes per task; CS includes successful episodes only.</p>
            <div className="table-scroll" tabIndex={0} role="region" aria-label="Real-world results" aria-describedby="results-table-note">
              <table className="paper-table">
                <caption className="sr-only">Quantitative results from Table I of TACO v2</caption>
                <thead>
                  <tr className="border-b border-white/30" style={{background:'rgba(255,255,255,0.16)'}}>
                    <th scope="col" rowSpan={2} className="method-column">
                      Method
                    </th>
                    {TABLE_COLS.map((col) => (
                      <th key={col} scope="colgroup" colSpan={2} className="task-column">
                        {col}
                      </th>
                    ))}
                  </tr>
                  <tr className="border-b border-white/25" style={{background:'rgba(255,255,255,0.10)'}}>
                    {TABLE_COLS.map((col) => (
                      <React.Fragment key={col}>
                        <th scope="col">TS ↑</th>
                        <th scope="col">CS ↓</th>
                      </React.Fragment>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TABLE_ROWS.map((row, ri) => {
                    if (row.type === 'group') {
                      return (
                        <tr key={ri} className="group-row" style={{background:'rgba(255,255,255,0.10)'}}>
                          <td
                            colSpan={1 + TABLE_COLS.length * 2}
                            className="px-3 py-1.5 text-center text-gray-500 italic border border-white/40"
                          >
                            {row.label}
                          </td>
                        </tr>
                      );
                    }
                    return (
                      <tr
                        key={ri}
                        className={`${row.taco ? 'taco-row' : ''} border-b border-white/30`}
                      >
                        <th scope="row" className="method-column">
                          {row.method}
                        </th>
                        {row.values.map(([ts, cs], ci) => {
                          const boldTS = row.boldFlags?.[ci]?.[0] ?? false;
                          const boldCS = row.boldFlags?.[ci]?.[1] ?? false;
                          return (
                            <React.Fragment key={ci}>
                              <td className={`px-2 py-2 text-center border border-white/40 ${boldTS ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
                                {ts.toFixed(3)}
                              </td>
                              <td className={`px-2 py-2 text-center border border-white/40 ${boldCS ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
                                {ci === TABLE_COLS.length - 1 ? cs.toFixed(1) : cs}
                              </td>
                            </React.Fragment>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </Section>

        {/* ── 7. Action Distribution Analysis ── */}
        <Section id="action-dist" title="Action Distribution Analysis">
          <img
            src={`${BASE}assets/img/paper_img/action_distribution.png`}
            alt="Action distributions for expert demonstrations, base policy, RFT, and two TACO iterations"
            className="w-full max-w-4xl mx-auto block rounded-lg"
          />
        </Section>

        {/* ── 8. Citation ── */}
        <Section id="bibtex" title="Citation">
          <div className="relative group">
            <pre className="p-6 rounded-xl overflow-x-auto text-sm text-gray-700 font-mono whitespace-pre" style={{background:'rgba(255,255,255,0.10)',backdropFilter:'blur(8px)',WebkitBackdropFilter:'blur(8px)',border:'1px solid rgba(255,255,255,0.38)'}}>
              {BIBTEX}
            </pre>
            <button
              className="absolute top-4 right-4 text-gray-600 px-3 py-1.5 rounded-md transition-colors text-xs font-medium" style={{background:'rgba(255,255,255,0.28)',border:'1px solid rgba(255,255,255,0.45)',backdropFilter:'blur(6px)',WebkitBackdropFilter:'blur(6px)'}}
              onClick={() => navigator.clipboard.writeText(BIBTEX)}
              title="Copy to Clipboard"
            >
              <i className="far fa-copy mr-1"></i>Copy
            </button>
          </div>
        </Section>
      </main>

      <footer className="border-t border-white/40 py-10 mt-8" style={{background:'rgba(255,255,255,0.20)',backdropFilter:'blur(10px)',WebkitBackdropFilter:'blur(10px)'}}>
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} TACO Project. All rights reserved.</p>
          <p className="text-gray-400 text-xs mt-2">
            TACO: TActile World Model as a Self-COrrector for Scalable Robot Policy Post-Training
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
