import { dayParts, longDay } from "@/lib/campaign";

/** New enquiries on each of the last fourteen days: one bar to a day, its count on it, and the same as a table for a screen reader. */
export function EnquiryDays({ days }: { days: Array<{ day: string; count: number }> }) {
  const most = Math.max(...days.map(({ count }) => count), 1);
  const total = days.reduce((sum, { count }) => sum + count, 0);
  return (
    <figure className="days-chart">
      <figcaption>
        <strong>{total}</strong> {total === 1 ? "enquiry" : "enquiries"} in the last {days.length} days
      </figcaption>
      <div className="days-bars" aria-hidden="true">
        {days.map(({ day, count }, index) => (
          <div key={day} className="days-bar" data-today={index === days.length - 1 ? "" : undefined} title={`${longDay(day)}: ${count}`}>
            <span className="days-count">{count > 0 ? count : ""}</span>
            <span className="days-fill" style={{ height: `${(count / most) * 100}%` }} />
            <span className="days-name">{index === days.length - 1 ? "Today" : dayParts(day).day}</span>
          </div>
        ))}
      </div>
      <div className="sr-only">
        <table>
          <caption>New enquiries by day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Enquiries</th>
            </tr>
          </thead>
          <tbody>
            {days.map(({ day, count }) => (
              <tr key={day}>
                <th scope="row">{longDay(day)}</th>
                <td>{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
