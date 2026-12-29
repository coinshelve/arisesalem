import type { ReactNode } from "react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { Photo } from "@/components/Photo";
import { canDeliver } from "@/lib/deliver";
import type { EnquiryKind } from "@/lib/enquiry";
import { picture } from "@/lib/media";

/**
 * The enquiry form or the visit form on a page of its own, for a shared link or a browser without
 * JavaScript. Everywhere else the same form opens in place (components/EnquiryDialog.tsx).
 */
export function FormPage({ kind, title, photo, crumbs }: { kind: EnquiryKind; title: string; photo: string; crumbs: ReactNode }) {
  return (
    <div className="form-page">
      <div className="form-page-form">
        {crumbs}
        <h1 className="title-2 form-page-title">{title}</h1>
        <EnquiryForm kind={kind} canSend={canDeliver()} />
      </div>
      <Photo image={picture(photo)} sizes="(min-width: 64rem) 50vw, 100vw" className="form-page-photo" reveal={false} />
    </div>
  );
}
