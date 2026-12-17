import { useEffect, useState } from "react";
import { FlowAutoComplete, type FlowOption } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [value, set] = useState("");
  const [query, search] = useState("");
  const [result, receive] = useState<{ query: string; options: FlowOption[] }>({ query: "", options: [] });
  useEffect(() => {
    // 模拟按别名查询；取消旧请求，避免过期结果覆盖当前查询。
    const timer = setTimeout(() => receive({ query, options: query === "bj" ? [{ id: "pek", label: "北京" }] : [] }), 300);
    return () => clearTimeout(timer);
  }, [query]);
  return <FlowAutoComplete label="输入 bj 查询北京" value={value} onChange={set} onSearch={search}
    options={result.options} filter={enabled ? false : undefined} loading={query !== result.query}
    error={result.query === "!" && query === "!" ? "模拟查询失败" : undefined} empty="没有匹配的城市" />;
}
