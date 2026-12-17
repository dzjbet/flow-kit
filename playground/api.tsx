import { useEffect, useState } from "react";
import { FlowButton, FlowDisclosure, FlowSelector, FlowSkeleton } from "../packages";

type Api = typeof import("virtual:flow-api").default;

export function ApiPanel({ names, hint, examples, english, change }: {
  names: string[]; hint: string; examples: { name: string; id: string }[];
  english: boolean; change: (value: boolean) => void;
}) {
  const [open, show] = useState(false);
  const [api, set] = useState<Api>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!open || api) return;
    fail(false);
    import("virtual:flow-api").then(module => set(module.default), () => fail(true));
  }, [open, api]);
  return <div className="api-panel panel">
    <FlowDisclosure title="API 与接入参数" spatial open={open} onChange={show}>
      <FlowSelector label="示例内置文案" items={["中文", "English"]} value={Number(english)} onChange={i => change(!!i)} />
      <p>{hint}</p>
      {api && examples.length > 0 && <div className="api-links">组合案例
        {examples.map(item => <FlowButton key={item.id} size="small" variant="secondary"
          onClick={() => { location.hash = item.id; }}>{item.name}</FlowButton>)}
      </div>}
      {(open || api) && <FlowSkeleton loading={!api} error={failed ? "加载失败，重新展开以重试" : undefined}>
        <p>按公开类型生成。? 表示可选；不同调用模式的参数合并列出。仅列组件声明的属性，原生透传属性省略。</p>
        {api && names.map(name => api[name] && <section key={name}>
          <h3>{name}</h3>
          <dl>{api[name].map(prop => <div key={prop.name}>
            <dt><code>{prop.name}{prop.optional && "?"}</code></dt>
            <dd><code>{prop.types.join(" 或 ")}</code>
              {prop.fallback && <small>默认：{prop.fallback}</small>}
              {prop.description && <small>{prop.description}</small>}
            </dd>
          </div>)}</dl>
        </section>)}
      </FlowSkeleton>}
    </FlowDisclosure>
  </div>;
}
