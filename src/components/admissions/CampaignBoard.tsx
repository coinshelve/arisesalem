import type { CSSProperties } from "react";
import { DaysLeft } from "@/components/admissions/TimeLeaf";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import { dayParts, longDay, plainDay, seatText, type CampaignView } from "@/lib/campaign";
import { seasonName } from "@/lib/classes";
import { offerMessage, openDayMessage, seatMessage } from "@/lib/messages";
import { reveal } from "@/lib/motion";

/**
 * The dated part of the Admissions page: the seats left in each class, an open day and a fee
 * offer, as the school has set them in the admin panel. Each class is a block in the colour of
 * its state, said in words as well, and each is a link that starts a WhatsApp message about
 * that class. A part with nothing set, or whose day has passed, is not drawn; with none of the
 * three, neither is the section.
 */
export function CampaignBoard({ view, today, start }: { view: CampaignView; today: string; start: number }) {
  const { seats, openDay, offer } = view;
  if (!seats && !openDay && !offer) return null;
  const season = seasonName(today, start);

  return (
    <section className="section-tight on-white board" aria-labelledby="board-title" data-place="board">
      <div className="wrap">
        <div className="head-split board-head">
          <h2 id="board-title" className="title-1" {...reveal("rise")}>
            {seats ? `Seats for ${season}` : "Dates this admission season"}
          </h2>
          <p className="lead" {...reveal("rise")}>
            {seats
              ? `As the admissions office counted them on ${plainDay(seats.on)}. A class that is not listed has not been counted yet.`
              : "Set by the admissions office, and taken down once the day has passed."}
          </p>
        </div>

        {seats && (
          <ul className="seat-board" {...reveal("stagger")}>
            {seats.classes.map((line, index) => (
              <li key={line.name} className="seat" data-state={line.state} style={{ "--i": index } as CSSProperties}>
                <WhatsAppLink className="seat-link" message={seatMessage(start, line.name)} place="seats">
                  <span className="seat-class">{line.name}</span>
                  <span className="seat-state">{seatText(line)}</span>
                  <span className="seat-ask">Ask about {line.name}</span>
                </WhatsAppLink>
              </li>
            ))}
          </ul>
        )}

        {(openDay || offer) && (
          <div className="board-dates" data-with-seats={seats ? "" : undefined}>
            {openDay &&
              (() => {
                const parts = dayParts(openDay.date);
                const title = openDay.title || "Open day";
                return (
                  <article className="date-card" data-kind="open-day">
                    <p className="date-leaf" aria-hidden="true">
                      <span className="date-leaf-month">{parts.month.slice(0, 3)}</span>
                      <span className="date-leaf-day">{parts.day}</span>
                      <span className="date-leaf-weekday">{parts.weekday.slice(0, 3)}</span>
                    </p>
                    <div className="date-card-text">
                      <h3 className="title-3">{title}</h3>
                      <p className="date-card-when">
                        <time dateTime={openDay.date}>{longDay(openDay.date)}</time>
                        {openDay.time && `, ${openDay.time}`}
                      </p>
                      {openDay.detail && <p className="date-card-detail">{openDay.detail}</p>}
                      <p className="date-card-action">
                        <WhatsAppLink className="link-arrow" message={openDayMessage(title, longDay(openDay.date))} place="open-day">
                          Book a place on WhatsApp
                        </WhatsAppLink>
                      </p>
                    </div>
                  </article>
                );
              })()}

            {offer && (
              <article className="date-card" data-kind="offer">
                <div className="date-card-text">
                  <h3 className="title-3">{offer.title}</h3>
                  {offer.detail && <p className="date-card-detail">{offer.detail}</p>}
                  {offer.until && (
                    <p className="date-card-when">
                      Until <time dateTime={offer.until}>{longDay(offer.until)}</time>. <DaysLeft date={offer.until} today={today} />
                    </p>
                  )}
                  <p className="date-card-action">
                    <WhatsAppLink className="link-arrow" message={offerMessage(offer.title)} place="offer">
                      Ask about this on WhatsApp
                    </WhatsAppLink>
                  </p>
                </div>
              </article>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
