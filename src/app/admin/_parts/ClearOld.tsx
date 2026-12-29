"use client";

import { useState, useTransition } from "react";
import { deleteLeadsAction } from "../_actions/leads";
import { useSay } from "./Say";

/** Offers to delete finished enquiries more than a year old. A parent's details are kept only while they are of use. */
export function ClearOld({ ids }: { ids: string[] }) {
  const say = useSay();
  const [sure, setSure] = useState(false);
  const [pending, start] = useTransition();
  const what = `${ids.length} finished ${ids.length === 1 ? "enquiry" : "enquiries"} more than a year old`;

  return (
    <div className="slab clear-old">
      <p>
        The book holds {what}.{sure && " Deleted enquiries cannot be brought back, so download the book first if you may need them."}
      </p>
      {sure ? (
        <div className="row">
          <button
            type="button"
            className="btn btn-danger"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const answer = await deleteLeadsAction(ids).catch(() => null);
                if (answer?.status === "saved") say(`${answer.count} deleted.`);
                else say("Nothing was deleted. Reload the page and try again.", { bad: true });
                setSure(false);
              })
            }
          >
            Delete {ids.length}
          </button>
          <button type="button" className="btn btn-line" onClick={() => setSure(false)}>
            Keep them
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-line" onClick={() => setSure(true)}>
          Delete old enquiries
        </button>
      )}
    </div>
  );
}
