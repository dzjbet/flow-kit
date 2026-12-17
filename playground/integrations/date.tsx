import { useState } from "react";
import { FlowCalendar } from "../../packages";

export function Integration({ enabled }: { enabled: boolean }) {
  const [date, set] = useState("2028-02-25");
  return <div>
    <FlowCalendar label="预约" value={date} onChange={set}
      disabledDate={enabled ? day => [0, 6].includes(new Date(day).getUTCDay()) : undefined}
      shortcuts={[{ label: "周末", date: "2028-02-26" }, { label: "月底", date: "2028-02-29" }]} />
    <output>预约日期：{date}</output>
  </div>;
}
