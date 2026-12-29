import type { Saved } from "../_actions/saving";

/** The foot of one part of a page that is saved on its own: nothing until something changed, then Save and Undo. */
export function PartSave({ saving, unsaved, result, onUndo }: { saving: boolean; unsaved: boolean; result: Saved<object> | null; onUndo: () => void }) {
  const wrong = result?.status === "invalid" ? Object.keys(result.problems).length : 0;
  return (
    <div className="part-save" data-unsaved={unsaved ? "" : undefined}>
      <p className="save-state" data-state={unsaved ? "unsaved" : undefined} role="status">
        {saving ? "Saving" : unsaved ? "Not saved yet" : "The website shows this"}
      </p>
      <div className="save-buttons">
        {unsaved && !saving && (
          <button type="button" className="btn btn-line" onClick={onUndo}>
            Undo
          </button>
        )}
        <button type="submit" className="btn btn-green" disabled={saving || !unsaved}>
          Save
        </button>
      </div>
      {wrong > 0 && (
        <p className="save-problem" role="alert">
          {wrong === 1 ? "Not saved: one box needs a look." : `Not saved: ${wrong} boxes need a look.`}
        </p>
      )}
      {result?.status === "failed" && (
        <p className="save-problem" role="alert">
          {result.message}
        </p>
      )}
      {result?.status === "signed-out" && (
        <p className="save-problem" role="alert">
          Your sign-in has ended. Sign in again in another tab, then press Save here.
        </p>
      )}
    </div>
  );
}
