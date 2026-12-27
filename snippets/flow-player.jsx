export const FlowPlayer = ({ label, width, height, nodes, edges, scenarios }) => {
  const [scenario, setScenario] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const root = useRef(null);
  const canvas = useRef(null);
  const steps = scenarios[scenario].steps;
  const current = steps[step];
  const last = step === steps.length - 1;

  // Plays once when it comes into view, unless the reader prefers no motion.
  useEffect(() => {
    if (!root.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setPlaying(true);
        seen.disconnect();
      },
      { threshold: 0.6 },
    );
    seen.observe(root.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    if (last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setStep(step + 1), 2600);
    return () => clearTimeout(timer);
  }, [playing, step, scenario, last]);

  // On a small screen the diagram scrolls sideways: keep the current step visible.
  useEffect(() => {
    const box = canvas.current;
    const node = nodes.find((item) => item.id === current.node);
    if (!box || box.scrollWidth <= box.clientWidth) return;
    const center = ((node.x + node.w / 2) / width) * box.scrollWidth;
    box.scrollTo({ left: center - box.clientWidth / 2, behavior: "smooth" });
  }, [scenario, step]);

  const choose = (index) => {
    setScenario(index);
    setStep(0);
    setPlaying(true);
  };
  const go = (index) => {
    setPlaying(false);
    setStep(index);
  };
  const toggle = () => {
    if (last) setStep(0);
    setPlaying(last || !playing);
  };

  const visited = steps.slice(0, step + 1).map((item) => item.node);

  return (
    <div className="mp-flow not-prose" ref={root} role="group" aria-label={label}>
      <div className="mp-flow-tabs">
        {scenarios.map((item, index) => (
          <button key={item.name} type="button" aria-pressed={index === scenario} onClick={() => choose(index)}>
            {item.name}
          </button>
        ))}
      </div>
      <div className="mp-flow-canvas" ref={canvas}>
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <defs>
            <marker id="mp-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0L10 5L0 10z" className="mp-flow-tip" />
            </marker>
          </defs>
          {edges.map((edge) => (
            <path key={edge.id} d={edge.d} className="mp-flow-edge" markerEnd="url(#mp-arrow)" />
          ))}
          {edges
            .filter((edge) => edge.id === current.edge)
            .map((edge) => (
              <path key={`${scenario}-${step}`} d={edge.d} pathLength="1" className="mp-flow-edge-on" />
            ))}
          {nodes.map((node) => {
            const state = node.id === current.node ? "on" : visited.includes(node.id) ? "seen" : "idle";
            return (
              <g key={node.id} className={`mp-flow-node mp-${node.kind} mp-${state}`}>
                <rect x={node.x} y={node.y} width={node.w} height={node.sub ? 52 : 40} rx="10" />
                <text x={node.x + node.w / 2} y={node.y + (node.sub ? 22 : 25)}>{node.text}</text>
                {node.sub && <text className="mp-flow-sub" x={node.x + node.w / 2} y={node.y + 40}>{node.sub}</text>}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mp-flow-caption" aria-live={playing ? "off" : "polite"}>
        <p><strong>{step + 1}. {current.title}</strong></p>
        <p>{current.text}</p>
      </div>
      <div className="mp-flow-controls">
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0}>Back</button>
        <button type="button" className="mp-flow-play" onClick={toggle}>{playing ? "Pause" : last ? "Replay" : "Play"}</button>
        <button type="button" onClick={() => go(step + 1)} disabled={last}>Next</button>
        <span>{step + 1} / {steps.length}</span>
      </div>
    </div>
  );
};
