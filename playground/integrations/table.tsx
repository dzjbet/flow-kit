import { useEffect, useState } from "react";
import { FlowTable, type FlowSort } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [query, request] = useState<{ page: number; sort: FlowSort | null }>({ page: 1, sort: null });
  const [result, receive] = useState({ query, rows: [1, 2] });
  useEffect(() => {
    // 模拟服务端一次完成排序和分页，过期请求不能写回。
    const timer = setTimeout(() => {
      const all = [1, 2, 3, 4, 5];
      if (query.sort?.descending) all.reverse();
      receive({ query, rows: all.slice((query.page - 1) * 2, query.page * 2) });
    }, enabled ? 400 : 0);
    return () => clearTimeout(timer);
  }, [query, enabled]);
  return <div style={{ width: "min(100%, 360px)" }}>
    <FlowTable label="模拟远端站点" rows={result.rows} rowKey={String} loading={result.query !== query}
      columns={[{ id: "id", title: "编号", sortable: true, cell: n => `站点 ${n}` }]}
      sort={query.sort} onSortChange={sort => request({ sort, page: 1 })}
      pagination={{ total: 5, page: query.page, pageSize: 2, onChange: page => request({ ...query, page }) }} />
  </div>;
}
